#!/usr/bin/env bash
# Run after the CI database migrations. Both clients use only the disposable local instance.
set -euo pipefail
export PGHOST=127.0.0.1 PGPORT=54322 PGDATABASE=postgres PGUSER=postgres PGPASSWORD=postgres
export DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:54322/postgres?sslmode=disable'
csv=$(mktemp)
trap 'rm -f "$csv"' EXIT
# Make the check re-runnable on a used disposable database: remove only earlier CI fixture
# bakeries (slug ci-import-*), which cascades to their fixture products. The importer's
# cross-bakery guard stays untouched and is exercised below.
psql -XAtq -v ON_ERROR_STOP=1 -c "delete from public.bakeries where slug like 'ci-import-%'" >/dev/null
bakery=$(psql -XAtq -v ON_ERROR_STOP=1 -c "insert into public.bakeries(slug,name) values ('ci-import-' || gen_random_uuid(), 'CI importer fixture') returning id")
cat > "$csv" <<'CSV'
ID,Type,Name,Published,Regular price,Stock,In stock?,Parent,SKU,Attribute 1 name,Attribute 1 value(s)
701,variable,CI catalogue fixture,1,,,1,,CI-PARENT,Size,"A,B"
702,variation,Fixture A,1,8.75,2,1,CI-PARENT,CI-A,Size,A
703,variation,Fixture B,1,6.00,0,0,id:701,CI-B,Size,B
CSV
import_fixture() { node scripts/import-woocommerce-csv.mjs --csv "$csv" --bakery-id "$bakery" "$@"; }
counts() {
  psql -XAtq -v ON_ERROR_STOP=1 -c "select count(*) from public.products where bakery_id='$bakery'::uuid"
}
import_fixture
[[ "$(counts)" == 0 ]]
import_fixture --commit
import_fixture --commit
[[ "$(counts)" == 1 ]]
result=$(psql -XAtq -v ON_ERROR_STOP=1 -c "select p.base_price_cents, count(v.id), count(v.id) filter (where v.active) from public.products p join public.product_variants v on v.product_id=p.id where p.bakery_id='$bakery'::uuid group by p.base_price_cents")
[[ "$result" == '875|2|1' ]]
# Guard: the same WooCommerce ids must be refused for a different bakery.
other=$(psql -XAtq -v ON_ERROR_STOP=1 -c "insert into public.bakeries(slug,name) values ('ci-import-' || gen_random_uuid(), 'CI importer other') returning id")
if node scripts/import-woocommerce-csv.mjs --csv "$csv" --bakery-id "$other" --commit >/dev/null 2>&1; then
  echo 'FAIL: importer accepted WooCommerce ids already linked to another bakery' >&2; exit 1
fi
echo 'PostgreSQL importer verified: zero dry-run writes, repeatable import, stock and parent pricing.'
