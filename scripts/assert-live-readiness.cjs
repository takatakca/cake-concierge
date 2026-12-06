#!/usr/bin/env node
// READ-ONLY check for the repository's LIVE release readiness.
// Does not call providers, submit orders, modify external accounts or DNS.
const fs = require("node:fs");
const path = require("node:path");

const roots = [
  "src/routes",
  "src/components/home",
  "src/components/site",
  "src/lib/concierge.server.ts",
];
const isPreviewImport = /(?:from\s*["'][^"']*\/data\/mock["']|require\(["'][^"']*\/data\/mock["']\))/;
const files = [];
function visit(relative) {
  const full = path.resolve(process.cwd(), relative);
  if (!fs.existsSync(full)) throw new Error("Cannot verify missing LIVE route: " + relative);
  const stat = fs.statSync(full);
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(full)) visit(path.join(relative, name));
  } else if (/\.[cm]?[jt]sx?$/.test(relative)) {
    files.push(relative);
  }
}
for (const root of roots) visit(root);
const offenders = files.filter((relative) =>
  isPreviewImport.test(fs.readFileSync(relative, "utf8")),
);
if (offenders.length) {
  console.error("INNTIME LIVE RELEASE BLOCKED: customer storefront still uses synthetic catalogue or merchant data.");
  for (const name of offenders) console.error(" - " + name);
  console.error("Migrate public pages to active, tenant-authorized Supabase products before production publication.");
  if (process.argv.includes("--enforce")) process.exitCode = 1;
} else {
  console.log("LIVE source audit: no preview catalogue imports in public routes and site components.");
}
