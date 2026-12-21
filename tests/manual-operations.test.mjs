import test from 'node:test';
import assert from 'node:assert/strict';
import { writeoffCost, readUnlinkedGiftWriteoff, confirmExternalSaleItemCost, confirmExternalSalePayment, recordManualOperation, manualOperationChoices } from '../server/manual-operations.js';

const key = '11111111-1111-4111-8111-111111111111';
function database() {
  const state = { stock: 2, sale: null, personal: null, movements: 0, packaging: [], expenses: [] };
  const variant = { id: 'food-1', variant_id: 'food-1', name: 'Корм', label: '1 кг',
    stock_quantity: 2, reserved_quantity: 0, source_price_cents: 999,
    price_override_cents: null, price_confirmed: true, price_source: {},
    verified_quantity: 2, verified_cost_cents: 800 };
  const query = async (sql, params = []) => {
    if (sql.includes('FROM external_sales WHERE reference'))
      return { rows: state.sale ? [{ id: state.sale, reference: `admin-${key}` }] : [] };
    if (sql.includes('FROM owner_expenses WHERE reference'))
      return { rows: state.personal ? [{ id: state.personal }] : [] };
    if (sql.includes('FROM catalog_variants v JOIN catalog_products p'))
      return { rows: sql.includes('FOR UPDATE') ? [{ ...variant, stock_quantity: state.stock }] :
        [{ ...variant, image_path: '' }] };
    if (sql.includes('UPDATE catalog_variants SET')) {
      if (state.stock < params[0]) return { rows: [] };
      state.stock -= params[0];
      return { rows: [{ stock_quantity: state.stock, reserved_quantity: 0 }] };
    }
    if (sql.includes('INSERT INTO external_sales')) { state.sale = params[0]; state.saleRecord = params; }
    if (sql.includes('INSERT INTO external_sale_items')) state.saleLine = params;
    if (sql.includes('INSERT INTO owner_expenses')) state.personal = params[0];
    if (sql.includes('INSERT INTO inventory_movements')) state.movements++;
    if (sql.includes('INSERT INTO sale_packaging_items')) state.packaging.push(params);
    if (sql.includes('INSERT INTO sale_cash_expenses')) state.expenses.push(params);
    return { rows: [], rowCount: 1 };
  };
  return { state, db: { query, async connect() { return { query, release() {} }; } } };
}

test('manual sale records stock, packaging and actual transport once', async () => {
  const { db, state } = database();
  const body = { kind: 'sale', idempotencyKey: key, customer: 'Сосед',
    paymentChannel: 'cash', receivedCents: 999,
    items: [{ variantId: 'food-1', quantity: 1 }],
    packaging: { green_bag: 1, sticker: 2 },
    expenses: [{ kind: 'delivery', description: 'Такси', amountCents: 450 }] };
  const first = await recordManualOperation(db, 'owner-1', body);
  assert.equal(first.alreadyRecorded, false);
  assert.equal(state.stock, 1);
  assert.equal(state.movements, 1);
  assert.equal(state.packaging.length, 2);
  assert.equal(state.expenses.length, 1);
  const second = await recordManualOperation(db, 'owner-1', body);
  assert.equal(second.alreadyRecorded, true);
  assert.equal(state.stock, 1);
  assert.equal(state.movements, 1);
});

test('personal use is kept out of sales and still decrements physical stock', async () => {
  const { db, state } = database();
  await recordManualOperation(db, 'owner-1', { kind: 'personal', idempotencyKey: key,
    items: [{ variantId: 'food-1', quantity: 1 }] });
  assert.equal(state.sale, null);
  assert.ok(state.personal);
  assert.equal(state.stock, 1);
});

test('manual choices show only stock available after reservations with separate retail and cost', async () => {
  const { db } = database();
  const choices = await manualOperationChoices(db);
  assert.equal(choices.variants[0].priceCents, 999);
  assert.equal(choices.variants[0].costCents, 400);
  assert.equal(choices.packaging.length, 7); assert.equal(choices.packaging.find(x=>x.code==='box_500_350_300').cost1e4,11225);
  assert.equal(choices.packaging.find(x=>x.code==='gift_house').cost1e4,9992);
});

test('a handoff with unknown cost records the stock movement without inventing a purchase price', async () => {
  const { db, state } = database();
  const original = db.connect;
  db.connect = async () => {
    const client = await original();
    const query = client.query;
    client.query = async (sql, params) => sql.includes('FOR UPDATE OF v')
      ? { rows: [{ id: 'food-1', name: 'Корм', stock_quantity: 2,
          reserved_quantity: 0, source_price_cents: 999, price_confirmed: true,
          verified_quantity: null, verified_cost_cents: null }] }
      : query(sql, params);
    return client;
  };
  await recordManualOperation(db, 'owner-1', { kind: 'sale', idempotencyKey: key,
    customer: 'Сосед', paymentStatus: 'pending', expectedCents: 999,
    items: [{ variantId: 'food-1', quantity: 1 }] });
  assert.equal(state.stock, 1);
  assert.equal(state.saleRecord[5], null);
  assert.equal(state.saleLine[4], null);
  assert.equal(state.saleRecord[4], 0);
  assert.equal(state.saleRecord[10], 'pending');
  assert.equal(state.saleRecord[11], 999);
});


test('confirming offsite payment twice records one payment and never changes stock', async () => {
  const saleId = '22222222-2222-4222-8222-222222222222';
  const sale = { payment_status: 'pending', payment_channel: 'not_recorded', gross_cents: 0, expected_cents: 12456, correction_version: 0 };
  const writes = [];
  const db = { async connect() { return { release() {}, async query(sql, params) {
    if (sql.includes('FOR UPDATE')) return { rows: [{ ...sale }] };
    if (sql.startsWith('UPDATE external_sales')) {
      writes.push(sql);
      Object.assign(sale, { payment_status: 'paid', payment_channel: params[1], gross_cents: params[2] });
    } else assert.doesNotMatch(sql, /inventory_movements|catalog_variants/);
    return { rows: [] };
  } }; } };
  const payment = { paymentChannel: 'bank_transfer', receivedCents: 12456, version: 0 };
  await assert.rejects(confirmExternalSalePayment(db, 'owner-1', saleId,
    { ...payment, version: 1 }), /Продажа уже изменилась/);
  await assert.rejects(confirmExternalSalePayment(db, 'owner-1', saleId,
    { ...payment, version: undefined }), /Продажа уже изменилась/);
  await assert.rejects(confirmExternalSalePayment(db, 'owner-1', saleId,
    { ...payment, receivedCents: 12455 }), /должна совпасть/);
  assert.equal(sale.gross_cents, 0);
  assert.deepEqual(await confirmExternalSalePayment(db, 'owner-1', saleId, payment), { alreadyRecorded: false });
  assert.deepEqual(await confirmExternalSalePayment(db, 'owner-1', saleId, payment), { alreadyRecorded: true });
  await assert.rejects(confirmExternalSalePayment(db, 'owner-1', saleId, { ...payment, paymentChannel: 'cash' }), /Статус оплаты уже изменён/);
  assert.equal(writes.length, 1);
  assert.equal(sale.gross_cents, 12456);
});


test('item cost reconciliation retains missing costs until every line is priced and protects a confirmed fact', async () => {
  const saleId = '22222222-2222-4222-8222-222222222222';
  const lines = new Map([
    ['food-1', { quantity: 2, purchase_cost_cents: null, purchase_document_ref: null, purchase_taxes_confirmed: null }],
    ['food-2', { quantity: 1, purchase_cost_cents: 500, purchase_document_ref: null, purchase_taxes_confirmed: false }],
    ['legacy', { quantity: 1, purchase_cost_cents: 800, purchase_document_ref: null, purchase_taxes_confirmed: null }]
  ]);
  const audit = [];
  let productCost = null;
  let version = 0;
  const db = { async connect() { return { release() {}, async query(sql, params) {
    assert.doesNotMatch(sql, /inventory_movements|catalog_variants|SET payment_status|SET gross_cents/);
    if (sql.includes('SELECT id,correction_version FROM external_sales'))
      return { rows: [{ id: saleId, correction_version: version }] };
    if (sql.includes('SELECT quantity,purchase_cost_cents')) {
      const line = lines.get(params[1]);
      return { rows: line ? [{ ...line }] : [] };
    }
    if (sql.includes('UPDATE external_sale_items')) Object.assign(lines.get(params[1]), {
      purchase_cost_cents: params[2], purchase_document_ref: params[3], purchase_taxes_confirmed: true
    });
    if (sql.includes('UPDATE external_sales')) {
      assert.match(sql, /correction_version=correction_version\+1/);
      version++;
      const costs = [...lines.values()].map(line => line.purchase_cost_cents);
      productCost = costs.includes(null) ? null : costs.reduce((total, cost) => total + cost, 0);
    }
    if (sql.includes('INSERT INTO admin_audit_events')) audit.push(params[3]);
    return { rows: [] };
  } }; } };
  const unknown = { variantId: 'food-1', purchaseCostCents: 1700, documentRef: ' FACT-1 ', taxesConfirmed: true, version: 1 };
  const estimate = { variantId: 'food-2', purchaseCostCents: 590, documentRef: 'FACT-2', taxesConfirmed: true, version: 0 };
  const confirm = body => confirmExternalSaleItemCost(db, 'owner-1', saleId, body);
  await assert.rejects(confirm({ ...estimate, taxesConfirmed: false }), /подтвердите налоги/);
  await assert.rejects(confirm({ ...estimate, purchaseCostCents: null }), /Укажите сумму/);
  await assert.rejects(confirm({ ...estimate, documentRef: ' ' }), /номер или ссылку/);
  assert.deepEqual(await confirm(estimate), { alreadyRecorded: false });
  assert.equal(productCost, null);
  await assert.rejects(confirm({ ...unknown, version: 0 }), /Продажа уже изменилась/);
  assert.deepEqual(await confirm(unknown), { alreadyRecorded: false });
  assert.equal(productCost, 3090);
  assert.deepEqual(await confirm(unknown), { alreadyRecorded: true });
  await assert.rejects(confirm({ ...unknown, purchaseCostCents: 1600 }), /уже подтверждена/);
  await assert.rejects(confirm({ ...unknown, documentRef: 'FACT-3' }), /уже подтверждена/);
  await assert.rejects(confirm({ ...unknown, variantId: 'legacy' }), /уже подтверждена/);
  assert.equal(audit.length, 2);
  assert.equal(audit[0].previousCostCents, 500);
  assert.equal(audit[1].previousCostCents, null);
  assert.equal(audit[1].documentRef, 'FACT-1');
  assert.equal(productCost, 3090);
});

test('issue costs use the landed line, never a tariff, zero or stale price', () => {
  const batch = {verified_cost_cents:1641, verified_quantity:16};
  assert.deepEqual(writeoffCost(batch,2,103),{unit:103,line:205});
  assert.throws(() => writeoffCost(batch,1,93));
  assert.throws(() => writeoffCost(batch,1,0));
  assert.throws(() => writeoffCost({purchase_price_cents:93},1));
  assert.throws(() => writeoffCost({...batch,verified_cost_cents:0},1));
});

test('gift links use the issue amount even after the next purchase', async () => {
  const client = {query:async sql => ({rows: sql.includes('FROM inventory_movements') ?
    [{issue_cost:205,verified_cost_cents:9900,verified_quantity:12,name:'Food',quantity:2}] : []})};
  assert.equal((await readUnlinkedGiftWriteoff(client,key)).giftCost,205);
});

test('zero-cost personal items and gifts never decrement stock', async () => {
  const {db,state} = database();
  const item = {variantId:'food-1',quantity:1,unitCostCents:0};
  await assert.rejects(recordManualOperation(db,'owner',{kind:'personal',idempotencyKey:key,items:[item]}));
  await assert.rejects(recordManualOperation(db,'owner',{kind:'sale',idempotencyKey:key,
    customer:'Test',paymentChannel:'cash',receivedCents:999,items:[{variantId:'food-1',quantity:1}],gift:item}));
  assert.equal(state.movements,0);
  assert.equal(state.stock,2);
});
