// Merchandise at landed cost. Reservations still belong to inventory.
// Verified quantities describe a snapshot, not necessarily lifetime purchases.
const fields = ['bought','sold','written','pending','left'];
function aggregate(items) {
  return Object.fromEntries(fields.map(key => [key, items.reduce((sum,item) => sum + item[key],0)]));
}

export function inventoryCapital(rows) {
  const suppliers = new Map(), gaps = [], differences = [];
  for (const row of rows) {
    const { id, name, supplier, stock, quantity, cost, sold, pending, written, prior = [] } = row;
    const label = { id, name };
    const gap = reason => gaps.push({ ...label, reason });
    if (!quantity || !Number.isInteger(cost) || cost <= 0) {
      gap('Нет подтверждённой стоимости партии');
      continue;
    }
    if (stock == null || Math.min(stock, sold, pending, written) < 0 ||
        row.unverified || stock + sold + pending + written !== quantity) {
      gap('Сверить приход и выбытия с количеством в закупке');
      continue;
    }
    // Keep booked writeoffs at line precision. The last category takes any
    // rounding remainder so a fully issued batch never leaves phantom stock.
    const share = count => Math.round(cost * count / quantity);
    const writtenCost = written === quantity ? cost :
      row.written_cost ?? (share(quantity - stock) - share(sold + pending));
    const remaining = cost - writtenCost;
    if (remaining < 0 || writtenCost < 0) {
      gap('Списания превышают стоимость партии');
      continue;
    }
    const issued = stock ? Math.min(remaining, share(sold + pending)) : remaining;
    const soldCost = pending ? Math.min(issued, share(sold)) : issued;
    const item = { ...label, uses:row.uses || [], stock, bought:cost, sold:soldCost,
      pending:issued - soldCost, written:writtenCost, left:remaining - issued };
    for (const issue of prior) {
      item.bought += issue.cost;
      item[issue.kind] += issue.cost;
    }
    // Transferred value now belongs to the individual retail SKU.
    if (row.transferred) {
      item.bought -= row.transferred;
      item.written -= row.transferred;
    }
    if (row.recorded != null && Math.abs(row.recorded - item.sold) > 1)
      differences.push({ ...label, recorded:row.recorded, cost:item.sold });
    const key = supplier || 'Без поставщика';
    if (!suppliers.has(key)) suppliers.set(key, []);
    suppliers.get(key).push(item);
  }
  const groups = [...suppliers].map(([name,items]) => ({
    name, ...aggregate(items), items:items.sort((a,b) => b.left-a.left || a.name.localeCompare(b.name))
  })).sort((a,b) => b.left-a.left || b.bought-a.bought);
  return { ...aggregate(groups), groups, gaps, differences };
}

// A gift can be issued before the sale is linked. Resolve its purpose on read.
export const issuePurpose = `CASE WHEN m.reason IN ('personal_expense','marketing_expense') THEN
  CASE WHEN m.order_id IS NOT NULL
    OR EXISTS (SELECT 1 FROM external_sales gift WHERE gift.gift_writeoff_id=m.id)
    OR EXISTS (SELECT 1 FROM owner_expenses e WHERE e.stock_movement_id=m.id
      AND (e.category='welcome_gift' OR e.related_sale_reference IS NOT NULL)) THEN 'gift'
    WHEN m.reason='personal_expense' THEN 'personal' ELSE 'marketing' END END`;

export const capitalQuery = `
WITH issues AS (
  SELECT m.variant_id, CASE WHEN i.sale_id IS NOT NULL THEN -coalesce(i.physical_quantity,i.quantity) ELSE m.delta_on_hand END AS delta, m.capital_cost_cents AS basis,m.writeoff_total_cents AS issue_cost,coalesce(mm.reserve_cents,0) AS held,
    CASE WHEN mm.reserve_cents>0 AND EXISTS (SELECT 1 FROM inventory_movements incoming
      WHERE incoming.idempotency_key='retail-split:'||m.id::text AND incoming.reason='repack_in')
      THEN mm.reserve_cents ELSE 0 END AS transferred,
    ${issuePurpose} AS purpose,
    CASE WHEN m.reason IN ('personal_expense','marketing_expense') THEN 'written'
      WHEN m.reason IN ('manual_sale','manual_sale_correction','order_fulfilled') THEN
        CASE WHEN coalesce(s.payment_status,o.payment_status,'paid')='paid' THEN 'sold' ELSE 'pending' END
      ELSE 'other' END AS kind,
    m.reason='receipt' AND (c.updated_at IS NULL OR m.created_at>c.updated_at) AS newer,
    m.reason='order_fulfilled' AND (o.is_test OR o.status='cancelled') AS invalid,
    i.purchase_cost_cents AS recorded, sp.name AS supplier
  FROM inventory_movements m
  LEFT JOIN marketing_movements mm ON mm.movement_id=m.id
  LEFT JOIN verified_purchase_costs c ON c.variant_id=m.variant_id
  LEFT JOIN external_sale_items i ON i.stock_movement_id=m.id
  LEFT JOIN external_sales s ON s.id=i.sale_id
  LEFT JOIN orders o ON o.id=m.order_id
  LEFT JOIN suppliers sp ON sp.id=m.supplier_id
  WHERE m.delta_on_hand <> 0 AND (m.reason<>'manual_sale_correction' OR i.sale_id IS NOT NULL)
), totals AS (
  SELECT variant_id, max(supplier) AS supplier,sum(transferred)::int AS transferred,
    json_agg(json_build_object('purpose',purpose,'quantity',-delta,'cost',coalesce(issue_cost,basis)))
      FILTER(WHERE kind='written') AS uses,
    bool_or(newer OR invalid) AS unverified,
    coalesce(-sum(delta) FILTER(WHERE kind='sold' AND basis IS NULL),0)::int AS sold,
    coalesce(-sum(delta) FILTER(WHERE kind='pending' AND basis IS NULL),0)::int AS pending,
    coalesce(-sum(delta) FILTER(WHERE kind='written' AND basis IS NULL),0)::int AS written,
    CASE WHEN count(*) FILTER(WHERE kind='written' AND basis IS NULL AND issue_cost IS NULL)=0
      THEN sum(issue_cost+held) FILTER(WHERE kind='written' AND basis IS NULL)::int END AS written_cost,
    coalesce(json_agg(json_build_object('kind',kind,'cost',basis))
      FILTER(WHERE basis IS NOT NULL AND kind<>'other'),'[]') AS prior,
    CASE WHEN count(*) FILTER(WHERE kind='sold' AND recorded IS NULL)=0
      THEN sum(recorded) FILTER(WHERE kind='sold')::int END AS recorded
  FROM issues GROUP BY variant_id
)
SELECT v.id,concat_ws(' · ',p.name,nullif(v.label,'')) AS name,
  coalesce(c.supplier_label,t.supplier,p.brand) AS supplier,
  v.stock_quantity AS stock,c.quantity,c.total_cost_cents AS cost,
  coalesce(t.sold,0) AS sold,coalesce(t.written,0) AS written,coalesce(t.pending,0) AS pending,
  coalesce(t.prior,'[]') AS prior,t.unverified,t.recorded,t.written_cost,t.uses,t.transferred
FROM catalog_variants v JOIN catalog_products p ON p.id=v.product_id
LEFT JOIN verified_purchase_costs c ON c.variant_id=v.id
LEFT JOIN totals t ON t.variant_id=v.id
WHERE c.variant_id IS NOT NULL OR v.stock_quantity>0 OR t.sold>0 OR t.written>0 OR t.pending>0 OR t.uses IS NOT NULL`;

// A replacement verification covers only stock still present. Freeze earlier
// issues at the previous valuation before replacing it, never at the new price.
export async function preserveCapitalIssues(client, ids) {
  await client.query(`WITH preceding AS (
    SELECT m.id, -m.delta_on_hand AS units,c.quantity,c.total_cost_cents::numeric AS cost,
      -sum(m.delta_on_hand) OVER (PARTITION BY m.variant_id ORDER BY m.created_at,m.id) AS issued
    FROM inventory_movements m JOIN verified_purchase_costs c ON c.variant_id=m.variant_id
    WHERE m.variant_id=ANY($1::text[]) AND m.capital_cost_cents IS NULL
      AND c.total_cost_cents>0 AND m.delta_on_hand<0 AND m.reason IN
      ('manual_sale','order_fulfilled','marketing_expense','personal_expense')
      AND NOT EXISTS (SELECT 1 FROM inventory_movements fix WHERE fix.variant_id=m.variant_id
        AND fix.reason='manual_sale_correction' AND fix.created_at>=c.updated_at)
  )
  UPDATE inventory_movements m SET capital_cost_cents=
    coalesce(m.writeoff_total_cents+coalesce((SELECT reserve_cents FROM marketing_movements WHERE movement_id=m.id),0),round(p.cost*p.issued/p.quantity)-round(p.cost*(p.issued-p.units)/p.quantity))
    FROM preceding p WHERE m.id=p.id AND p.issued<=p.quantity`, [ids]);
}
