import test from 'node:test';
import assert from 'node:assert/strict';
import { validCatalogResponse } from '../catalog-response.js';

const a = {product_id:'a',variant_id:'small'};
const b = {product_id:'b',variant_id:'large'};
test('empty, malformed, truncated and duplicate catalog snapshots cannot replace server markup',()=>{
  for (const rows of [undefined, {}, [], [null], [{}], [a,a]]) assert.equal(validCatalogResponse(rows),false);
  assert.equal(validCatalogResponse([a],{minimum:2}),false);
  assert.equal(validCatalogResponse([a,b],{minimum:2}),true);
});
test('a different family or missing selected size cannot stand in for the server product',()=>{
  const expected = {productId:'b',expectedSku:'large'};
  assert.equal(validCatalogResponse([a],expected),false);
  assert.equal(validCatalogResponse([a,{...b,variant_id:'other'}],expected),false);
  assert.equal(validCatalogResponse([a,b],expected),true);
});
