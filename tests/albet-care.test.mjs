import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogRows } from '../server/catalog.js';
import { seoProducts } from '../seo-products.js';
import { homeGroupForProduct } from '../home-catalog.js';

test('Albet dog care keeps purchase bases separate from public prices and sells on demand', () => {
  const rows = catalogRows().filter(row => row.product.id.startsWith('albet-'));
  assert.equal(rows.length, 4);
  for (const [ean, cost, retail] of [
    ['8711231199938', 4.10, 689], ['5056512467003', 6.25, 1245],
    ['5056512469502', 5, 949], ['5056512497208', 5, 999]
  ]) {
    const { product, variant } = rows.find(row => row.variant.source.ean === ean);
    assert.equal(product.pet, 'dog');
    assert.equal(homeGroupForProduct(product), 'care');
    assert.equal(seoProducts.find(p => p.id === product.id).categoryPath, '/catalogo/perros/cuidado');
    assert.equal(variant.sourceOrderable, true);
    assert.equal(variant.source.availabilityStatus, 'source_on_demand');
    assert.equal(variant.sourcePriceCents, retail);
    assert.equal(variant.source.purchasePrice, cost);
    assert.equal(product.source.variants[0].purchasePrice, undefined);
  }
});
