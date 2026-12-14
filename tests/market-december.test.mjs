import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogRows } from '../server/catalog.js';
import { isDecemberMarketVariant, publishDecemberProducts } from '../server/market-product-publication.js';
import { seoProductForId } from '../seo-products.js';
import { translateFor } from '../locale.js';

const rows = catalogRows().filter(row => row.product.id.startsWith('cmd-local-'));
test('December delivery assortment has exact options, prices and translated photos', () => {
  assert.equal(new Set(rows.map(r => seoProductForId(r.product.id).path)).size, 16);
  assert.equal(new Set(rows.map(r => r.variant.id)).size, 30);
  assert.equal(new Set(rows.map(r => r.variant.imagePath || r.product.imagePath)).size, 27);
  assert.deepEqual(rows.map(r => r.variant.sourcePriceCents), [
    14795,2495,3295,3995,2495,3295,3995,8695,9995,11495,3995,3495,2995,4795,
    1195,1195,995,1295,1295,295,395,449,495,495,549,649,695,849,1795,2495]);
  for (const {product, variant} of rows) {
    assert.ok(variant.sourceOrderable && isDecemberMarketVariant(product.id, variant.id));
    assert.ok(!isDecemberMarketVariant('unrelated', variant.id));
    assert.equal(variant.source.availabilityStatus, 'source_on_demand');
    assert.equal(variant.source.purchasePriceStatus, 'unknown');
    assert.ok(variant.source.purchasePrice == null);
    for (const lang of ['es','uk']) {
      const expected = product.source.localized[lang];
      assert.equal(translateFor(product.name, lang, true), expected.name);
      assert.equal(translateFor(product.description, lang, true), expected.description);
      assert.equal(translateFor(variant.source.image.alt, lang, true),
        expected.name + ' - ' + translateFor(variant.label, lang, true));
    }
  }
});
test('second import leaves manual changes untouched', async () => {
  let added = false;
  const updates = [];
  const db = { async query(sql, params) {
    if (sql.startsWith('INSERT INTO catalog_migrations')) {
      if (added) return {rowCount: 0};
      added = true;
    } else if (sql.startsWith('UPDATE catalog_variants')) updates.push(params);
    return {rowCount: 1};
  }};
  await publishDecemberProducts(db);
  await publishDecemberProducts(db);
  assert.deepEqual(updates, rows.map(({variant:v}) => [v.id,v.productId,v.sourcePriceCents]));
});
