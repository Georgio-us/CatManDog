import { randomUUID } from 'node:crypto';
import { packagingMaterials } from './manual-operations.js';

const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const money = value => Number.isInteger(value) && value >= 0 && value <= 100000000;

export async function recordUrgentExternalSale(db, staffId, requestId, body) {
  if (!money(body?.receivedCents) || body.receivedCents === 0 ||
      !money(body?.productCostCents) ||
      !['mono_ua','bank_transfer','cash','other'].includes(body?.paymentChannel) ||
      typeof body?.description !== 'string' || !body.description.trim() ||
      body.description.length > 300 ||
      typeof body?.handedOver !== 'boolean') fail('Проверьте оплату, закупку и состав продажи');
  const packaging = body.packaging || {};
  if (typeof packaging !== 'object' || Array.isArray(packaging) ||
      Object.entries(packaging).some(([code, qty]) =>
        !packagingMaterials.some(material => material.code === code) ||
        !Number.isInteger(qty) || qty < 0 || qty > 20)) fail('Проверьте упаковку');
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const request = (await client.query(`SELECT id,kind,status,order_id,external_sale_id,
      contact_name,payload FROM service_requests WHERE id=$1 FOR UPDATE`, [requestId])).rows[0];
    if (!request || request.kind !== 'urgent') fail('Срочная заявка не найдена', 404);
    if (request.external_sale_id) {
      const prior = (await client.query('SELECT reference FROM external_sales WHERE id=$1',
        [request.external_sale_id])).rows[0];
      await client.query('COMMIT');
      return { alreadyRecorded: true, reference: prior?.reference };
    }
    if (request.order_id) fail('Для этой заявки уже создан заказ Stripe', 409);
    if (request.status === 'resolved') fail('Заявка уже закрыта', 409);
    const saleId = randomUUID();
    const reference = `urgent-${request.id}`;
    const description = body.description.trim();
    const offered = Number(request.payload?.productsCents) || 0;
    await client.query(`INSERT INTO external_sales
      (id,reference,sale_date,customer_note,payment_channel,payment_status,paid_on,
       gross_cents,product_cost_cents,gift_cost_cents,documentation_status,note,
       fulfillment_status,item_snapshot,discount_cents)
      VALUES($1,$2,(now() AT TIME ZONE 'Europe/Madrid')::date,$3,$4,'paid',
        (now() AT TIME ZONE 'Europe/Madrid')::date,$5,$6,0,'pending',$7,$8,$9,$10)`,
    [saleId, reference, request.contact_name || 'Покупатель', body.paymentChannel,
      body.receivedCents, body.productCostCents,
      `Срочная заявка ${request.id}; согласованная замена: ${description}; ` +
        `витринный ориентир ${offered} центов; без списания каталожного SKU`,
      body.handedOver ? 'handed_over' : 'paid_pending_delivery',
      JSON.stringify([{ name: description, quantity: 1,
        unitPriceCents: body.receivedCents, purchaseCostCents: body.productCostCents }]),
      Math.max(0, offered - body.receivedCents)]);
    for (const material of packagingMaterials) {
      const quantity = packaging[material.code] || 0;
      if (!quantity) continue;
      await client.query(`INSERT INTO sale_packaging_items
        (id,external_sale_id,material_code,material_name,quantity,unit_cost_1e4,source_document)
        VALUES($1,$2,$3,$4,$5,$6,$7)`, [randomUUID(), saleId, material.code,
        material.name, quantity, material.cost1e4, 'Подтверждённая стоимость упаковки']);
    }
    await client.query(`UPDATE service_requests SET external_sale_id=$2,status='resolved'
      WHERE id=$1`, [request.id, saleId]);
    await client.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES($1,$2,'urgent_external_sale_recorded',$3,$4)`, [randomUUID(), staffId, saleId,
      { requestId: request.id, reference, receivedCents: body.receivedCents,
        productCostCents: body.productCostCents, handedOver: body.handedOver }]);
    await client.query('COMMIT');
    return { alreadyRecorded: false, reference, saleId };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
