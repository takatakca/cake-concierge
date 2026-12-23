#!/usr/bin/env node
/**
 * Import an authentic WooCommerce Products CSV into the existing PostgreSQL catalog.
 * Requires DATABASE_URL and an explicit existing active bakery UUID.
 * Dry-run is the default. --commit is required to write.
 */
import fs from "node:fs";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { parseWooCommerceCsv } from "./woocommerce-csv.mjs";

const arg = (name) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? null : process.argv[index + 1];
};
const csvPath = arg("--csv");
const bakeryId = arg("--bakery-id");
const commit = process.argv.includes("--commit");
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) throw new Error("DATABASE_URL is required");
if (!csvPath || !bakeryId) {
  throw new Error("Usage: DATABASE_URL=... node scripts/import-woocommerce-csv.mjs --csv products.csv --bakery-id <existing UUID> [--commit]");
}
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bakeryId)) {
  throw new Error("--bakery-id must be an existing UUID");
}

const rows = parseWooCommerceCsv(fs.readFileSync(csvPath, "utf8"));
const requiredHeaders = ["ID", "Type", "Name", "Published"];
for (const header of requiredHeaders) {
  if (!Object.hasOwn(rows[0] ?? {}, header)) throw new Error(`WooCommerce CSV is missing required column: ${header}`);
}

const sqlLiteral = (value) => {
  if (value === null || value === undefined) return "NULL";
  const text = String(value);
  if (text.includes("\0")) throw new Error("CSV contains a NUL character that PostgreSQL cannot store");
  return "'" + text.replace(/'/g, "''") + "'";
};
const sqlJson = (value) => sqlLiteral(JSON.stringify(value)) + "::jsonb";
const flag = (value) => ["1", "yes", "true", "publish", "published"].includes(String(value ?? "").trim().toLowerCase());
const parseId = (value, label) => {
  const text = String(value ?? "").trim();
  const id = Number(text);
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(id) || id <= 0) {
    throw new Error(`Invalid WooCommerce ${label}: ${value}`);
  }
  return id;
};
const parseCents = (value, label, { allowEmpty = false } = {}) => {
  const text = String(value ?? "").trim();
  if (!text && allowEmpty) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) throw new Error(`Invalid ${label}: ${value}`);
  const cents = Math.round(Number(text) * 100);
  if (!Number.isSafeInteger(cents) || cents < 0) throw new Error(`Invalid ${label}: ${value}`);
  return cents;
};
const slugify = (value) => String(value).toLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "").slice(0, 180);
const firstImage = (value) => String(value ?? "").split(",").map((part) => part.trim()).find(Boolean) ?? null;
const firstCategory = (value) => {
  const first = String(value ?? "").split(",").map((part) => part.trim()).find(Boolean);
  return first ? first.split(">").map((part) => part.trim()).filter(Boolean).at(-1) ?? first : null;
};
const saleIsActive = (row) => {
  const sale = String(row["Sale price"] ?? "").trim();
  if (!sale) return false;
  const now = Date.now();
  const start = String(row["Date sale price starts"] ?? "").trim();
  const end = String(row["Date sale price ends"] ?? "").trim();
  const parseWooDate = (value, endOfDay) => {
    if (!value) return endOfDay ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return Date.parse(value + (endOfDay ? "T23:59:59Z" : "T00:00:00Z"));
    }
    const normalized = value.includes("T") ? value : value.replace(" ", "T") + "Z";
    return Date.parse(normalized);
  };
  const startTime = parseWooDate(start, false);
  const endTime = parseWooDate(end, true);
  if ((start && !Number.isFinite(startTime)) || (end && !Number.isFinite(endTime))) {
    throw new Error("Invalid WooCommerce sale date");
  }
  return now >= startTime && now <= endTime;
};
const priceFor = (row, label, allowEmpty = false) => {
  const regular = parseCents(row["Regular price"] || row.Price, label, { allowEmpty: true });
  const sale = saleIsActive(row) ? parseCents(row["Sale price"], label + " sale price") : null;
  const result = sale ?? regular;
  if (result === null && !allowEmpty) throw new Error(`Missing ${label} for WooCommerce row ${row.ID}`);
  return result;
};
const stockField = (row, fallbackRow, key) =>
  String(row[key] ?? "").trim() || String(fallbackRow?.[key] ?? "").trim();
const parseWooBoolean = (value, label) => {
  const text = String(value ?? "").trim().toLowerCase();
  if (["1", "yes", "true"].includes(text)) return true;
  if (["0", "no", "false"].includes(text)) return false;
  throw new Error("Invalid WooCommerce " + label + ": " + value);
};
const stockStatusFor = (row) => {
  const status = String(row?.["Stock status"] ?? "").trim().toLowerCase();
  if (status) return status;
  const inStock = String(row?.["In stock?"] ?? "").trim();
  if (!inStock) return null;
  return parseWooBoolean(inStock, "In stock? flag") ? "instock" : "outofstock";
};
const stockFor = (row, fallbackRow = null) => {
  const stockStatus = stockStatusFor(row) ?? stockStatusFor(fallbackRow);
  if (stockStatus && !["instock", "outofstock", "onbackorder"].includes(stockStatus)) {
    throw new Error("Unsupported WooCommerce stock status \"" + stockStatus + "\" for row " + row.ID);
  }
  const ownManaged = String(row["Manage stock?"] ?? "").trim();
  const parentManaged = String(fallbackRow?.["Manage stock?"] ?? "").trim();
  const parentManagesStock = parentManaged
    ? parseWooBoolean(parentManaged, "Manage stock? flag")
    : false;
  const ownManageStock = ownManaged
    ? parseWooBoolean(ownManaged, "Manage stock? flag")
    : null;
  const inheritParentManagedStock = parentManagesStock && ownManageStock !== true;
  const quantityText = inheritParentManagedStock
    ? String(fallbackRow?.Stock ?? "").trim()
    : String(row.Stock ?? "").trim();
  const manageStock = inheritParentManagedStock ? true : ownManageStock ?? quantityText !== "";
  const stockQuantity = quantityText ? Number(quantityText) : null;
  if (stockQuantity !== null && (!/^\d+$/.test(quantityText) || !Number.isSafeInteger(stockQuantity) || stockQuantity < 0)) {
    throw new Error("Invalid stock quantity for WooCommerce row " + row.ID);
  }
  const backorders = (inheritParentManagedStock
    ? String(fallbackRow?.["Backorders allowed?"] ?? "").trim()
    : stockField(row, fallbackRow, "Backorders allowed?")).toLowerCase();
  if (backorders && !["no", "notify", "yes"].includes(backorders)) {
    throw new Error("Invalid WooCommerce backorder policy for row " + row.ID + ": " + backorders);
  }
  if (stockStatus === "onbackorder" && backorders === "no") {
    throw new Error("WooCommerce row " + row.ID + " is on backorder but forbids backorders");
  }
  const backordersAllowed = ["yes", "notify"].includes(backorders) || stockStatus === "onbackorder";
  const available = ["instock", "onbackorder"].includes(stockStatus)
    && !(manageStock && stockQuantity === null)
    && !(manageStock && stockQuantity === 0 && !backordersAllowed);
  return { stockStatus, manageStock, stockQuantity, available };
};
let connection;
try {
  connection = new URL(databaseUrl);
} catch {
  throw new Error("DATABASE_URL is not a valid PostgreSQL URL");
}
if (!["postgres:", "postgresql:"].includes(connection.protocol)) {
  throw new Error("DATABASE_URL must use postgres:// or postgresql://");
}
const pgEnv = {
  ...process.env,
  PGHOST: connection.hostname.replace(/^\[|\]$/g, ""),
  PGPORT: connection.port || "5432",
  PGUSER: decodeURIComponent(connection.username),
  PGPASSWORD: decodeURIComponent(connection.password),
  PGDATABASE: decodeURIComponent(connection.pathname.replace(/^\//, "")),
  PGSSLMODE: connection.searchParams.get("sslmode") || "require",
};
if (connection.searchParams.has("application_name")) {
  pgEnv.PGAPPNAME = connection.searchParams.get("application_name");
}

const bakeryCheck = spawnSync("psql", [
  "-X", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c",
  `select count(*) from public.bakeries where id='${bakeryId}'::uuid and active=true`,
], { encoding: "utf8", env: pgEnv });
if (bakeryCheck.error || bakeryCheck.status !== 0) {
  throw new Error("PostgreSQL connection/lookup failed: " + (bakeryCheck.stderr || bakeryCheck.error?.message || "unknown psql error"));
}
if (bakeryCheck.stdout.trim() !== "1") {
  throw new Error("Bakery UUID not found or inactive; importer never creates fictional bakeries");
}

const products = rows.filter((row) => String(row.Type).toLowerCase() !== "variation");
const variations = rows.filter((row) => String(row.Type).toLowerCase() === "variation");
const supportedTypes = new Set(["simple", "variable"]);
const seenIds = new Set();
for (const row of products) {
  const id = parseId(row.ID, "product ID");
  if (seenIds.has(id)) throw new Error(`Duplicate WooCommerce product ID ${id}`);
  seenIds.add(id);
  const type = String(row.Type).toLowerCase();
  if (!supportedTypes.has(type)) throw new Error(`Unsupported WooCommerce product type "${type}" (ID ${id}); no partial import was generated`);
  if (!String(row.Name ?? "").trim()) throw new Error(`Missing product name for WooCommerce product ${id}`);
  if (!row.Slug && !slugify(row.Name)) throw new Error(`Cannot derive a valid slug for WooCommerce product ${id}`);
  if (type === "simple") priceFor(row, "product price");
}
for (const row of variations) {
  const id = parseId(row.ID, "variation ID");
  if (seenIds.has(id)) throw new Error(`Duplicate WooCommerce ID ${id}`);
  seenIds.add(id);
  if (!row.Parent) throw new Error(`Variation ${id} has no parent product ID`);
  priceFor(row, "variation price");
}

const productByWooId = new Map(products.map((row) => [Number(row.ID), {
  row,
  id: Number(row.ID),
  type: String(row.Type).toLowerCase(),
  slug: String(row.Slug || slugify(row.Name)).slice(0, 180),
}]));
const parentBySku = new Map();
for (const product of productByWooId.values()) {
  const sku = String(product.row.SKU ?? "").trim();
  if (!sku) continue;
  if (parentBySku.has(sku)) throw new Error("Duplicate parent product SKU: " + sku);
  parentBySku.set(sku, product.id);
}
const variationParents = new Map();
for (const row of variations) {
  const reference = String(row.Parent).trim();
  const explicitId = /^id:(\d+)$/i.exec(reference);
  const parentId = explicitId ? parseId(explicitId[1], "variation parent ID")
    : parentBySku.get(reference) ?? (/^\d+$/.test(reference) ? parseId(reference, "variation parent ID") : null);
  if (!productByWooId.has(parentId)) {
    throw new Error(`Variation ${row.ID} references parent ${reference}, which is absent from the CSV`);
  }
  variationParents.set(row.ID, parentId);
  if (productByWooId.get(parentId).type !== "variable") {
    throw new Error(`Variation ${row.ID} belongs to non-variable product ${parentId}`);
  }
}

const statements = [
  "BEGIN;",
  "SELECT pg_advisory_xact_lock(hashtext('inntime:woocommerce-import'));",
];
const importedIds = [...seenIds].join(",");
statements.push(`DO $$ BEGIN
  PERFORM 1 FROM public.bakeries WHERE id=${sqlLiteral(bakeryId)}::uuid AND active FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Bakery missing or inactive'; END IF;
  IF EXISTS (SELECT 1 FROM public.product_variants v JOIN public.products p ON p.id=v.product_id
    WHERE v.woo_variation_id = ANY(ARRAY[${importedIds}]::bigint[]) AND p.bakery_id <> ${sqlLiteral(bakeryId)}::uuid)
  THEN RAISE EXCEPTION 'A WooCommerce variant is already linked to another bakery'; END IF;
END $$;`);
const wooProductIds = [...productByWooId.keys()];
const idArray = wooProductIds.length ? "ARRAY[" + wooProductIds.join(",") + "]::bigint[]" : "ARRAY[]::bigint[]";
statements.push(`DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM public.products
    WHERE woo_product_id = ANY(${idArray}) AND bakery_id <> ${sqlLiteral(bakeryId)}::uuid
  ) THEN
    RAISE EXCEPTION 'A WooCommerce product is already linked to a different bakery UUID';
  END IF;
END $$;`);

for (const product of productByWooId.values()) {
  const row = product.row;
  const price = priceFor(row, "product price", product.type === "variable") ?? 0;
  const stock = stockFor(row);
  const published = flag(row.Published);
  const active = published && (product.type === "variable" || stock.available);
  const productValues = [
    bakeryId, product.slug, String(row.Name).trim(),
    row.Description || row["Short description"] || null,
    firstCategory(row.Categories), price, firstImage(row.Images),
    active, product.id, row.SKU || null, stock.stockStatus,
    stock.stockQuantity, stock.manageStock, row.Permalink || null,
  ];
  statements.push(`INSERT INTO public.products(
    bakery_id,slug,name,description,category,base_price_cents,image_url,active,
    woo_product_id,sku,stock_status,stock_quantity,manage_stock,permalink,source_updated_at
  ) VALUES(${productValues.map(sqlLiteral).join(",")},now())
  ON CONFLICT (woo_product_id) WHERE woo_product_id IS NOT NULL
  DO UPDATE SET
    slug=EXCLUDED.slug,name=EXCLUDED.name,description=EXCLUDED.description,
    category=EXCLUDED.category,base_price_cents=EXCLUDED.base_price_cents,
    image_url=EXCLUDED.image_url,active=EXCLUDED.active,sku=EXCLUDED.sku,
    stock_status=EXCLUDED.stock_status,stock_quantity=EXCLUDED.stock_quantity,
    manage_stock=EXCLUDED.manage_stock,permalink=EXCLUDED.permalink,source_updated_at=now();`);
  statements.push(`UPDATE public.product_variants
    SET active=false
    WHERE product_id=(SELECT id FROM public.products WHERE woo_product_id=${product.id});`);

  if (product.type === "simple") {
    const variantLabel = String(row["Attribute 1 value(s)"] || "Format standard").trim();
    statements.push(`INSERT INTO public.product_variants(
      product_id,label,price_cents,woo_variation_id,sku,stock_status,stock_quantity,manage_stock,active,attributes
    ) SELECT id,${sqlLiteral(variantLabel)},${priceFor(row, "product price")},${product.id},
      ${sqlLiteral(row.SKU || null)},${sqlLiteral(stock.stockStatus)},${sqlLiteral(stock.stockQuantity)},
      ${stock.manageStock},${active},'{}'::jsonb
    FROM public.products WHERE woo_product_id=${product.id}
    ON CONFLICT (woo_variation_id) WHERE woo_variation_id IS NOT NULL
    DO UPDATE SET label=EXCLUDED.label,price_cents=EXCLUDED.price_cents,sku=EXCLUDED.sku,
      stock_status=EXCLUDED.stock_status,stock_quantity=EXCLUDED.stock_quantity,
      manage_stock=EXCLUDED.manage_stock,active=EXCLUDED.active,attributes=EXCLUDED.attributes;`);
  }


}

for (const row of variations) {
  const variationId = parseId(row.ID, "variation ID");
  const parentId = variationParents.get(row.ID);
  const stock = stockFor(row, productByWooId.get(parentId).row);
  const published = row.Published === "" ? flag(productByWooId.get(parentId).row.Published) : flag(row.Published);
  const active = published && stock.available;
  const attributes = Object.create(null);
  for (const column of Object.keys(row)) {
    const match = /^Attribute (\d+) name$/.exec(column);
    if (!match) continue;
    const index = match[1];
    const name = row[column];
    const value = row[`Attribute ${index} value(s)`];
    if (name && value) attributes[name] = value;
  }
  const label = Object.values(attributes).join(" / ") || String(row.Name || `Format ${variationId}`);
  statements.push(`INSERT INTO public.product_variants(
    product_id,label,price_cents,woo_variation_id,sku,stock_status,stock_quantity,manage_stock,active,attributes
  ) SELECT id,${sqlLiteral(label)},${priceFor(row, "variation price")},${variationId},
    ${sqlLiteral(row.SKU || null)},${sqlLiteral(stock.stockStatus)},${sqlLiteral(stock.stockQuantity)},
    ${stock.manageStock},${active},${sqlJson(attributes)}
  FROM public.products WHERE woo_product_id=${parentId}
  ON CONFLICT (woo_variation_id) WHERE woo_variation_id IS NOT NULL
  DO UPDATE SET product_id=EXCLUDED.product_id,label=EXCLUDED.label,price_cents=EXCLUDED.price_cents,sku=EXCLUDED.sku,
    stock_status=EXCLUDED.stock_status,stock_quantity=EXCLUDED.stock_quantity,
    manage_stock=EXCLUDED.manage_stock,active=EXCLUDED.active,attributes=EXCLUDED.attributes;`);
}

for (const product of productByWooId.values()) {
  if (product.type !== "variable") continue;
  statements.push(`UPDATE public.products p
    SET base_price_cents=COALESCE((
      SELECT min(v.price_cents) FROM public.product_variants v
      WHERE v.product_id=p.id AND v.active
    ),0),
    active=p.active AND EXISTS (
      SELECT 1 FROM public.product_variants v WHERE v.product_id=p.id AND v.active
    ),
    source_updated_at=now()
    WHERE p.woo_product_id=${product.id};`);
}
statements.push("COMMIT;");

console.log(JSON.stringify({
  mode: commit ? "commit" : "dry-run",
  csvRows: rows.length,
  products: products.length,
  variations: variations.length,
  simpleProducts: [...productByWooId.values()].filter((product) => product.type === "simple").length,
  variableProducts: [...productByWooId.values()].filter((product) => product.type === "variable").length,
  bakeryId,
}, null, 2));

if (!commit) {
  console.log("Dry-run only: source CSV and bakery mapping validated; no catalogue rows were written.");
  process.exit(0);
}

const applied = spawnSync("psql", ["-X", "-v", "ON_ERROR_STOP=1"], {
  input: statements.join("\n"),
  encoding: "utf8",
  maxBuffer: 20 * 1024 * 1024,
  env: pgEnv,
});
if (applied.error || applied.status !== 0) {
  throw new Error("PostgreSQL import failed; transaction rolled back: " + (applied.stderr || applied.error?.message || "unknown psql error"));
}
console.log("Import committed from the supplied WooCommerce CSV. No rows outside that source were created.");
