import test from 'node:test';
import assert from 'node:assert/strict';
import { correctExternalSale, planExternalSaleLine } from '../server/external-sale-corrections.js';

const prior = { physical_quantity: 2, purchase_cost_cents: 3119,
  purchase_taxes_confirmed: true, purchase_document_ref: 'TEST-1' };
const variant = { verified_quantity: 1, verified_cost_cents: 2000, document_ref: 'TEST-2' };
const line = options => ({ variantId: 'item', quantity: 1, unitPriceCents: 2500,
  handedOverQuantity: 0, returnedQuantity: 0, ...options });

test('removing a sold unit preserves stock and cost until the unit physically returns', () => {
  const correction = planExternalSaleLine(line(), prior, variant);
  assert.equal(correction.delta, 0);
  assert.equal(correction.physical, 2);
  assert.equal(correction.cost, 3119);
  const returned = planExternalSaleLine(line({ returnedQuantity: 1 }), prior, variant);
  assert.equal(returned.delta, 1);
  assert.equal(returned.physical, 1);
  assert.equal(returned.cost, 1560);
  assert.throws(() => planExternalSaleLine(line({ returnedQuantity: 2 }), prior, variant), /Нельзя вернуть/);
});

test('additional handoff must be explicit and adds only new units at their actual cost', () => {
  assert.throws(() => planExternalSaleLine(line({ quantity: 3 }), prior, variant), /Подтвердите фактическую выдачу 1/);
  const correction = planExternalSaleLine(line({ quantity: 3, handedOverQuantity: 1 }), prior, variant);
  assert.equal(correction.delta, -1);
  assert.equal(correction.cost, 5119);
  assert.equal(correction.documentRef, 'TEST-1 + TEST-2');
  const stillAway = planExternalSaleLine(line({ quantity: 2 }), prior, variant);
  assert.equal(stillAway.delta, 0);
  assert.equal(stillAway.cost, 3119);
  const unknown = planExternalSaleLine(line({ handedOverQuantity: 1 }), null, {});
  assert.equal(unknown.cost, null);
  assert.equal(unknown.taxes, null);
});

test('a partial return from mixed-cost batches leaves the remaining cost for document review', () => {
  const added = planExternalSaleLine(line({ quantity: 3, handedOverQuantity: 1 }), prior, variant);
  assert.equal(added.cost,5119);
  assert.equal(added.costsMixed,true);
  const mixed = { physical_quantity: added.physical, purchase_cost_cents: added.cost,
    purchase_taxes_confirmed: added.taxes, purchase_document_ref: added.documentRef,
    purchase_costs_mixed: added.costsMixed };
  const returned = planExternalSaleLine(line({ quantity: 2, returnedQuantity: 1 }),mixed,variant);
  assert.equal(returned.delta,1);
  assert.equal(returned.physical,2);
  assert.equal(returned.cost,null);
  assert.equal(returned.taxes,null);
  const fullyReturned = planExternalSaleLine(line({ quantity: 0, returnedQuantity: 3 }),mixed,variant);
  assert.equal(fullyReturned.cost,0);
  assert.equal(fullyReturned.costsMixed,false);
});

const saleId = '11111111-2222-4333-8444-555555555555';
const body = { idempotencyKey: '22222222-2222-4222-8222-222222222222', version: 0,
  paymentStatus: 'pending', amountCents: 2500, reason: 'Исправлена отметка оплаты', items: [line()] };

test('correction rejects non-manual sales and stale versions before reaching stock', async () => {
  const run = async sale => {
    const db = { async connect() { return { release() {}, async query(sql) {
      if (sql.includes('FROM external_sales')) {
        assert.match(sql, /left\(reference,6\)='admin-'.*fulfillment_status='handed_over'/s);
        assert.match(sql, /FOR UPDATE/);
        return { rows: sale ? [sale] : [] };
      }
      if (sql.includes('FROM admin_audit_events')) return { rows: [] };
      assert.doesNotMatch(sql, /catalog_variants|inventory_movements|UPDATE external_sales/);
      return { rows: [] };
    } }; } };
    return correctExternalSale(db, 'owner', saleId, body);
  };
  await assert.rejects(run(null), error => error.status === 404);
  await assert.rejects(run({ correction_version: 1 }), error => error.status === 409);
});
