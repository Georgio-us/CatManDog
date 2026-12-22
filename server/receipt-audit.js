// Follow movement IDs, never infer a past invoice from today's SKU cost.
export const receiptsQuery = `
SELECT m.id,m.variant_id,m.delta_on_hand AS units,m.created_at,
  d.filename,d.sha256,r.id AS delivery_id,r.document_number,
  CASE WHEN count(*) OVER (PARTITION BY m.variant_id)=1
    AND c.quantity=m.delta_on_hand AND c.updated_at>=m.created_at THEN c.document_ref END AS reference
FROM inventory_movements m
LEFT JOIN inventory_receipt_evidence d ON d.movement_id=m.id
LEFT JOIN supplier_delivery_imports r ON left(m.idempotency_key,58) =
  'supplier_receipt_' || left(r.document_sha256,40) || '_'
LEFT JOIN verified_purchase_costs c ON c.variant_id=m.variant_id
WHERE (m.delta_on_hand>0 AND m.reason IN ('receipt','adjustment'))
   OR (m.reason='adjustment' AND m.delta_on_hand<0 AND d.movement_id IS NOT NULL)
ORDER BY m.created_at,m.id`;

export const expensesQuery = `
SELECT m.id, m.variant_id AS label,
  CASE WHEN m.reason='personal_expense' AND e.id IS NULL THEN 'personal'
       WHEN m.writeoff_total_cents IS NULL AND m.capital_cost_cents IS NULL THEN 'cost'
       ELSE 'difference' END AS problem
FROM inventory_movements m LEFT JOIN owner_expenses e ON e.stock_movement_id=m.id
WHERE m.reason IN ('personal_expense','marketing_expense') AND m.delta_on_hand<0 AND
  ((m.reason='personal_expense' AND e.id IS NULL) OR
   coalesce(m.writeoff_total_cents,m.capital_cost_cents,0)<=0 OR
   e.total_cost_cents<>coalesce(m.writeoff_total_cents,m.capital_cost_cents))
UNION ALL
SELECT s.id,s.reference,'gift' FROM external_sales s
LEFT JOIN inventory_movements m ON m.id=s.gift_writeoff_id
WHERE s.payment_status='paid' AND
  ((s.gift_cost_cents=0 AND (s.gift_writeoff_id IS NOT NULL OR trim(s.gift_description)<>'')) OR
    s.gift_cost_cents<>coalesce(m.writeoff_total_cents,m.capital_cost_cents))
UNION ALL
SELECT DISTINCT o.id,o.number,'gift' FROM orders o JOIN order_gift_items g ON g.order_id=o.id
LEFT JOIN owner_expenses e ON e.reference=nullif(g.expense_reference,'')
WHERE NOT o.is_test AND o.status!='cancelled' AND o.payment_status='paid'
  AND g.returned_at IS NULL AND (g.cost_cents=0 OR (g.expense_reference<>'' AND e.total_cost_cents IS DISTINCT FROM g.cost_cents))`;

export function receiptAudit(sales, rows) {
  const batches = new Map(), missing = new Map(), byFile = new Map();
  for (const row of rows) {
    const file = row.sha256 || row.delivery_id;
    const key = file && JSON.stringify([row.variant_id,file]);
    if (key && byFile.has(key)) {
      byFile.get(key).units += row.units;
      continue;
    }
    const label = row.document_number || row.reference || row.filename;
    const batch = { id:row.id, label, date:row.created_at, units:row.units,
      deliveryId:row.delivery_id, attached:Boolean(row.filename || row.delivery_id) };
    if (key) byFile.set(key,batch);
    if (!batches.has(row.variant_id)) batches.set(row.variant_id, []);
    batches.get(row.variant_id).push(batch);
    if (!batch.attached) {
      const key = row.reference || row.id;
      if (!missing.has(key)) missing.set(key, { label:row.reference, variants:[], ids:[] });
      missing.get(key).variants.push(row.variant_id);
      missing.get(key).ids.push(row.id);
    }
  }
  for (const sale of sales) for (const item of sale.items) {
    const options = batches.get(item.variantId) || [];
    // Only select a specific batch by a captured, unambiguous reference.
    const exact = options.filter(b => b.label && b.label === item.purchaseDocumentRef);
    // Payment may precede delivery. Only the actual stock issue rules out later receipts.
    const available = item.issuedAt ? options.filter(b => Date.parse(b.date) <= Date.parse(item.issuedAt)) : options;
    item.receipts = exact.length === 1 ? exact : available;
    item.noReceiptAtIssue = options.length > 0 && !item.receipts.length;
  }
  return [...missing.values()];
}
