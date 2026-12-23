#!/usr/bin/env bash
set -euo pipefail

expected_sha=${1:?Pass the commit SHA embedded in the build}
workdir=$(mktemp -d)
origin=http://127.0.0.1:8787
bunx --no-install wrangler dev --local --config .output/server/wrangler.json \
  --var "SUPABASE_URL:${SUPABASE_URL:?Catalogue API URL required}" \
  --var "SUPABASE_PUBLISHABLE_KEY:${SUPABASE_PUBLISHABLE_KEY:?Catalogue public key required}" \
  --ip 127.0.0.1 --port 8787 >"$workdir/worker.log" 2>&1 &
worker_pid=$!
cleanup() {
  result=$?
  kill "$worker_pid" 2>/dev/null || true
  wait "$worker_pid" 2>/dev/null || true
  if (( result != 0 )); then cat "$workdir/worker.log" >&2; fi
  rm -rf "$workdir"
}
trap cleanup EXIT

curl --noproxy '*' --fail --silent --show-error --retry 20 --retry-connrefused \
  --retry-delay 1 --max-time 10 "$origin/api/public/health" > "$workdir/health.json"
jq -e --arg sha "$expected_sha" \
  '.service == "inntime" and .status == "ok" and .check == "liveness" and .version == $sha' \
  "$workdir/health.json" > /dev/null
curl --noproxy '*' --fail --silent --show-error --location --max-time 20 "$origin/cakes" > "$workdir/catalog.html"
grep -q 'Tous les produits' "$workdir/catalog.html"
curl --noproxy '*' --fail --silent --show-error --location --max-time 20 "$origin/cart" > "$workdir/cart.html"
grep -q 'Votre panier est vide' "$workdir/cart.html"
curl --noproxy '*' --fail --silent --show-error --max-time 20 "$origin/services" > "$workdir/services.html"
grep -q "Estimer la livraison" "$workdir/services.html"
curl --noproxy '*' --fail --silent --show-error --max-time 20 "$origin/pricing" > "$workdir/pricing.html"
grep -q "Prix des gâteaux" "$workdir/pricing.html"
echo "Built Worker verified: release SHA, catalogue, empty cart, services and pricing."
if [[ "${2:-}" == "--mobile" ]]; then
  node scripts/verify-mobile-storefront.mjs
fi
