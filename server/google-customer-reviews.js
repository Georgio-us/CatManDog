import { businessWindow } from './delivery-window.js';
import { isStaging } from './environment.js';
import { merchantGtin } from './merchant-gtin.js';
import { products } from '../data.js';

const madridDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' });
const catalogProducts = new Map(products.map(product => [product.id, product]));

function orderItemGtin(item) {
  const product = catalogProducts.get(item.product_id);
  const variant = product?.variants?.find(candidate => candidate.id === item.variant_id);
  const catalogEan = variant?.ean || (product?.id === item.variant_id ? product.ean : '');
  return merchantGtin(item.variant_id, item.ean || catalogEan);
}

function advance(date, days, businessDays) {
  const day = new Date(date + 'T12:00:00Z');
  while (days > 0) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (!businessDays || ![0, 6].includes(day.getUTCDay())) days -= 1;
  }
  return day.toISOString().slice(0, 10);
}

export function estimatedReviewDelivery(order, items) {
  const date = madridDate.format(order.paid_at);
  const delivery = order.delivery_preference || {};
  const postcode = order.delivery_address?.postcode || '';
  if (delivery.mode === 'pickup') return advance(date, 2, false);
  if (/^\d{4}-\d{2}-\d{2}$/.test(delivery.date || '') && delivery.date >= date) return delivery.date;
  if (delivery.specialOrder) return null;
  if (['national','local'].includes(delivery.mode) && delivery.estimateBusinessDays)
    return delivery.businessWindow?.to ?? businessWindow(order.paid_at, delivery.estimateBusinessDays).to;
  const supplierDays = delivery.estimateBusinessDays?.[1];
  if (Number.isInteger(supplierDays) && supplierDays > 0) return advance(date, supplierDays, true);
  if (delivery.mode === 'preorder' || items.some(item =>
    item.source_mode !== 'on_hand' && !item.product_id.startsWith('cmd-gift-box-'))) return null;
  if (delivery.mode === 'national') {
    const days = /^(35|38|51|52)/.test(postcode) ? 10 : postcode.startsWith('07') ? 5 : 4;
    return advance(date, days, true);
  }
  return advance(date, delivery.mode === 'soon' ? 1 : 2, false);
}

export async function checkoutReviewOffer(db, sessionId) {
  if (isStaging() || typeof sessionId !== 'string' || !/^cs_live_[A-Za-z0-9]+$/.test(sessionId)) return null;
  const { rows: [order] } = await db.query(`SELECT o.id,o.number,o.email,o.delivery_address,o.delivery_preference,e.paid_at
    FROM orders o JOIN LATERAL (
      SELECT min(created_at) AS paid_at FROM order_events
      WHERE order_id=o.id AND type='payment_paid' AND actor='stripe'
    ) e ON e.paid_at > now() - interval '24 hours'
    WHERE o.stripe_checkout_session_id=$1 AND o.payment_status='paid'
      AND o.status!='cancelled' AND NOT o.is_test`, [sessionId]);
  if (!order) return null;
  const { rows: items } = await db.query(`SELECT i.product_id,i.variant_id,i.source_mode,
    v.source->>'ean' AS ean
    FROM order_items i LEFT JOIN catalog_variants v ON v.id=i.variant_id
    WHERE i.order_id=$1`, [order.id]);
  const estimate = estimatedReviewDelivery(order, items);
  if (!estimate) return null;
  const gtins = [...new Set(items.map(orderItemGtin).filter(Boolean))];
  return {
    merchant_id: 5914107912,
    order_id: order.number,
    email: order.email,
    delivery_country: 'ES',
    estimated_delivery_date: estimate,
    ...(gtins.length ? { products: gtins.map(gtin => ({ gtin })) } : {})
  };
}
