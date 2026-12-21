import { randomUUID } from 'node:crypto';

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

export function checkedReview(order, body, items, legacyDelivery) {
  const prior = order.cost_review;
  if ((prior?.version ?? 0) !== body.version) fail('Обновите заказ перед сверкой',409);
  const { fee, delivery, purchase, variant, estimated } = body;
  const source = typeof body.source === 'string' ? body.source.trim() : '';
  const valid = n => Number.isSafeInteger(n) && n >= 0 && n <= 1000000;
  if (!valid(fee) || fee > order.total_cents || typeof estimated !== 'boolean' ||
      (delivery !== null && !valid(delivery)) || (purchase !== null && (!valid(purchase) || !purchase)) ||
      source.length < 3 || source.length > 200) fail('Проверьте суммы и основание');
  if (order.stripe_fee_cents != null && order.stripe_fee_cents !== fee)
    fail('Уже записана другая комиссия Stripe',409);
  if (delivery !== null && legacyDelivery) fail('Доставка уже внесена через сводку',409);
  if (purchase !== null && (items.length !== 1 || items[0].quantity !== 1 || items[0].sku !== variant))
    fail('Проверьте состав заказа',409);
  if ((prior?.delivery != null && delivery === null) || (prior?.purchase != null && purchase === null))
    fail('Нельзя удалить ранее учтённые суммы');
  return { version:body.version + 1, source, estimated, delivery, purchase,
    variant: purchase !== null ? items[0].sku : null };
}

export async function reviewCosts(db, staff, id, body) {
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    const {rows:[order]} = await c.query(`SELECT total_cents,stripe_fee_cents,cost_review FROM orders
      WHERE id=$1 AND NOT is_test AND payment_status='paid' AND status!='cancelled' FOR UPDATE`,[id]);
    if (!order) fail('Нет оплаченного заказа',404);
    const {rows:items} = await c.query(`SELECT coalesce(fulfilled_variant_id,variant_id) AS sku,quantity
      FROM order_items WHERE order_id=$1`,[id]);
    const expenses = await c.query("SELECT id FROM sale_cash_expenses WHERE order_id=$1 AND kind='delivery'",[id]);
    const review = checkedReview(order,body,items,expenses.rows.length);
    await c.query(`UPDATE orders SET cost_review=$2,stripe_fee_cents=$3,
      stripe_fee_checked_at=coalesce(stripe_fee_checked_at,now()) WHERE id=$1`,[id,review,body.fee]);
    await c.query(`INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
      VALUES ($1,$2,'order_cost_review',$3,$4)`,[randomUUID(),staff,id,
      {before:order.cost_review,after:review,fee:body.fee}]);
    await c.query('COMMIT');
    return {ok:true};
  } catch(e) { await c.query('ROLLBACK'); throw e; }
  finally { c.release(); }
}
