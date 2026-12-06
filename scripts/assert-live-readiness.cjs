#!/usr/bin/env node
// Non-transactional release guard. Audits the REAL application source; never
// calls a provider, sends a message, places an order or changes live DNS.
const fs = require("node:fs");
const path = require("node:path");

const previewPaths = [
  "src/routes/index.tsx",
  "src/routes/cakes.index.tsx",
  "src/routes/cakes.$slug.tsx",
  "src/routes/bakeries.tsx",
  "src/routes/bakeries.$slug.tsx",
  "src/components/home/Sections.tsx",
  "src/lib/concierge.server.ts",
];
const offenders = previewPaths.filter((p) => {
  const full = path.join(process.cwd(), p);
  return fs.existsSync(full) && /(?:from\s*["']@\/data\/mock["']|require\(["']@\/data\/mock["']\))/.test(fs.readFileSync(full, "utf8"));
});
if (offenders.length) {
  console.error("INNTIME LIVE RELEASE BLOCKED: preview catalogue, testimonials or merchants still appear in public pages:");
  for (const offender of offenders) console.error(" - " + offender);
  console.error("Migrate these public pages to verified tenant-scoped merchant inventory BEFORE replacing the WooCommerce storefront.");
  if (process.argv.includes("--enforce")) process.exitCode = 1;
} else {
  console.log("No known preview catalogue imports in public commerce routes.");
}
