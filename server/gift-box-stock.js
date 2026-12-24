import {dogSets} from '../dog-gifts.js';
export const giftBoxIds = ['cmd-gift-box-mix', 'cmd-gift-box-churu-12', ...Object.keys(dogSets)];

// One physical pool serves all configurable SKUs. A pending Stripe session
// holds a house only until its payment deadline; a paid set consumes it.
export async function giftBoxRemaining(db) {
  const { rows } = await db.query(`SELECT greatest(0, s.capacity - coalesce((
    SELECT sum(i.quantity)::integer FROM order_items i JOIN orders o ON o.id=i.order_id
    WHERE i.product_id=ANY($1::text[]) AND o.is_test=false
      AND (o.payment_status IN ('paid','refunded') OR
        (o.payment_status='pending' AND o.payment_expires_at>now()))
  ),0))::integer AS remaining FROM gift_box_stock s WHERE s.id='house-12x12x11'`, [giftBoxIds]);
  return Number(rows[0]?.remaining || 0);
}

export function giftBoxQuantity(items) {
  return items.reduce((total, item) => total +
    (giftBoxIds.includes(item.productId) ? Number(item.qty || 0) : 0), 0);
}
