import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWooCommerceCsv as parse} from './woocommerce-csv.mjs';
test('truncated row rejected',()=>assert.throws(()=>parse('SKU,Price,Stock\nA,12'),/fewer values/));
test('explicit empty cell accepted',()=>assert.deepEqual(parse('SKU,Price,Stock\nA,12,'),[{SKU:'A',Price:'12',Stock:''}]));
test('quoted comma and BOM CRLF',()=>assert.deepEqual(parse('\uFEFFSKU,Name\r\nA,"Cake, vanilla"'),[{SKU:'A',Name:'Cake, vanilla'}]));

import { mkdtempSync, writeFileSync, existsSync, readFileSync, rmSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, delimiter } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function importerFixture(input, commit = false) {
  const dir = mkdtempSync(join(tmpdir(), 'woo-csv-boundary-'));
  try {
    const csv = join(dir, 'products.csv');
    const capture = join(dir, 'psql-called');
    const fakePsql = join(dir, 'psql');
    writeFileSync(csv, input);
    writeFileSync(fakePsql, '#!/bin/sh\nprintf "%s\\n" "$*" >> "$PSQL_CAPTURE"\nif [ "$#" -gt 0 ]; then printf "1\\n"; fi\n');
    chmodSync(fakePsql, 0o755);
    const args = [fileURLToPath(new URL('./import-woocommerce-csv.mjs', import.meta.url)), '--csv', csv, '--bakery-id', '00000000-0000-4000-8000-000000000001'];
    if (commit) args.push('--commit');
    const result = spawnSync(process.execPath, args, {
      encoding: 'utf8',
      env: { ...process.env, DATABASE_URL: 'postgresql://fixture:fixture@127.0.0.1:1/catalog', PSQL_CAPTURE: capture, PATH: dir + delimiter + process.env.PATH },
    });
    return { result, psqlCalls: existsSync(capture) ? readFileSync(capture, 'utf8').trim().split('\n') : [] };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('importer rejects a truncated product before any database lookup or write', () => {
  const { result, psqlCalls } = importerFixture('ID,Type,Name,Published,Regular price,Stock status,SKU\n101,simple,Cake,1,36.00,instock', true);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /fewer values/);
  assert.deepEqual(psqlCalls, []);
});

test('importer accepts an explicit empty SKU in a validated dry-run', () => {
  const { result, psqlCalls } = importerFixture('ID,Type,Name,Published,Regular price,Stock status,SKU\n101,simple,Cake,1,36.00,instock,');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /"mode": "dry-run"/);
  assert.match(result.stdout, /"products": 1/);
  assert.equal(psqlCalls.length, 1);
  assert.match(psqlCalls[0], /-c select count\(\*\) from public\.bakeries/);
});
