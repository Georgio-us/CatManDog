import { randomUUID } from 'node:crypto';
import { salePriceDecision } from './sale-price-policy.js';

export const packagingMaterials = [
  { code: 'black_bag', name: 'Большой чёрный пакет', cost1e4: 3284 },
  { code: 'green_bag', name: 'Маленький зелёный пакет', cost1e4: 2776 },
  { code: 'sticker', name: 'Наклейка', cost1e4: 2738, document: 'Imprenta Soriano 00004808' },
  { code: 'box_500_350_300', name: 'Коробка 50 × 35 × 30 см', cost1e4: 11225, document: 'Wangda 2611000349 от 13.11.2026' },
  { code: 'welcome_card', name: 'Welcome открытка', cost1e4: 4068 },
  { code: 'gift_house', name: 'Пустой подарочный домик', cost1e4: 9992 },
  { code: 'paper_coupon', name: 'Бумажный купон 10%', cost1e4: 4158 }
];

const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const uuid = value => /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value || '');

export const paymentChannels = ['cash','bank_transfer','card_terminal','privatbank_ua','uah_card_transfer','other'];

// Use the full landed amount for the quantity issued, rounding once per line.
export function writeoffCost(row, quantity, entered) {
  const count = row.verified_quantity;
  const total = row.verified_cost_cents;
  if (entered !== undefined && !integer(entered, 1, 1000000))
    fail('Стоимость списания должна быть положительной');
  if (count > 0 && total > 0) {
    if (quantity > count) fail('Количество превышает подтверждённую партию', 409);
    const unit = Math.round(total / count);
    if (entered !== undefined && entered !== unit)
      fail('Цена отличается от подтверждённой стоимости партии. Обновите товар', 409);
    const line = Math.round(total * quantity / count);
    if (unit > 0 && integer(line, 1, 2147483647)) return { unit, line };
  } else if (count == null && entered && integer(entered * quantity, 1, 2147483647)) {
    return { unit: entered, line: entered * quantity };
  }
  fail('Укажите фактическую закупку с налогами для списания');
}

export async function readUnlinkedGiftWriteoff(client, giftWriteoffId) {
  const { rows } = await client.query(`SELECT p.name,-m.delta_on_hand AS quantity,
    coalesce(m.writeoff_total_cents,m.capital_cost_cents) AS issue_cost
    FROM inventory_movements m JOIN catalog_variants v ON v.id=m.variant_id
    JOIN catalog_products p ON p.id=v.product_id
    WHERE m.id=$1 AND m.order_id IS NULL AND m.reason='marketing_expense' AND m.delta_on_hand<0 FOR UPDATE OF m`, [giftWriteoffId]);
  if (!rows.length) fail('Списание подарка не найдено', 404);
  const linked = await client.query(`SELECT id FROM external_sales WHERE gift_writeoff_id=$1
    UNION ALL SELECT id FROM owner_expenses WHERE stock_movement_id=$1
    UNION ALL SELECT event_id FROM marketing_movements WHERE movement_id=$1`, [giftWriteoffId]);
  if (linked.rows.length) fail('Подарок уже учтён в другой операции', 409);
  const writeoff = rows[0];
  const giftCost = writeoff.issue_cost;
  if (!integer(giftCost, 1, 2147483647)) fail('Проверьте стоимость подарка на дату списания');
  const giftDescription = `${writeoff.name} × ${writeoff.quantity}`;
  return { giftCost, giftDescription };
}

export async function manualOperationChoices(db) {
  const { rows } = await db.query(`SELECT v.id AS variant_id,v.label,v.stock_quantity,
    v.reserved_quantity,v.source_price_cents,v.price_override_cents,v.price_confirmed,
    v.source AS price_source,p.name,coalesce(v.image_path,p.image_path) AS image_path,
    verified.quantity AS verified_quantity,verified.total_cost_cents AS verified_cost_cents
    FROM catalog_variants v JOIN catalog_products p ON p.id=v.product_id
    LEFT JOIN verified_purchase_costs verified ON verified.variant_id=v.id
    WHERE v.active=true AND p.active=true AND coalesce(v.stock_quantity,0)>v.reserved_quantity
    ORDER BY p.name,v.label`);
  const { rows: giftWriteoffs } = await db.query(`SELECT m.id,p.name,v.label,-m.delta_on_hand AS quantity,
    m.note,m.created_at FROM inventory_movements m
    JOIN catalog_variants v ON v.id=m.variant_id JOIN catalog_products p ON p.id=v.product_id
    WHERE m.order_id IS NULL AND NOT EXISTS (SELECT 1 FROM marketing_movements mm WHERE mm.movement_id=m.id)
    AND m.reason='marketing_expense' AND m.delta_on_hand<0 AND NOT EXISTS
      (SELECT 1 FROM external_sales s WHERE s.gift_writeoff_id=m.id)
    AND NOT EXISTS (SELECT 1 FROM owner_expenses e WHERE e.stock_movement_id=m.id)
    ORDER BY m.created_at DESC LIMIT 50`);
  return { giftWriteoffs, variants: rows.map(row => {
    const retail = salePriceDecision(row);
    return { variantId: row.variant_id, name: row.name, label: row.label,
      imagePath: row.image_path || '', available: row.stock_quantity - row.reserved_quantity,
      priceCents: retail.accepted ? retail.priceCents : null,
      costCents: row.verified_quantity > 0
        ? Math.round(row.verified_cost_cents / row.verified_quantity) : null };
  }), packaging: packagingMaterials };
}

// One transaction covers the sale, materials, gifts, expenses and every stock movement.
export async function recordManualOperation(db, staffId, body) {
  const kind = body?.kind;
  const key = body?.idempotencyKey;
  if (!['sale', 'personal'].includes(kind) || !uuid(key)) fail('Проверьте тип операции и ключ');
  const items = body.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 40 ||
      items.some(item => typeof item.variantId !== 'string' ||
        !integer(item.quantity, 1, 999) ||
        (item.unitPriceCents !== undefined && !integer(item.unitPriceCents, 0, 1000000)) ||
        (item.unitCostCents !== undefined && !integer(item.unitCostCents, 0, 1000000))))
    fail('Проверьте товары и количество');
  const ids = items.map(item => item.variantId);
  if (new Set(ids).size !== ids.length) fail('Один SKU укажите одной строкой');
  const gift = kind === 'sale' && body.gift?.variantId ? body.gift : null;
  if (gift && (typeof gift.variantId !== 'string' ||
      !integer(gift.quantity, 1, 999) ||
      (gift.unitCostCents !== undefined && !integer(gift.unitCostCents, 0, 1000000))))
    fail('Проверьте подарочный товар');
  if (kind === 'personal' && (body.gift || body.packaging || body.expenses))
    fail('Личный расход не содержит продажи и упаковки');
  const customer = String(body.customer || '').trim().slice(0, 140);
  const paymentStatus = body.paymentStatus ?? 'paid';
  const pending = paymentStatus === 'pending';
  const payment = pending ? (body.paymentChannel || 'not_recorded') : body.paymentChannel;
  const amount = pending ? body.expectedCents : body.receivedCents;
  if (kind === 'sale' && (!customer || !['pending','paid'].includes(paymentStatus) ||
    !(paymentChannels.includes(payment) || pending && payment === 'not_recorded') ||
    !integer(amount, 1, 100000000))) fail('Укажите покупателя, статус и сумму оплаты');
  const giftWriteoffId = body.giftWriteoffId;
  if (giftWriteoffId && (kind !== 'sale' || gift || !uuid(giftWriteoffId)))
    fail('Выберите один способ учёта подарка');
  const unconfirmed = body.unconfirmedCosts ?? [];
  if (kind === 'sale' && (!Array.isArray(unconfirmed) ||
      unconfirmed.some(cost => !['packaging','delivery','other'].includes(cost))))
    fail('Проверьте статус расходов');
  const materials = body.packaging || {};
  if (kind === 'sale' && (typeof materials !== 'object' || Array.isArray(materials) ||
    Object.entries(materials).some(([code, qty]) =>
      !packagingMaterials.some(material => material.code === code) || !integer(qty, 0, 999))))
    fail('Проверьте упаковку');
  const expenses = body.expenses || [];
  if (kind === 'sale' && (!Array.isArray(expenses) || expenses.length > 10 ||
    expenses.some(expense => !['delivery','other'].includes(expense.kind) ||
      !String(expense.description || '').trim() ||
      !integer(expense.amountCents, 1, 1000000)))) fail('Проверьте дополнительные расходы');
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [key]);
    const prior = await client.query(`SELECT id,reference FROM external_sales WHERE reference=$1`,
      [`admin-${key}`]);
    const priorPersonal = kind === 'personal' ? await client.query(
      `SELECT id FROM owner_expenses WHERE reference=$1`, [`personal-${key}-${ids[0]}`]) : { rows: [] };
    if (prior.rows.length || priorPersonal.rows.length) {
      await client.query('COMMIT');
      return { ok: true, alreadyRecorded: true, reference: prior.rows[0]?.reference || `personal-${key}` };
    }
    const allIds = [...ids, ...(gift ? [gift.variantId] : [])];
    const locked = await client.query(`SELECT v.id,v.stock_quantity,v.reserved_quantity,
      v.source_price_cents,v.price_override_cents,v.price_confirmed,v.source AS price_source,
      v.purchase_price_cents,p.name,
      verified.quantity AS verified_quantity,verified.total_cost_cents AS verified_cost_cents,verified.document_ref
      FROM catalog_variants v JOIN catalog_products p ON p.id=v.product_id
      LEFT JOIN verified_purchase_costs verified ON verified.variant_id=v.id
      WHERE v.id=ANY($1::text[]) AND v.active=true AND p.active=true
      ORDER BY v.id FOR UPDATE OF v`, [allIds]);
    const variants = new Map(locked.rows.map(row => [row.id, row]));
    const lines = [...items, ...(gift ? [gift] : [])].map(item => {
      const row = variants.get(item.variantId);
      if (!row) fail(`SKU не найден: ${item.variantId}`, 404);
      if (Number(row.stock_quantity || 0) - Number(row.reserved_quantity || 0) < item.quantity)
        fail(`Недостаточно свободного остатка: ${row.name}`, 409);
      const verifiedCost = row.verified_quantity > 0
        ? Math.round(row.verified_cost_cents / row.verified_quantity) : null;
      const issue = kind === 'personal' || item === gift
        ? writeoffCost(row, item.quantity, item.unitCostCents) : null;
      const cost = issue?.unit ?? item.unitCostCents ?? verifiedCost;
      const verified = verifiedCost !== null && (item.unitCostCents === undefined || item.unitCostCents === verifiedCost);
      const lineCost = issue?.line ?? (verified ? Math.round(row.verified_cost_cents * item.quantity / row.verified_quantity)
        : cost === null ? null : cost * item.quantity);
      const taxesConfirmed = cost === null ? null : !!issue || verified || item.taxesConfirmed === true;
      const retail = salePriceDecision({ ...row, variant_id: row.id });
      const price = item.unitPriceCents ?? (retail.accepted ? retail.priceCents : null);
      if (kind === 'sale' && item !== gift && !integer(price, 0, 1000000))
        fail(`Укажите цену продажи: ${row.name}`);
      return { ...item, row, cost, price, lineCost, taxesConfirmed, documentRef: verified ? row.document_ref : null };
    });
    const saleLines = lines.slice(0, items.length);
    const giftLine = gift ? lines.at(-1) : null;
    const merchandise = saleLines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    if (kind === 'sale' && amount > merchandise + 1000000)
      fail('Сумма оплаты слишком отличается от стоимости товаров');
    let giftCost = giftLine?.lineCost ?? 0;
    let giftDescription = giftLine?.row.name ?? null;
    if (giftWriteoffId) ({ giftCost, giftDescription } = await readUnlinkedGiftWriteoff(client, giftWriteoffId));
    const saleId = randomUUID();
    const reference = `admin-${key}`;
    const productCost = saleLines.some(line => line.lineCost === null) ? null :
      saleLines.reduce((sum, line) => sum + line.lineCost, 0);
    if (kind === 'sale') await client.query(`INSERT INTO external_sales
      (id,reference,sale_date,customer_note,payment_channel,payment_status,paid_on,
       gross_cents,product_cost_cents,gift_cost_cents,documentation_status,
       extra_received_cents,gift_description,discount_cents,expected_cents,unconfirmed_costs,gift_writeoff_id)
      VALUES($1,$2,(now() AT TIME ZONE 'Europe/Madrid')::date,$3,$4,$11,
        CASE WHEN $11='paid' THEN (now() AT TIME ZONE 'Europe/Madrid')::date END,
        $5,$6,$7,'pending',$8,$9,$10,$12,$13,$14)`,
    [saleId, reference, customer, payment, pending ? 0 : amount, productCost, giftCost,
      Math.max(0, amount - merchandise), giftDescription, Math.max(0, merchandise - amount),
      paymentStatus, pending ? amount : null,
      [...new Set([...unconfirmed, ...(giftLine?.taxesConfirmed === false ? ['purchase_taxes'] : [])])],
      giftWriteoffId || null]);
    for (const line of lines) {
      const movementId = randomUUID();
      const changed = await client.query(`UPDATE catalog_variants SET
        stock_quantity=stock_quantity-$1,
        availability=CASE WHEN stock_quantity-$1=0 THEN 'source_on_demand' ELSE availability END,
        updated_at=now() WHERE id=$2 AND stock_quantity-reserved_quantity >= $1
        RETURNING stock_quantity,reserved_quantity`, [line.quantity, line.variantId]);
      if (!changed.rows.length) fail(`Остаток изменился: ${line.row.name}`, 409);
      await client.query(`INSERT INTO inventory_movements
        (id,variant_id,staff_id,unit_cost_cents,idempotency_key,reason,delta_on_hand,
         on_hand_after,reserved_after,note,unit_cost_includes_iva,writeoff_total_cents)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`, [movementId,line.variantId,staffId,
        line.cost,`${key}-${line.variantId}${line === giftLine ? '-gift' : ''}`, kind === 'personal' ? 'personal_expense' : line === giftLine ? 'marketing_expense' : 'manual_sale', -line.quantity,
        changed.rows[0].stock_quantity,changed.rows[0].reserved_quantity,
        kind === 'personal' ? 'Для себя' : line === giftLine ? `Подарок к продаже ${reference}` :
          `Продажа вне сайта ${reference}`, line.taxesConfirmed,
        kind === 'personal' || line === giftLine ? line.lineCost : null]);
      if (kind === 'sale' && line !== giftLine) await client.query(`INSERT INTO external_sale_items
        (sale_id,variant_id,quantity,unit_price_cents,purchase_cost_cents,stock_movement_id,purchase_document_ref,purchase_taxes_confirmed)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8)`, [saleId,line.variantId,line.quantity,line.price,
          line.lineCost,movementId,line.documentRef ?? null,line.taxesConfirmed]);
      if (kind === 'personal' || line === giftLine) await client.query(`INSERT INTO owner_expenses
        (id,reference,expense_date,item_name,variant_id,quantity,total_cost_cents,
         category,recipient,stock_movement_id,related_sale_reference)
        VALUES($1,$2,(now() AT TIME ZONE 'Europe/Madrid')::date,$3,$4,$5,$6,$7,$8,$9,$10)`, [randomUUID(),
          kind === 'personal' ? `personal-${key}-${line.variantId}` : `gift-${key}`,
          line.row.name,line.variantId,line.quantity,line.lineCost,
          kind === 'personal' ? 'personal' : 'welcome_gift',
          kind === 'personal' ? 'Владелец' : customer,movementId,
          kind === 'personal' ? null : reference]);
    }
    if (kind === 'sale') {
      for (const material of packagingMaterials) {
        const qty = materials[material.code] || 0;
        if (!qty) continue;
        await client.query(`INSERT INTO sale_packaging_items
          (id,external_sale_id,material_code,material_name,quantity,unit_cost_1e4,source_document)
          VALUES($1,$2,$3,$4,$5,$6,$7)`, [randomUUID(),saleId,material.code,
          material.name,qty,material.cost1e4,'Подтверждённая стоимость упаковки']);
      }
      for (const expense of expenses) await client.query(`INSERT INTO sale_cash_expenses
        (id,external_sale_id,kind,description,amount_cents,idempotency_key)
        VALUES($1,$2,$3,$4,$5,$6)`, [randomUUID(),saleId,expense.kind,
          String(expense.description).trim().slice(0,140),expense.amountCents,randomUUID()]);
    }
    await client.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,$3,$4,$5)`, [randomUUID(),staffId,
        kind === 'sale' ? 'external_sale_recorded' : 'personal_purchase_recorded',
        kind === 'sale' ? saleId : key,{ reference, items: ids, customer: kind === 'sale' ? customer : null }]);
    await client.query('COMMIT');
    return { ok: true, alreadyRecorded: false, reference };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

export async function confirmExternalSalePayment(db, staffId, saleId, body) {
  const received = body?.receivedCents;
  const payment = body?.paymentChannel;
  if (!uuid(saleId) || !paymentChannels.includes(payment) || !integer(received, 1, 100000000))
    fail('Укажите фактически полученную сумму и способ оплаты');
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { rows: [sale] } = await client.query(`SELECT payment_status,payment_channel,gross_cents,
      expected_cents,correction_version FROM external_sales
      WHERE id=$1 AND expected_cents IS NOT NULL AND fulfillment_status='handed_over' FOR UPDATE`, [saleId]);
    if (!sale) fail('Выданная продажа с ожидаемой оплатой не найдена', 404);
    if (sale.payment_status === 'paid' && sale.gross_cents === received && sale.payment_channel === payment) {
      await client.query('COMMIT');
      return { alreadyRecorded: true };
    }
    if (sale.payment_status !== 'pending') fail('Статус оплаты уже изменён', 409);
    if (body.version !== sale.correction_version)
      fail('Продажа уже изменилась. Обновите карточку перед подтверждением оплаты', 409);
    if (received !== sale.expected_cents) fail('Полученная сумма должна совпасть с суммой к оплате');
    await client.query(`UPDATE external_sales SET payment_status='paid',payment_channel=$2,
      gross_cents=$3,paid_on=(now() AT TIME ZONE 'Europe/Madrid')::date,
      correction_version=correction_version+1 WHERE id=$1`,
    [saleId,payment,received]);
    await client.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,'external_sale_payment_received',$3,$4)`, [randomUUID(),staffId,saleId,{ received, payment }]);
    await client.query('COMMIT');
    return { alreadyRecorded: false };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

export async function confirmExternalSaleItemCost(db, staffId, saleId, body) {
  const variantId = body?.variantId;
  const cost = body?.purchaseCostCents;
  const documentRef = typeof body?.documentRef === 'string' ? body.documentRef.trim() : '';
  if (!uuid(saleId) || typeof variantId !== 'string' || !variantId.trim() || variantId.length > 200 ||
    !integer(cost, 0, 999000000) || body?.taxesConfirmed !== true || !documentRef || documentRef.length > 300)
    fail('Укажите сумму за всю строку, номер или ссылку на документ и подтвердите налоги');
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { rows: [sale] } = await client.query(`SELECT id,correction_version FROM external_sales
      WHERE id=$1 AND left(reference,6)='admin-' AND fulfillment_status='handed_over'
        AND payment_status IN ('pending','paid') FOR UPDATE`, [saleId]);
    if (!sale) fail('Выданная ручная продажа не найдена', 404);
    const { rows: [line] } = await client.query(`SELECT quantity,purchase_cost_cents,purchase_document_ref,
      coalesce(physical_quantity,quantity) AS cost_quantity,
      purchase_taxes_confirmed FROM external_sale_items WHERE sale_id=$1 AND variant_id=$2 FOR UPDATE`,
    [saleId,variantId]);
    if (!line) fail('Товар в продаже не найден', 404);
    if (!integer(cost, 0, Math.min(1000000 * (line.cost_quantity ?? line.quantity), 999000000))) fail('Проверьте сумму за всю строку');
    if (line.purchase_cost_cents !== null && line.purchase_taxes_confirmed !== false) {
      if (line.purchase_cost_cents === cost && line.purchase_document_ref === documentRef &&
          line.purchase_taxes_confirmed === true) {
        await client.query('COMMIT');
        return { alreadyRecorded: true };
      }
      fail('Себестоимость этой строки уже подтверждена', 409);
    }
    if (body.version !== sale.correction_version)
      fail('Продажа уже изменилась. Обновите карточку перед досверкой', 409);
    await client.query(`UPDATE external_sale_items SET purchase_cost_cents=$3,
      purchase_document_ref=$4,purchase_taxes_confirmed=true WHERE sale_id=$1 AND variant_id=$2`,
    [saleId,variantId,cost,documentRef]);
    await client.query(`UPDATE external_sales SET product_cost_cents=(SELECT
      CASE WHEN count(*)=count(purchase_cost_cents) THEN sum(purchase_cost_cents) END
      FROM external_sale_items WHERE sale_id=$1), correction_version=correction_version+1 WHERE id=$1`, [saleId]);
    await client.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,'external_sale_item_cost_confirmed',$3,$4)`, [randomUUID(),staffId,saleId,{
      variantId, quantity: line.cost_quantity ?? line.quantity, previousCostCents: line.purchase_cost_cents,
      previousTaxesConfirmed: line.purchase_taxes_confirmed, previousDocumentRef: line.purchase_document_ref,
      purchaseCostCents: cost, documentRef
    }]);
    await client.query('COMMIT');
    return { alreadyRecorded: false };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

// Open Albet 949577 box is outside sellable stock. Eight sticks already
// issued through 9 December, including three personal uses outside the ledger.
const stickGift = {code:'churu_stick',name:'Стик Churu',cost1e4:4605,document:'Albet 949577 · 9,21 € / 20'};
async function recordStickGift(c,orderId,qty) {
  await c.query("SELECT pg_advisory_xact_lock(949577,20)");
  const {rows:[balance]} = await c.query(`SELECT coalesce(sum(quantity),0)::int AS used
    FROM owner_expenses WHERE supplier_sku='949577' AND variant_id IS NULL
    AND expense_date > DATE '2026-12-09'
    AND NOT EXISTS (SELECT 1 FROM order_gift_items g WHERE g.expense_reference=owner_expenses.reference AND g.returned_at IS NOT NULL)`);
  if (qty > 12 - balance.used) fail('В открытом коробе Churu недостаточно стиков',409);
  const cost = Math.round(qty * stickGift.cost1e4 / 100);
  const ref = 'order-stick-' + orderId;
  const gift = await c.query(`INSERT INTO order_gift_items
    (id,order_id,gift_code,description,cost_cents,expense_reference)
    VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (order_id,gift_code) DO NOTHING`,
    [randomUUID(),orderId,stickGift.code,stickGift.name,cost,ref]);
  if (!gift.rowCount) fail('Стики для этого заказа уже учтены',409);
  await c.query(`INSERT INTO owner_expenses
    (id,reference,expense_date,item_name,supplier_sku,quantity,total_cost_cents,category,recipient,note)
    SELECT $1,$2,(now() AT TIME ZONE 'Europe/Madrid')::date,$3,'949577',$4,$5,
      'welcome_gift',number,$6 FROM orders WHERE id=$7`,
    [randomUUID(),ref,stickGift.name,qty,cost,stickGift.document,orderId]);
}

export async function returnStickGift(db,staffId,orderId,quantity) {
  if (!integer(quantity,1,20)) fail('Проверьте количество стиков');
  const c=await db.connect();
  try {
    await c.query('BEGIN');
    await c.query('SELECT id FROM orders WHERE id=$1 FOR UPDATE',[orderId]);
    await c.query('SELECT pg_advisory_xact_lock(949577,20)');
    const {rows:[gift]}=await c.query(`UPDATE order_gift_items g SET returned_at=now()
      FROM owner_expenses e,orders o
      WHERE g.order_id=$1 AND o.id=g.order_id AND o.payment_status='paid'
        AND NOT o.is_test AND o.status!='cancelled' AND g.gift_code='churu_stick'
        AND g.returned_at IS NULL AND g.expense_reference=$2 AND e.reference=g.expense_reference
        AND e.quantity=$3 AND e.supplier_sku='949577' AND e.category='welcome_gift'
        AND e.variant_id IS NULL AND e.stock_movement_id IS NULL AND e.total_cost_cents=g.cost_cents
      RETURNING g.id,g.cost_cents,e.quantity,g.expense_reference`,
      [orderId,'order-stick-'+orderId,quantity]);
    if (!gift) fail('Сверьте подарок и количество. Возможно, стики уже возвращены',409);
    await c.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,'order_sticks_returned',$3,$4)`,[randomUUID(),staffId,orderId,gift]);
    await c.query('COMMIT');
    return {ok:true};
  } catch(e) { await c.query('ROLLBACK');throw e; } finally { c.release(); }
}

export async function recordOrderPackaging(db, staffId, orderId, materials) {
  if (!materials || typeof materials !== 'object' || Array.isArray(materials) ||
      !Object.keys(materials).length) fail('Укажите упаковку');
  const rows = Object.entries(materials).map(([code, qty]) => {
    const m = code === stickGift.code ? stickGift : packagingMaterials.find(item => item.code === code);
    if (!m || !integer(qty,1,code === stickGift.code ? 20 : 999)) fail('Проверьте материал и количество');
    return {...m,qty};
  });
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    const order = await c.query(`SELECT id FROM orders WHERE id=$1 AND NOT is_test
      AND payment_status='paid' AND status!='cancelled' FOR UPDATE`,[orderId]);
    if (!order.rows.length) fail('Оплаченный заказ не найден',404);
    for (const m of rows) {
      if (m.code === stickGift.code) { await recordStickGift(c,orderId,m.qty); continue; }
      const result = await c.query(`INSERT INTO sale_packaging_items
        (id,order_id,material_code,material_name,quantity,unit_cost_1e4,source_document)
        VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (order_id,material_code) DO NOTHING`,
        [randomUUID(),orderId,m.code,m.name,m.qty,m.cost1e4,m.document || 'Справочник упаковки']);
      if (!result.rowCount) fail('Материал уже учтён. Обновите заказ',409);
    }
    await c.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES ($1,$2,'order_packaging_recorded',$3,$4)`,[randomUUID(),staffId,orderId,{materials:rows}]);
    await c.query('COMMIT');
    return {ok:true};
  } catch(e) { await c.query('ROLLBACK'); throw e; }
  finally { c.release(); }
}
