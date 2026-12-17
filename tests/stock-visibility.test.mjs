import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogSnapshot, storefrontCatalogRows } from '../server/catalog.js';
import { priceQuote } from '../server/pricing.js';

test('HeyboPet sells white fountains and filters independently of free stock', async () => {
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
  assert.equal(canOrder(white, 2), true);
  assert.equal(canOrder(black, 1), false);
  for (const stock of [2, 0, -1]) {
    white.stock_quantity = filters.stock_quantity = stock;
    filters.availability = 'source_on_demand';
    const shelf = storefrontCatalogRows(await catalogSnapshot(db));
    assert.deepEqual(shelf.map(r => r.variant_id), [white.variant_id, filters.variant_id]);
    assert.ok(shelf.every(r => r.orderable && r.deliveryAvailable && !r.pickupAvailable));
    for (const row of [white, filters]) {
      const quote = priceQuote([{ productId:row.product_id, variantId:row.variant_id, qty:1 }], [row]);
      assert.equal(quote.orderable, true);
      assert.equal(quote.items[0].sourceMode, 'open_order');
    }
  }
});

test('a temporary pause keeps the pack visible and priced, blocks checkout and can be reversed', async () => {
  const pack = { product_id:'rc-british', variant_id:'rc-british-400g', sale_status:'unavailable',
    availability:'on_hand', price_confirmed:true, source_price_cents:935, stock_quantity:1, reserved_quantity:0 };
  const sibling = { ...pack, variant_id:'rc-british-2000g', sale_status:'available', source_price_cents:3283 };
  const db = {query:async sql => ({rows: sql.includes('FROM catalog_variants v JOIN catalog_products p') ? [pack,sibling] : []})};
  const [paused, active] = storefrontCatalogRows(await catalogSnapshot(db));
  assert.equal(paused.priceCents,935);
  assert.equal(paused.saleStatus,'unavailable');
  assert.equal(paused.availableForCart,false);
  assert.equal(paused.pickupAvailable,false);
  assert.equal(paused.deliveryAvailable,false);
  assert.equal(active.availableForCart,true);
  const quote = () => priceQuote([{productId:pack.product_id,variantId:pack.variant_id,qty:1}],[pack]);
  assert.equal(quote().orderable,false);
  pack.sale_status='available';
  assert.equal(quote().orderable,true);
});
