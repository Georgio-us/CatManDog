import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareRevision, copySignature, packSignature } from '../scripts/seo-revision.mjs';
import { catalogSnapshot } from '../server/catalog.js';
import { es } from '../locales/es.js';

test('a change in a single locale or a replaced file at the same URL is visible', () => {
  const page = '<title>A</title><meta name="description" content="B"><h1>C</h1><p class="editorial-deck">D</p>';
  const v = { label:'1 kg', image_path:'/one.webp' };
  const old = {path:'/producto/x',copy:{uk:copySignature(page)},packs:{x:packSignature(v,'a')}};
  assert.ok(old.copy.uk);
  assert.deepEqual(compareRevision(old,old),[]);
  assert.equal(compareRevision(old,{...old,copy:{uk:copySignature(page.replace('>D<','>E<'))},
    packs:{x:packSignature(v,'b')}}).length,2);
  assert.equal(compareRevision(old,{...old,packs:{y:old.packs.x}}).length,2);
  assert.equal(packSignature({...v,priceCents:200,saleStatus:'unavailable'},'a'),old.packs.x);
  assert.equal(copySignature('<h1>Only</h1>'),null);
});

test('legacy Duvo dimensions use the configured colours and preserve subsequent changes', async () => {
  const entries = [['7515812','30 × 30 × 45 см'],['7515817','30 × 30 × 28 см'],['7515817','Новый цвет']];
  const rows = entries.map(([id,label])=>({product_id:'yagu-'+id,variant_id:'yagu-'+id+'-catalog-pack',label}));
  const db = {query: async sql=>({rows:sql.includes('FROM catalog_variants v JOIN catalog_products p') ? rows : []})};
  assert.deepEqual((await catalogSnapshot(db)).map(v=>v.label),['Серый','Бежевый','Новый цвет']);
  assert.equal(es['Аромат'],'Aroma');
  assert.equal(es['Формат'],'Formato');
});

test('revision file keeps one baseline per product', async () => {
  const {readFile} = await import('node:fs/promises');
  const file = await readFile(new URL('../seo-revision.json',import.meta.url),'utf8');
  const keys = [...file.matchAll(/^    "([^"]+)": \{"path":/gmu)].map(match=>match[1]);
  assert.equal(keys.length,Object.keys(JSON.parse(file).records).length);
  assert.equal(new Set(keys).size,keys.length);
});
