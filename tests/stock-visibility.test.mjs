import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogSnapshot, storefrontCatalogRows } from '../server/catalog.js';
import { priceQuote } from '../server/pricing.js';

test('HeyboPet keeps internal rows but only sells free white fountains and filters', async () => {
  const white = { product_id:'heybopet-hb-pwfs-s30s', variant_id:'heybopet-hb-pwfs-s30s-white',
    name:'HeyboPet', sale_status:'available', availability:'on_hand', price_confirmed:true,
    source_price_cents:5490, stock_quantity:3, reserved_quantity:1, committed_quantity:1 };
  const black = { ...white, variant_id:'heybopet-hb-pwfs-s30s-black' };
  const filters = { ...white, product_id:'heybopet-pwf-filters-3', variant_id:'heybopet-pwf-filters-3-box' };
  const db = { query: async sql => ({ rows:sql.includes('FROM catalog_variants v JOIN catalog_products p') ?
    [white,black,filters] : [] }) };
  const rows = await catalogSnapshot(db);
  assert.equal(rows.length, 3);
  assert.equal(rows[1].sale_status, 'unavailable');
  assert.deepEqual(storefrontCatalogRows(rows).map(r => r.variant_id), [white.variant_id, filters.variant_id]);
  const canOrder = (row, qty) => priceQuote([{ productId:row.product_id, variantId:row.variant_id, qty }], [row]).orderable;
  assert.equal(canOrder(white, 1), true);
  assert.equal(canOrder(white, 2), false);
  assert.equal(canOrder(black, 1), false);
  white.reserved_quantity++;
  filters.availability = 'source_on_demand';
  assert.equal(storefrontCatalogRows(await catalogSnapshot(db)).length, 0);
});
