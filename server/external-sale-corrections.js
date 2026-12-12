import { createHash, randomUUID } from 'node:crypto';
import { paymentChannels, readUnlinkedGiftWriteoff } from './manual-operations.js';

const uuid = value => typeof value === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value);
const inRange = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };

function correctionInput(saleId, body) {
  const { idempotencyKey, version, paymentStatus, amountCents, giftWriteoffId = null } = body || {};
  const reason = typeof body?.reason === 'string' ? body.reason.trim() : '';
  const paymentChannel = body?.paymentChannel || (paymentStatus === 'pending' ? 'not_recorded' : '');
  const items = body?.items;
  if (!uuid(saleId) || !uuid(idempotencyKey) || !inRange(version, 0, 2147483646) ||
      !['pending','paid'].includes(paymentStatus) || !inRange(amountCents, 1, 100000000) ||
      !(paymentChannels.includes(paymentChannel) || paymentStatus === 'pending' && paymentChannel === 'not_recorded') ||
      (giftWriteoffId !== null && !uuid(giftWriteoffId)) || reason.length < 3 || reason.length > 300 ||
      !Array.isArray(items) || items.length < 1 || items.length > 40)
    fail('Проверьте сумму, статус оплаты, состав и причину исправления');
  const normalized = items.map(item => {
    if (!item || typeof item.variantId !== 'string' || !item.variantId.trim() || item.variantId.length > 200 ||
        !inRange(item.quantity, 0, 999) || !inRange(item.unitPriceCents, 0, 1000000) ||
        !inRange(item.returnedQuantity, 0, 999) || !inRange(item.handedOverQuantity, 0, 999))
      fail('Проверьте количество, цену и подтверждённые движения товаров');
    const { variantId, quantity, unitPriceCents, returnedQuantity, handedOverQuantity } = item;
    return { variantId, quantity, unitPriceCents, returnedQuantity, handedOverQuantity };
  }).sort((a,b) => a.variantId.localeCompare(b.variantId));
  if (new Set(normalized.map(item => item.variantId)).size !== normalized.length ||
      !normalized.some(item => item.quantity > 0)) fail('Укажите уникальные позиции и оставьте хотя бы один проданный товар');
  const change = { version, reason, paymentStatus, paymentChannel, amountCents, giftWriteoffId, items: normalized };
  const fingerprint = createHash('sha256').update(JSON.stringify(change)).digest('hex');
  return { ...change, idempotencyKey, fingerprint };
}

// Keep the cost of goods still away from stock even when their sale quantity is corrected down.
export function planExternalSaleLine(item, prior, variant) {
  const beforePhysical = prior ? prior.physical_quantity : 0;
  const outbound = Math.max(0, item.quantity - beforePhysical);
  if (item.handedOverQuantity !== outbound)
    fail(`Подтвердите фактическую выдачу ${outbound} шт по SKU ${item.variantId}`);
  if (item.returnedQuantity > Math.max(0, beforePhysical - item.quantity))
    fail(`Нельзя вернуть больше фактически выданного остатка по SKU ${item.variantId}`);
  const retained = beforePhysical - item.returnedQuantity;
  const physical = retained + outbound;
  // A partial return from units with different costs needs the actual cost of the units still out.
  const mixedReturn = retained > 0 && item.returnedQuantity > 0 && prior.purchase_costs_mixed;
  const retainedCost = retained === 0 ? 0 : mixedReturn || prior.purchase_cost_cents === null ? null :
    Math.round(prior.purchase_cost_cents * retained / beforePhysical);
  const newCost = outbound === 0 ? 0 : variant.verified_quantity > 0
    ? Math.round(variant.verified_cost_cents * outbound / variant.verified_quantity) : null;
  const cost = retainedCost === null || newCost === null ? null : retainedCost + newCost;
  const taxes = cost === null ? null : retained > 0 && prior.purchase_taxes_confirmed === false ? false
    : retained > 0 && prior.purchase_taxes_confirmed === null ? null : true;
  const costsMixed = retained > 0 && (prior.purchase_costs_mixed === true || outbound > 0 &&
    (retainedCost === null || newCost === null ||
      retainedCost * outbound !== newCost * retained || prior.purchase_document_ref !== variant.document_ref));
  const documents = [...new Set([retained > 0 && !mixedReturn ? prior.purchase_document_ref : null,
    outbound > 0 && newCost !== null ? variant.document_ref : null].filter(Boolean))];
  return { ...item, physical, cost, taxes, costsMixed, documentRef: documents.join(' + ').slice(0,300) || null,
    delta: item.returnedQuantity - outbound };
}

export async function correctExternalSale(db, staffId, saleId, body) {
  const change = correctionInput(saleId, body);
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { rows: [sale] } = await client.query(`SELECT id,reference,payment_status,payment_channel,
      paid_on,gross_cents,expected_cents,product_cost_cents,discount_cents,extra_received_cents,
      gift_cost_cents,gift_description,gift_writeoff_id,correction_version
      FROM external_sales WHERE id=$1 AND left(reference,6)='admin-' AND fulfillment_status='handed_over'
      AND payment_status IN ('pending','paid') FOR UPDATE`, [saleId]);
    if (!sale) fail('Ручная продажа не найдена', 404);
    const { rows: [priorRequest] } = await client.query(`SELECT details->>'fingerprint' AS fingerprint
      FROM admin_audit_events WHERE target_id=$1 AND action='external_sale_corrected'
      AND details->>'idempotencyKey'=$2`, [saleId,change.idempotencyKey]);
    if (priorRequest) {
      if (priorRequest.fingerprint !== change.fingerprint) fail('Этот ключ уже использован для другого исправления', 409);
      await client.query('COMMIT');
      return { alreadyRecorded: true };
    }
    if (sale.correction_version !== change.version) fail('Продажа уже изменилась. Обновите карточку перед исправлением', 409);
    const { rows: beforeItems } = await client.query(`SELECT variant_id,coalesce(corrected_quantity,quantity) AS quantity,
      coalesce(physical_quantity,quantity) AS physical_quantity,unit_price_cents,purchase_cost_cents,
      purchase_taxes_confirmed,purchase_document_ref,purchase_costs_mixed FROM external_sale_items
      WHERE sale_id=$1 ORDER BY variant_id FOR UPDATE`, [saleId]);
    const priorById = new Map(beforeItems.map(item => [item.variant_id,item]));
    const linesById = new Map(change.items.map(item => [item.variantId,item]));
    if (!beforeItems.length || beforeItems.some(item => !linesById.has(item.variant_id)))
      fail('Передайте все позиции продажи; у исключённой позиции укажите количество 0');
    if (change.items.some(item => !priorById.has(item.variantId) && item.quantity === 0))
      fail('У новой позиции должно быть ненулевое количество');
    const { rows: variants } = await client.query(`SELECT v.id,v.active,p.active AS product_active,
      c.quantity AS verified_quantity,c.total_cost_cents AS verified_cost_cents,c.document_ref
      FROM catalog_variants v JOIN catalog_products p ON p.id=v.product_id
      LEFT JOIN verified_purchase_costs c ON c.variant_id=v.id
      WHERE v.id=ANY($1::text[]) ORDER BY v.id FOR UPDATE OF v`, [[...linesById.keys()]]);
    const variantById = new Map(variants.map(variant => [variant.id,variant]));
    const lines = change.items.map(item => {
      const variant = variantById.get(item.variantId);
      if (!variant) fail(`SKU не найден: ${item.variantId}`, 404);
      const line = planExternalSaleLine(item,priorById.get(item.variantId),variant);
      if (line.delta < 0 && !(variant.active && variant.product_active)) fail(`SKU сейчас не активен: ${item.variantId}`, 409);
      return line;
    });
    const merchandise = lines.reduce((sum,line) => sum + line.quantity * line.unitPriceCents,0);
    if (merchandise > 2147483647 || change.amountCents > merchandise + 1000000)
      fail('Проверьте итог по товарам и сумму оплаты');
    const productCost = lines.some(line => line.cost === null) ? null : lines.reduce((sum,line) => sum + line.cost,0);
    if (productCost > 2147483647) fail('Проверьте итоговую себестоимость');
    const giftId = change.giftWriteoffId || sale.gift_writeoff_id;
    let gift = { giftCost: sale.gift_cost_cents, giftDescription: sale.gift_description };
    if (giftId && giftId !== sale.gift_writeoff_id) {
      if (sale.gift_writeoff_id || sale.gift_description || sale.gift_cost_cents)
        fail('У продажи уже учтён подарок', 409);
      gift = await readUnlinkedGiftWriteoff(client,giftId);
    }
    const movements = [];
    for (const line of lines) {
      let movementId;
      if (line.delta) {
        movementId = randomUUID();
        const { rows: [stock] } = await client.query(`UPDATE catalog_variants SET
          stock_quantity=coalesce(stock_quantity,0)+$2,
          availability=CASE WHEN coalesce(stock_quantity,0)+$2=0 AND availability='on_hand' THEN 'source_on_demand'
            WHEN $2>0 AND availability='source_on_demand' THEN 'on_hand' ELSE availability END,updated_at=now()
          WHERE id=$1 AND ($2>0 OR stock_quantity+$2>=reserved_quantity)
          RETURNING stock_quantity,reserved_quantity`, [line.variantId,line.delta]);
        if (!stock) fail(`Недостаточно свободного остатка: ${line.variantId}`, 409);
        await client.query(`INSERT INTO inventory_movements
          (id,variant_id,staff_id,reason,delta_on_hand,on_hand_after,reserved_after,note)
          VALUES($1,$2,$3,'manual_sale_correction',$4,$5,$6,$7)`,
        [movementId,line.variantId,staffId,line.delta,stock.stock_quantity,stock.reserved_quantity,
          `Исправление продажи ${sale.reference}: ${change.reason}`]);
        movements.push({ id: movementId, variantId: line.variantId, delta: line.delta });
      }
      if (priorById.has(line.variantId)) await client.query(`UPDATE external_sale_items SET
        corrected_quantity=$3,physical_quantity=$4,unit_price_cents=$5,purchase_cost_cents=$6,
        purchase_document_ref=$7,purchase_taxes_confirmed=$8,purchase_costs_mixed=$9 WHERE sale_id=$1 AND variant_id=$2`,
      [saleId,line.variantId,line.quantity,line.physical,line.unitPriceCents,line.cost,line.documentRef,line.taxes,line.costsMixed]);
      else await client.query(`INSERT INTO external_sale_items
        (sale_id,variant_id,quantity,unit_price_cents,purchase_cost_cents,stock_movement_id,
         purchase_document_ref,purchase_taxes_confirmed) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
      [saleId,line.variantId,line.quantity,line.unitPriceCents,line.cost,movementId,line.documentRef,line.taxes]);
    }
    const newPaid = change.paymentStatus === 'paid';
    const { rows: [after] } = await client.query(`UPDATE external_sales SET payment_status=$2,payment_channel=$3,
      gross_cents=$4,expected_cents=$5,paid_on=CASE WHEN $2='paid' THEN
        coalesce(paid_on,(now() AT TIME ZONE 'Europe/Madrid')::date) ELSE NULL END,
      discount_cents=$6,extra_received_cents=$7,product_cost_cents=$8,gift_writeoff_id=$9,
      gift_cost_cents=$10,gift_description=$11,correction_version=correction_version+1 WHERE id=$1
      RETURNING payment_status,payment_channel,paid_on,gross_cents,expected_cents,product_cost_cents,
        discount_cents,extra_received_cents,gift_cost_cents,gift_description,gift_writeoff_id,correction_version`,
    [saleId,change.paymentStatus,change.paymentChannel,newPaid ? change.amountCents : 0,
      newPaid ? sale.expected_cents : change.amountCents,Math.max(0,merchandise-change.amountCents),
      Math.max(0,change.amountCents-merchandise),productCost,giftId,gift.giftCost,gift.giftDescription]);
    await client.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,'external_sale_corrected',$3,$4)`, [randomUUID(),staffId,saleId,{
      actorId: staffId, reason: change.reason, idempotencyKey: change.idempotencyKey, fingerprint: change.fingerprint,
      before: { ...sale, items: beforeItems }, after: { ...after, items: lines.map(line => ({
        variant_id: line.variantId, quantity: line.quantity, physical_quantity: line.physical,
        unit_price_cents: line.unitPriceCents, purchase_cost_cents: line.cost,
        purchase_document_ref: line.documentRef, purchase_taxes_confirmed: line.taxes, purchase_costs_mixed: line.costsMixed
      })) }, movements
    }]);
    await client.query('COMMIT');
    return { alreadyRecorded: false, version: after.correction_version };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
