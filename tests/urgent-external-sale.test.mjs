import test from 'node:test';
import assert from 'node:assert/strict';
import { recordUrgentExternalSale } from '../server/urgent-external-sale.js';

const requestId = '9fd43f27-49a0-4b6c-9009-2d59a6ca483f';

test('paid urgent replacement links one offsite sale, closes request, and leaves catalog stock untouched', async () => {
  const statements = [];
  const request = { id: requestId, kind: 'urgent', status: 'in_progress',
    order_id: null, external_sale_id: null, contact_name: 'Hlib Nazarenko',
    payload: { productsCents: 895 } };
  const client = { release() {}, async query(sql, params = []) {
    statements.push([sql, params]);
    if (sql.includes('FROM service_requests WHERE id=$1 FOR UPDATE')) return { rows: [request] };
    return { rows: [] };
  } };
  const db = { async connect() { return client; } };
  const result = await recordUrgentExternalSale(db, 'staff-id', requestId, {
    receivedCents: 888, productCostCents: 664, paymentChannel: 'mono_ua',
    description: '8 рулонов с лимоном и 8 обычных', handedOver: false,
    packaging: { green_bag: 1, sticker: 1, paper_coupon: 1, welcome_card: 1 }
  });
  assert.equal(result.alreadyRecorded, false);
  const inserted = statements.find(([sql]) => sql.includes('INSERT INTO external_sales'));
  assert.equal(inserted[1][4], 888);
  assert.equal(inserted[1][5], 664);
  assert.equal(inserted[1][7], 'paid_pending_delivery');
  assert.equal(inserted[1][9], 7);
  assert.equal(statements.filter(([sql]) => sql.includes('INSERT INTO sale_packaging_items')).length, 4);
  assert.ok(statements.some(([sql]) => sql.includes("UPDATE service_requests SET external_sale_id=$2,status='resolved'")));
  assert.ok(!statements.some(([sql]) => /inventory_movements|stock_quantity|catalog_variants/i.test(sql)));
  assert.equal(statements.at(-1)[0], 'COMMIT');
});

test('urgent replacement rejects a request already linked to Stripe', async () => {
  const statements = [];
  const db = { async connect() { return { release() {}, async query(sql) {
    statements.push(sql);
    if (sql.includes('FROM service_requests WHERE id=$1 FOR UPDATE')) return { rows: [{
      id: requestId, kind: 'urgent', status: 'in_progress', order_id: 'stripe-order',
      external_sale_id: null }] };
    return { rows: [] };
  } }; } };
  await assert.rejects(recordUrgentExternalSale(db, 'staff-id', requestId, {
    receivedCents: 888, productCostCents: 664, paymentChannel: 'mono_ua',
    description: 'Замена', handedOver: false
  }), /Stripe/);
  assert.ok(statements.includes('ROLLBACK'));
  assert.ok(!statements.some(sql => sql.includes('INSERT INTO external_sales')));
});
