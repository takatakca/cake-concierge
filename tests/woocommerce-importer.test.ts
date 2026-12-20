import { afterEach, describe, expect, test } from "bun:test";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

const tempDirs: string[] = [];
afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "woocommerce-import-"));
  tempDirs.push(dir);
  const capture = join(dir, "captured.sql");
  const fakePsql = join(dir, "psql");
  const csv = join(dir, "products.csv");
  const uuid = "00000000-0000-4000-8000-000000000001";
  writeFileSync(fakePsql, `#!/usr/bin/env node
const fs = require("node:fs");
const args = process.argv.slice(2);
if (args.includes("-c")) { process.stdout.write("1\\n"); process.exit(0); }
let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => input += chunk);
process.stdin.on("end", () => fs.appendFileSync(process.env.PSQL_CAPTURE, input));
`);
  chmodSync(fakePsql, 0o755);
  writeFileSync(csv, [
    "ID,Type,Name,Published,Regular price,Sale price,Stock status,Manage stock?,Stock,Backorders allowed?,Parent,Attribute 1 name,Attribute 1 value(s),SKU,Slug",
    '101,simple,"Gâteau vanille",1,36.00,,instock,0,,,,"Format","Standard",VAN-101,gateau-vanille',
    '200,variable,"Gâteau chocolat",1,,,instock,0,,,,"Format","6 po,8 po",CHO-200,gateau-chocolat',
    '201,variation,"Gâteau chocolat - 6 po",1,24.00,,instock,1,2,no,200,"Format","6 po",CHO-201,',
    '202,variation,"Gâteau chocolat - 8 po",1,32.00,,instock,1,0,no,200,"Format","8 po",CHO-202,',
  ].join("\n"));
  return { dir, capture, fakePsql, csv, uuid };
}

function runImporter(f: ReturnType<typeof fixture>, commit = false) {
  const importer = join(process.cwd(), "scripts/import-woocommerce-csv.mjs");
  const env = {
    ...process.env,
    DATABASE_URL: "postgresql://catalog:test@127.0.0.1:5432/catalog",
    PSQL_CAPTURE: f.capture,
    PATH: f.dir + delimiter + process.env.PATH,
  };
  const args = [importer, "--csv", f.csv, "--bakery-id", f.uuid];
  if (commit) args.push("--commit");
  return spawnSync(process.execPath, args, { env, encoding: "utf8" });
}

describe("WooCommerce CSV PostgreSQL importer", () => {
  test("dry-run validates the source and never sends catalogue SQL", () => {
    const f = fixture();
    const result = runImporter(f, false);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('"mode": "dry-run"');
    expect(result.stdout).toContain('"products": 2');
    expect(result.stdout).toContain('"variations": 2');
    expect(() => readFileSync(f.capture, "utf8")).toThrow();
  });

  test("commit writes only CSV-backed products and variants in one transaction", () => {
    const f = fixture();
    const result = runImporter(f, true);
    expect(result.status).toBe(0);
    const sql = readFileSync(f.capture, "utf8");
    expect(sql).toContain("BEGIN;");
    expect(sql).toContain("COMMIT;");
    expect(sql).toContain("INSERT INTO public.products");
    expect(sql).toContain("ON CONFLICT (woo_product_id)");
    expect(sql).toContain("INSERT INTO public.product_variants");
    expect(sql).toContain("ON CONFLICT (woo_variation_id)");
    expect(sql).toContain(",201,");
    expect(sql).toContain(",202,");
    expect(sql).not.toContain("INSERT INTO public.bakeries");
    expect(sql).not.toContain("INSERT INTO public.product_option_groups");
  });

  test("resolves WooCommerce parent SKUs and prefixed IDs from the supplied CSV", () => {
    const f = fixture();
    const csv = readFileSync(f.csv, "utf8")
      .replace(",2,no,200,", ",2,no,CHO-200,")
      .replace(",0,no,200,", ",0,no,id:200,");
    writeFileSync(f.csv, csv);
    expect(runImporter(f, false).status).toBe(0);
    writeFileSync(f.csv, csv.replace(",no,CHO-200,", ",no,missing,"));
    expect(runImporter(f, true).stderr).toContain("absent from the CSV");
    expect(() => readFileSync(f.capture, "utf8")).toThrow();
  });

  test("rejects non-decimal product IDs and stock quantities without writing", () => {
    const f = fixture();
    const source = readFileSync(f.csv, "utf8");
    for (const id of ["0x65", "1e2", "+101", "101.0"]) {
      writeFileSync(f.csv, source.replace("101,simple", id + ",simple"));
      const result = runImporter(f, true);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("Invalid WooCommerce product ID");
      expect(() => readFileSync(f.capture, "utf8")).toThrow();
    }
    for (const quantity of ["0x2", "2e1", "+2", "2.0"]) {
      writeFileSync(f.csv, source.replace(",1,2,no,200,", ",1," + quantity + ",no,200,"));
      const result = runImporter(f, true);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("Invalid stock quantity");
      expect(() => readFileSync(f.capture, "utf8")).toThrow();
    }
    writeFileSync(f.csv, source);
    expect(runImporter(f, false).status).toBe(0);
  });

  test("fails closed on unknown stock status, stock flags and backorder policies", () => {
    const f = fixture();
    const source = readFileSync(f.csv, "utf8");
    const cases = [
      [source.replace("1,36.00,,instock,0", "1,36.00,,available,0"), "Unsupported WooCommerce stock status"],
      [source.replace("1,36.00,,instock,0", "1,36.00,,instock,maybe"), "Invalid WooCommerce Manage stock? flag"],
      [source.replace(",instock,1,2,no,200,", ",instock,1,2,sometimes,200,"), "Invalid WooCommerce backorder policy"],
      [source.replace(",instock,1,2,no,200,", ",onbackorder,1,2,no,200,"), "forbids backorders"],
    ];
    for (const [csv, expectedError] of cases) {
      writeFileSync(f.csv, csv);
      const result = runImporter(f, true);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(expectedError);
      expect(() => readFileSync(f.capture, "utf8")).toThrow();
    }
  });

  test("fails closed on missing stock status and derives variable availability from variations", () => {
    const f = fixture();
    const source = readFileSync(f.csv, "utf8");
    writeFileSync(f.csv, source.replace("1,36.00,,instock,0", "1,36.00,,,0"));
    const missingStatus = runImporter(f, true);
    expect(missingStatus.status).toBe(0);
    const missingSql = readFileSync(f.capture, "utf8");
    expect(missingSql).toContain("'gateau-vanille','Gâteau vanille',NULL,NULL,'3600',NULL,'false','101',");

    const parentOutOfStock = fixture();
    const lines = source.split("\n");
    const parent = lines[2].split(",");
    parent[6] = "outofstock";
    lines[2] = parent.join(",");
    writeFileSync(parentOutOfStock.csv, lines.join("\n"));
    const parentResult = runImporter(parentOutOfStock, true);
    expect(parentResult.status).toBe(0);
    const parentSql = readFileSync(parentOutOfStock.capture, "utf8");
    expect(parentSql).toContain("'gateau-chocolat','Gâteau chocolat',NULL,NULL,'0',NULL,'true','200',");
    expect(parentSql).toContain("active=p.active AND EXISTS");
  });

  test("prefers a variation's explicit legacy stock flag before using the parent status", () => {
    const f = fixture();
    const lines = readFileSync(f.csv, "utf8").split("\n");
    lines[0] += ",In stock?";
    lines[1] += ",";
    lines[2] += ",";
    lines[3] = lines[3].replace(",instock,1,2,no,200,", ",,1,2,no,200,") + ",0";
    lines[4] = lines[4].replace(",instock,1,0,no,200,", ",,1,2,no,200,") + ",";
    writeFileSync(f.csv, lines.join("\n"));

    const result = runImporter(f, true);
    expect(result.status).toBe(0);
    const sql = readFileSync(f.capture, "utf8");
    expect(sql).toContain("2400,201,\n    'CHO-201','outofstock','2',\n    true,false,");
    expect(sql).toContain("3200,202,\n    'CHO-202','instock','2',\n    true,true,");
  });

  test("inherits parent-managed stock for variations when variation stock fields are blank", () => {
    const f = fixture();
    const lines = readFileSync(f.csv, "utf8").split("\n");
    const parent = lines[2].split(",");
    parent[6] = "instock";
    parent[7] = "1";
    parent[8] = "5";
    parent[9] = "no";
    lines[2] = parent.join(",");
    for (const index of [3, 4]) {
      const variation = lines[index].split(",");
      for (const field of [6, 7, 8, 9]) variation[field] = "";
      lines[index] = variation.join(",");
    }
    writeFileSync(f.csv, lines.join("\n"));
    const result = runImporter(f, true);
    expect(result.status).toBe(0);
    const sql = readFileSync(f.capture, "utf8");
    expect(sql).toContain("2400,201,\n    'CHO-201','instock','5',\n    true,true,");
    expect(sql).toContain("3200,202,\n    'CHO-202','instock','5',\n    true,true,");
  });

  test("honors parent-managed stock when variations explicitly set Manage stock? to 0", () => {
    const f = fixture();
    const lines = readFileSync(f.csv, "utf8").split("\n");
    const parent = lines[2].split(",");
    parent[7] = "1";
    parent[8] = "0";
    parent[9] = "no";
    lines[2] = parent.join(",");
    for (const index of [3, 4]) {
      const variation = lines[index].split(",");
      variation[6] = "instock";
      variation[7] = "0";
      variation[8] = "";
      variation[9] = "";
      lines[index] = variation.join(",");
    }
    writeFileSync(f.csv, lines.join("\n"));
    const result = runImporter(f, true);
    expect(result.status).toBe(0);
    const sql = readFileSync(f.capture, "utf8");
    expect(sql).toContain("2400,201,\n    'CHO-201','instock','0',\n    true,false,");
    expect(sql).toContain("3200,202,\n    'CHO-202','instock','0',\n    true,false,");
  });

  test("does not infer managed variation stock from an unmanaged parent quantity", () => {
    const f = fixture();
    const lines = readFileSync(f.csv, "utf8").split("\n");
    const parent = lines[2].split(",");
    parent[7] = "0";
    parent[8] = "5";
    parent[9] = "no";
    lines[2] = parent.join(",");
    for (const index of [3, 4]) {
      const variation = lines[index].split(",");
      for (const field of [6, 7, 8, 9]) variation[field] = "";
      lines[index] = variation.join(",");
    }
    writeFileSync(f.csv, lines.join("\n"));
    const result = runImporter(f, true);
    expect(result.status).toBe(0);
    const sql = readFileSync(f.capture, "utf8");
    expect(sql).toContain("2400,201,\n    'CHO-201','instock',NULL,\n    false,true,");
    expect(sql).toContain("3200,202,\n    'CHO-202','instock',NULL,\n    false,true,");
  });

  test("fails closed when stock is managed but its quantity is missing", () => {
    const f = fixture();
    const source = readFileSync(f.csv, "utf8");
    writeFileSync(f.csv, source.replace("1,36.00,,instock,0", "1,36.00,,instock,1"));
    const simpleResult = runImporter(f, true);
    expect(simpleResult.status).toBe(0);
    const simpleSql = readFileSync(f.capture, "utf8");
    expect(simpleSql).toContain("'gateau-vanille','Gâteau vanille',NULL,NULL,'3600',NULL,'false','101','VAN-101','instock',NULL,'true'");

    const variable = fixture();
    const lines = source.split("\n");
    const parent = lines[2].split(",");
    parent[7] = "1";
    parent[8] = "";
    parent[9] = "no";
    lines[2] = parent.join(",");
    for (const index of [3, 4]) {
      const variation = lines[index].split(",");
      variation[6] = "instock";
      variation[7] = "0";
      variation[8] = "";
      variation[9] = "";
      lines[index] = variation.join(",");
    }
    writeFileSync(variable.csv, lines.join("\n"));
    const variableResult = runImporter(variable, true);
    expect(variableResult.status).toBe(0);
    const variableSql = readFileSync(variable.capture, "utf8");
    expect(variableSql).toContain("2400,201,\n    'CHO-201','instock',NULL,\n    true,false,");
    expect(variableSql).toContain("3200,202,\n    'CHO-202','instock',NULL,\n    true,false,");
  });

  test("rejects unsupported product types before writing", () => {
    const f = fixture();
    const source = readFileSync(f.csv, "utf8").replace("101,simple", "101,grouped");
    writeFileSync(f.csv, source);
    const result = runImporter(f, true);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Unsupported WooCommerce product type");
    expect(() => readFileSync(f.capture, "utf8")).toThrow();
  });
});
