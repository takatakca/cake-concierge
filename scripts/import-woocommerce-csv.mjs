#!/usr/bin/env node
/**
 * Import a WooCommerce Products CSV into the existing INNTIME Supabase/PostgreSQL schema.
 * Requires DATABASE_URL and an explicit existing bakery UUID (--bakery-id).
 * No rows are invented; only CSV rows are imported. Dry-run is the default.
 */
import fs from "node:fs";
import process from "node:process";
import { Client } from "pg";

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
if(!csvPath||!bakeryId) throw new Error("Usage: DATABASE_URL=... node scripts/import-woocommerce-csv.mjs --csv products.csv --bakery-id <existing UUID> [--commit]");
if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bakeryId)) throw new Error("--bakery-id must be an existing UUID");
const rows=parseCsv(fs.readFileSync(csvPath,"utf8"));
const client=new Client({connectionString:process.env.DATABASE_URL,ssl:process.env.PGSSLMODE==="disable"?false:{rejectUnauthorized:false}});
await client.connect();
try{
 const bakery=await client.query("select id from public.bakeries where id=$1 and active=true",[bakeryId]);
 if(!bakery.rowCount) throw new Error("Bakery UUID not found or inactive; importer never creates fictional bakeries");
 const products=rows.filter(r=>(r.Type||"").toLowerCase()!=="variation" && (r.Name||"").trim());
 const variations=rows.filter(r=>(r.Type||"").toLowerCase()==="variation");
 console.log(JSON.stringify({mode:commit?"commit":"dry-run",csvRows:rows.length,products:products.length,variations:variations.length,bakeryId},null,2));
 if(!commit){console.log("Dry-run only. Re-run with --commit after reviewing source CSV and target bakery.");return;}
 await client.query("BEGIN");
 const productIds=new Map();
 for(const r of products){
  const wooId=Number(r.ID); if(!Number.isSafeInteger(wooId)||wooId<=0) throw new Error("Invalid WooCommerce product ID");
  const priceText=(r["Regular price"]||r.Price||"").trim();
  const price=priceText?Math.round(Number(priceText)*100):null;
  if(price!==null&&(!Number.isSafeInteger(price)||price<0)) throw new Error("Invalid price for product "+wooId);
  const slug=(r.Slug||String(r.Name).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")).slice(0,180);
  const stock=(r["Stock status"]||"").trim()||null;
  const result=await client.query(`insert into public.products(bakery_id,slug,name,description,category,base_price_cents,image_url,active,woo_product_id,sku,stock_status,permalink,source_updated_at)
   values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now())
   on conflict (bakery_id,slug) do update set name=excluded.name,description=excluded.description,category=excluded.category,base_price_cents=excluded.base_price_cents,image_url=excluded.image_url,active=excluded.active,woo_product_id=excluded.woo_product_id,sku=excluded.sku,stock_status=excluded.stock_status,permalink=excluded.permalink,source_updated_at=now()
   returning id`,[bakeryId,slug,r.Name,r.Description||r["Short description"]||null,(r.Categories||"").split(",")[0]||null,price??0,(r.Images||"").split(",")[0]||null,(r.Published||"").toLowerCase()==="1",wooId,r.SKU||null,stock,r.Permalink||null]);
  productIds.set(wooId,result.rows[0].id);
 }
 for(const r of variations){
  const parent=Number(r.Parent); const productId=productIds.get(parent);
  if(!productId) continue;
  const variationId=Number(r.ID); if(!Number.isSafeInteger(variationId)||variationId<=0) throw new Error("Invalid variation ID");
  const price=Math.round(Number(r["Regular price"]||r.Price||0)*100);
  if(!Number.isSafeInteger(price)||price<0) throw new Error("Invalid variation price "+variationId);
  const attrs={}; for(let i=1;i<=3;i++){const k=r["Attribute "+i+" name"],v=r["Attribute "+i+" value(s)"];if(k&&v)attrs[k]=v;}
  await client.query(`insert into public.product_variants(product_id,label,price_cents,woo_variation_id,sku,stock_status,attributes)
   values($1,$2,$3,$4,$5,$6,$7::jsonb)
   on conflict (woo_variation_id) where woo_variation_id is not null do update set label=excluded.label,price_cents=excluded.price_cents,sku=excluded.sku,stock_status=excluded.stock_status,attributes=excluded.attributes`,
   [productId,Object.values(attrs).join(" / ")||r.Name||"Variation "+variationId,price,variationId,r.SKU||null,r["Stock status"]||null,JSON.stringify(attrs)]);
 }
 await client.query("COMMIT");
 console.log("Import committed from supplied WooCommerce CSV; no rows outside that source were created.");
}catch(e){await client.query("ROLLBACK");throw e;}finally{await client.end();}
