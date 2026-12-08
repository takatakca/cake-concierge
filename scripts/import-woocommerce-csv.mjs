#!/usr/bin/env node
/**
 * Import a WooCommerce Products CSV into the existing INNTIME Supabase/PostgreSQL schema.
 * Requires DATABASE_URL and an explicit existing bakery UUID (--bakery-id).
 * No rows are invented; only CSV rows are imported. Dry-run is the default.
 */
import fs from "node:fs";
import process from "node:process";
import { spawnSync } from "node:child_process";

function parseCsv(input) {
  const rows=[]; let row=[], field="", quoted=false;
  for(let i=0;i<input.length;i++){
    const c=input[i];
    if(quoted){ if(c==='"' && input[i+1]==='"'){field+='"';i++;} else if(c==='"') quoted=false; else field+=c; }
    else if(c==='"') quoted=true;
    else if(c===","){row.push(field);field="";}
    else if(c==="\n"){row.push(field.replace(/\r$/,"")); if(row.some(v=>v!=="")) rows.push(row); row=[];field="";}
    else field+=c;
  }
  if(quoted) throw new Error("CSV has an unterminated quoted field");
  if(field.length||row.length){row.push(field.replace(/\r$/,""));if(row.some(v=>v!==""))rows.push(row);}
  if(!rows.length) throw new Error("CSV is empty");
  const headers=rows.shift().map(h=>h.trim());
  return rows.map(values=>Object.fromEntries(headers.map((h,i)=>[h,values[i]??""])));
}
const arg=(name)=>{const i=process.argv.indexOf(name);return i<0?null:process.argv[i+1]};
const csvPath=arg("--csv"), bakeryId=arg("--bakery-id"), commit=process.argv.includes("--commit");
if(!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
if(!csvPath||!bakeryId) throw new Error("Usage: DATABASE_URL=... node scripts/import-woocommerce-csv.mjs --csv products.csv --bakery-id <existing UUID> [--commit]");
if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bakeryId)) throw new Error("--bakery-id must be an existing UUID");
const rows=parseCsv(fs.readFileSync(csvPath,"utf8"));

const sqlLiteral=(v)=>v===null||v===undefined?"NULL":"'"+String(v).replace(/'/g,"''")+"'";
const sqlJson=(v)=>sqlLiteral(JSON.stringify(v))+"::jsonb";
const bakeryExists=spawnSync("psql",[process.env.DATABASE_URL,"-X","-A","-t","-v","ON_ERROR_STOP=1","-c",`select count(*) from public.bakeries where id='${bakeryId}'::uuid and active=true`],{encoding:"utf8"});
if(bakeryExists.status!==0) throw new Error("psql connection/lookup failed: "+bakeryExists.stderr);
if(bakeryExists.stdout.trim()!=="1") throw new Error("Bakery UUID not found or inactive; importer never creates fictional bakeries");
const products=rows.filter(r=>(r.Type||"").toLowerCase()!=="variation" && (r.Name||"").trim());
const variations=rows.filter(r=>(r.Type||"").toLowerCase()==="variation");
const statements=["BEGIN;"];
const productIds=new Map();
console.log(JSON.stringify({mode:commit?"commit":"dry-run",csvRows:rows.length,products:products.length,variations:variations.length,bakeryId},null,2));
for(const r of products){
 const wooId=Number(r.ID); if(!Number.isSafeInteger(wooId)||wooId<=0) throw new Error("Invalid WooCommerce product ID");
 const priceText=(r["Regular price"]||r.Price||"").trim();
 const price=priceText?Math.round(Number(priceText)*100):0;
 if(!Number.isSafeInteger(price)||price<0) throw new Error("Invalid price for product "+wooId);
 const slug=(r.Slug||String(r.Name).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")).slice(0,180);
 const stock=(r["Stock status"]||"").trim()||null;
 const vars=[bakeryId,slug,r.Name,r.Description||r["Short description"]||null,(r.Categories||"").split(",")[0]||null,price,(r.Images||"").split(",")[0]||null,(r.Published||"").toLowerCase()==="1",wooId,r.SKU||null,stock,r.Permalink||null];
 const psqlVals=vars.map(sqlLiteral).join(",");
 statements.push(`INSERT INTO public.products(bakery_id,slug,name,description,category,base_price_cents,image_url,active,woo_product_id,sku,stock_status,permalink,source_updated_at) VALUES(${psqlVals},now()) ON CONFLICT(bakery_id,slug) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description,category=EXCLUDED.category,base_price_cents=EXCLUDED.base_price_cents,image_url=EXCLUDED.image_url,active=EXCLUDED.active,woo_product_id=EXCLUDED.woo_product_id,sku=EXCLUDED.sku,stock_status=EXCLUDED.stock_status,permalink=EXCLUDED.permalink,source_updated_at=now();`);
 statements.push(`SELECT id FROM public.products WHERE bakery_id=${sqlLiteral(bakeryId)}::uuid AND slug=${sqlLiteral(slug)};`);
 for(let i=1;i<=3;i++){
  const name=r["Attribute "+i+" name"],values=r["Attribute "+i+" value(s)"];
  if(!name||!values) continue;
  const key="woo-attribute-"+i;
  statements.push(`WITH p AS (SELECT id FROM public.products WHERE bakery_id=${sqlLiteral(bakeryId)}::uuid AND slug=${sqlLiteral(slug)}), g AS (INSERT INTO public.product_option_groups(product_id,source_key,name) SELECT id,${sqlLiteral(key)},${sqlLiteral(name)} FROM p ON CONFLICT(product_id,source_key) DO UPDATE SET name=EXCLUDED.name RETURNING id) INSERT INTO public.product_options(option_group_id,source_key,name) SELECT g.id, lower(trim(v)), trim(v) FROM g CROSS JOIN unnest(string_to_array(${sqlLiteral(values)}, ',')) v WHERE trim(v)<>'' ON CONFLICT(option_group_id,source_key) DO UPDATE SET name=EXCLUDED.name;`);
 }
 productIds.set(wooId,{slug});
}
for(const r of variations){
 const parent=Number(r.Parent),product=productIds.get(parent); if(!product) continue;
 const variationId=Number(r.ID); if(!Number.isSafeInteger(variationId)||variationId<=0) throw new Error("Invalid variation ID");
 const price=Math.round(Number(r["Regular price"]||r.Price||0)*100);
 if(!Number.isSafeInteger(price)||price<0) throw new Error("Invalid variation price "+variationId);
 const attrs={}; for(let i=1;i<=3;i++){const k=r["Attribute "+i+" name"],v=r["Attribute "+i+" value(s)"];if(k&&v)attrs[k]=v;}
 const label=Object.values(attrs).join(" / ")||r.Name||"Variation "+variationId;
 statements.push(`INSERT INTO public.product_variants(product_id,label,price_cents,woo_variation_id,sku,stock_status,attributes) SELECT id,${sqlLiteral(label)},${price},${variationId},${sqlLiteral(r.SKU||null)},${sqlLiteral(r["Stock status"]||null)},${sqlJson(attrs)} FROM public.products WHERE bakery_id=${sqlLiteral(bakeryId)}::uuid AND slug=${sqlLiteral(product.slug)} ON CONFLICT (woo_variation_id) WHERE woo_variation_id IS NOT NULL DO UPDATE SET label=EXCLUDED.label,price_cents=EXCLUDED.price_cents,sku=EXCLUDED.sku,stock_status=EXCLUDED.stock_status,attributes=EXCLUDED.attributes;`);
}
for(const [wooId,product] of productIds){\n statements.push(`UPDATE public.products p SET base_price_cents=(SELECT min(v.price_cents) FROM public.product_variants v WHERE v.product_id=p.id), source_updated_at=now() WHERE p.bakery_id=${sqlLiteral(bakeryId)}::uuid AND p.slug=${sqlLiteral(product.slug)} AND p.woo_product_id=${wooId} AND p.base_price_cents=0 AND EXISTS (SELECT 1 FROM public.product_variants v WHERE v.product_id=p.id);`);\n}\nstatements.push("COMMIT;");
if(!commit){console.log("Dry-run only. CSV parsed and target bakery checked. Re-run with --commit after reviewing the source export.");process.exit(0);}
const applied=spawnSync("psql",[process.env.DATABASE_URL,"-X","-v","ON_ERROR_STOP=1"],{input:statements.join("\n"),encoding:"utf8",maxBuffer:10*1024*1024});
if(applied.status!==0) throw new Error("PostgreSQL import failed and transaction rolled back: "+applied.stderr);
console.log("Import committed from supplied WooCommerce CSV; no catalogue rows outside that source were created.");
