import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWooCommerceCsv as parse} from './woocommerce-csv.mjs';
test('truncated row rejected',()=>assert.throws(()=>parse('SKU,Price,Stock\nA,12'),/fewer values/));
test('explicit empty cell accepted',()=>assert.deepEqual(parse('SKU,Price,Stock\nA,12,'),[{SKU:'A',Price:'12',Stock:''}]));
test('quoted comma and BOM CRLF',()=>assert.deepEqual(parse('\uFEFFSKU,Name\r\nA,"Cake, vanilla"'),[{SKU:'A',Name:'Cake, vanilla'}]));
