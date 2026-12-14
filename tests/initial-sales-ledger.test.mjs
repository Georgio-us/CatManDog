import test from 'node:test';
import assert from 'node:assert/strict';
import { seedInitialSalesLedger } from '../server/initial-sales-ledger.js';

test('existing Uniko stock movement is linked without another decrement', async () => {
  const references = new Map([['neighbor-pouches-2026-11-21', 'neighbor']]);
  const variants = ['royalcanin-93e8aeca-85g',
    'tc-4e50c58957-reference-pack', 'tc-0707caf730-reference-pack',
    'yagu-7515988-catalog-pack'];
  const stockUpdates = [];
  const linkedMovements = [];
  const client = { async query(sql, params = []) {
    if (sql.includes('SELECT id FROM external_sales')) {
      const reference = params[0] || 'neighbor-pouches-2026-11-21';
      return { rows: references.has(reference) ? [{ id: references.get(reference) }] : [] };
    }
    if (sql.includes("SELECT id FROM orders WHERE number='CMD-10004'"))
      return { rows: [{ id: 'anton' }] };
    if (sql.includes('SELECT id FROM inventory_movements'))
      return { rows: [{ id: 'existing-uniko-movement' }] };
    if (sql.includes('SELECT id,stock_quantity,reserved_quantity FROM catalog_variants'))
      return { rows: variants.map(id => ({ id, stock_quantity: 3, reserved_quantity: 0 })) };
    if (sql.includes('UPDATE catalog_variants SET')) {
      stockUpdates.push(params[0]);
      return { rows: [{ stock_quantity: 2, reserved_quantity: 0 }] };
    }
    if (sql.includes('INSERT INTO external_sales')) {
      references.set(params[1], params[0]);
      return { rows: [], rowCount: 1 };
    }
    if (sql.includes('INSERT INTO external_sale_items') && params.at(-1)==='existing-uniko-movement') {
      assert.match(sql,/1100,469/);
      assert.match(sql,/2600001284/);
    }
    if (sql.includes('INSERT INTO external_sale_items'))
      linkedMovements.push(params.at(-1));
    return { rows: [], rowCount: 1 };
  } };
  await seedInitialSalesLedger(client);
  assert.deepEqual(stockUpdates.sort(), [...variants].sort());
  assert.ok(linkedMovements.includes('existing-uniko-movement'));
  assert.equal(references.size, 3);
  await seedInitialSalesLedger(client);
  assert.equal(stockUpdates.length, 4);
});

test('owner confirmed Anton handoff consumes the existing reservation once', async () => {
  let delivered = false;
  const movements = [];
  const client = { async query(sql, params = []) {
    if (sql.includes('SELECT id FROM external_sales')) return { rows: [] };
    if (sql.includes("SELECT id FROM orders WHERE number='CMD-10004'"))
      return { rows: [{ id: 'anton' }] };
    if (sql.includes('SELECT id,status,stock_state,total_cents FROM orders'))
      return { rows: [{ id: 'anton', total_cents: 3735,
        status: delivered ? 'delivered' : 'received', stock_state: delivered ? 'consumed' : 'reserved' }] };
    if (sql.includes('FROM order_items')) return { rows: [
      { variant_id: 'dentalife', quantity: 1, source_mode: 'on_hand' },
      { variant_id: 'duvo', quantity: 1, source_mode: 'on_hand' },
      { variant_id: 'royal', quantity: 1, source_mode: 'on_hand' }
    ] };
    if (sql.includes('UPDATE catalog_variants SET'))
      return { rows: [{ stock_quantity: 0, reserved_quantity: 0 }] };
    if (sql.includes('INSERT INTO inventory_movements')) movements.push(params);
    if (sql.includes("UPDATE orders SET status='delivered'")) delivered = true;
    if (sql.includes('SELECT id FROM inventory_movements')) return { rows: [] };
    if (sql.includes('SELECT id,stock_quantity,reserved_quantity FROM catalog_variants'))
      return { rows: [] };
    return { rows: [] };
  } };
  await seedInitialSalesLedger(client);
  assert.equal(delivered, true);
  assert.equal(movements.length, 3);
  assert.ok(movements.every(row => row[4] === -1 && row[5] === -1));
  await seedInitialSalesLedger(client);
  assert.equal(movements.length, 3);
});

test('verified Stripe fee and Persian pouch gift are recorded once against CMD-10006', async () => {
  let fee = null;
  let stock = 12;
  let movement = null;
  let gift = null;
  let expense = null;
  const client = { async query(sql, params = []) {
    if (sql.includes("FROM orders WHERE number='CMD-10006'"))
      return { rows: [{ id: 'slava', stripe_fee_cents: fee,
        stripe_payment_intent_id: 'pi_3UhRvTFHvDnlkvf61kLhDOQr' }] };
    if (sql.includes('UPDATE orders SET stripe_fee_cents=126')) {
      fee = 126;
      return { rows: [{ id: 'slava' }] };
    }
    if (sql.includes('SELECT id FROM inventory_movements') && params[0] ===
        'owner-gift-cmd-10006-persian-adult-pate-85g')
      return { rows: movement ? [{ id: movement }] : [] };
    if (sql.includes('SELECT id,cost_cents FROM order_gift_items'))
      return { rows: gift ? [{ id: gift, cost_cents: 104 }] : [] };
    if (sql.includes('FROM catalog_variants v') &&
        params[0] === 'royalcanin-676d439a-85g')
      return { rows: [{ id: params[0], stock_quantity: stock,
        reserved_quantity: 0, verified_quantity: 12,
        verified_total_cost_cents: 1242, document_ref: 'RWEB-ES26142436',
        name: 'Royal Canin Persian Adult паштет' }] };
    if (sql.includes('UPDATE catalog_variants SET stock_quantity=stock_quantity-1')) {
      stock -= 1;
      return { rows: [{ stock_quantity: stock, reserved_quantity: 0 }] };
    }
    if (sql.includes('INSERT INTO inventory_movements') && params[3] ===
        'owner-gift-cmd-10006-persian-adult-pate-85g') movement = params[0];
    if (sql.includes('INSERT INTO owner_expenses') && params[1] ===
        'owner-gift-cmd-10006-persian-adult-pate-85g') expense = params[0];
    if (sql.includes('INSERT INTO order_gift_items') && params[2] ===
        'royal-canin-persian-adult-pate-85g') gift = params[0];
    return { rows: [], rowCount: 1 };
  } };
  await seedInitialSalesLedger(client);
  assert.equal(fee, 126);
  assert.equal(stock, 11);
  assert.ok(movement && gift && expense);
  await seedInitialSalesLedger(client);
  assert.equal(stock, 11);
});
