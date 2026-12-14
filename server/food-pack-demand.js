// Count paid orders, not units. Only the winning option is sent to the browser.
const demandByDb = new WeakMap();
const windowSql = `WITH purchases AS (
  SELECT i.variant_id, count(DISTINCT o.id) AS orders
  FROM order_items i JOIN orders o ON o.id = i.order_id
  WHERE NOT o.is_test AND o.payment_status = 'paid' AND o.status <> 'cancelled'
    AND i.unit_price_cents > 0 AND o.created_at >= now() - interval '90 days'
  GROUP BY i.variant_id
  UNION ALL
  SELECT i.variant_id, count(DISTINCT s.id) AS orders
  FROM external_sale_items i JOIN external_sales s ON s.id = i.sale_id
  WHERE s.payment_status = 'paid' AND i.unit_price_cents > 0
    AND coalesce(s.paid_on, s.sale_date) >= (now() AT TIME ZONE 'Europe/Madrid')::date - 89
  GROUP BY i.variant_id
)
SELECT variant_id, sum(orders)::int AS pack_orders FROM purchases
GROUP BY variant_id HAVING sum(orders) >= 3`;

function demand(db) {
  const cached = demandByDb.get(db);
  if (cached && cached.until > Date.now()) return cached.promise;
  const entry = { until: Date.now() + 3600000 };
  entry.promise = Promise.resolve().then(() => db.query(windowSql))
    .then(({ rows }) => new Map(rows.map(row => [row.variant_id, Number(row.pack_orders)])))
    .catch(() => {
      // A reporting failure must not block opening a product or fetching the catalog.
      entry.until = Date.now() + 60000;
      console.warn('Food pack demand unavailable, using configured defaults');
      return new Map();
    });
  demandByDb.set(db, entry);
  return entry.promise;
}

export async function withFoodPackChoice(rows, db) {
  const groups = new Map();
  for (const row of rows) {
    if (row.category !== 'Корм' || row.sale_status === 'unavailable' || !row.delivery_available || !row.orderable ||
        !row.price_accepted || !(row.sale_price_cents > 0)) continue;
    if (!groups.has(row.product_id)) groups.set(row.product_id, []);
    groups.get(row.product_id).push(row);
  }
  if (!groups.size) return rows;
  const choices = new Set();
  let counts;
  for (const [id, packs] of groups) {
    if (packs.length === 1) {
      choices.add(packs[0].variant_id);
      continue;
    }
    if (id === 'rc-sterilised' && packs.some(p => p.variant_id === 'rc-sterilised-2000g')) {
      choices.add('rc-sterilised-2000g');
      continue;
    }
    counts ??= await demand(db);
    const score = pack => counts.get(pack.variant_id) || 0;
    packs.sort((a, b) => score(b) - score(a));
    if (score(packs[0]) >= 3 && score(packs[0]) > score(packs[1])) choices.add(packs[0].variant_id);
  }
  return rows.map(row => choices.has(row.variant_id) ? { ...row, detailPreferred: true } : row);
}
