export async function listExternalSales(db) {
  const { rows } = await db.query(`SELECT s.id,s.reference,s.sale_date,s.customer_note,
    s.payment_channel,s.payment_status,s.paid_on,s.gross_cents,s.product_cost_cents,
    s.date_basis,s.extra_received_cents,s.discount_cents,
    s.gift_cost_cents,s.gift_description,s.documentation_status,s.note,s.created_at,
    s.fulfillment_status,s.item_snapshot,s.expected_cents,s.unconfirmed_costs,
    s.correction_version,s.gift_writeoff_id,
    (SELECT json_agg(json_build_object('actor',coalesce(nullif(staff.name,''),staff.email,a.details->>'actorId',a.staff_id::text),
      'date',a.created_at,'reason',a.details->>'reason','before',a.details->'before',
      'after',a.details->'after','movements',a.details->'movements') ORDER BY a.created_at DESC)
      FROM admin_audit_events a LEFT JOIN staff_accounts staff ON staff.id=a.staff_id
      WHERE a.target_id=s.id::text AND a.action='external_sale_corrected') AS correction_history,
    coalesce((SELECT sum(p.quantity*p.unit_cost_1e4) FROM sale_packaging_items p
      WHERE p.external_sale_id=s.id),0)::integer AS packaging_cost_1e4,
    coalesce((SELECT json_agg(json_build_object('name',p.material_name,
      'quantity',p.quantity) ORDER BY p.material_code) FROM sale_packaging_items p
      WHERE p.external_sale_id=s.id),'[]'::json) AS packaging_items,
    coalesce((SELECT sum(e.amount_cents) FROM sale_cash_expenses e
      WHERE e.external_sale_id=s.id AND e.kind='delivery'),0)::integer AS delivery_cost_cents,
    coalesce((SELECT sum(e.amount_cents) FROM sale_cash_expenses e
      WHERE e.external_sale_id=s.id AND e.kind='other'),0)::integer AS other_cost_cents,
    coalesce((SELECT json_agg(json_build_object('kind',e.kind,'name',e.description,
      'amountCents',e.amount_cents) ORDER BY e.created_at) FROM sale_cash_expenses e
      WHERE e.external_sale_id=s.id),'[]'::json) AS cash_expenses,
    i.variant_id,coalesce(i.corrected_quantity,i.quantity) AS quantity,
    coalesce(i.physical_quantity,i.quantity) AS physical_quantity,i.unit_price_cents,i.purchase_cost_cents AS item_cost_cents,
    issued.created_at AS issued_at,i.stock_movement_id,i.purchase_document_ref,i.purchase_taxes_confirmed,p.name AS product_name,
    coalesce(v.image_path,p.image_path,'') AS image_path
    FROM external_sales s
    LEFT JOIN external_sale_items i ON i.sale_id=s.id
    LEFT JOIN inventory_movements issued ON issued.id=i.stock_movement_id AND issued.delta_on_hand<0
    LEFT JOIN catalog_variants v ON v.id=i.variant_id
    LEFT JOIN catalog_products p ON p.id=v.product_id
    WHERE s.id IN (SELECT id FROM external_sales ORDER BY sale_date DESC,created_at DESC LIMIT 100)
    ORDER BY s.sale_date DESC,s.created_at DESC,p.name`);
  const sales = new Map();
  for (const row of rows) {
    if (!sales.has(row.id)) sales.set(row.id, {
      id: row.id, reference: row.reference, saleDate: row.sale_date,
      customerNote: row.customer_note, paymentChannel: row.payment_channel,
      paymentStatus: row.payment_status, paidOn: row.paid_on,
      grossCents: row.gross_cents, expectedCents: row.expected_cents ?? null,
      correctionVersion: row.correction_version ?? 0, giftWriteoffId: row.gift_writeoff_id,
      corrections: row.correction_history || [], pendingCosts: row.unconfirmed_costs || [], productCostCents: row.product_cost_cents,
      dateBasis: row.date_basis || 'sale',
      extraReceivedCents: row.extra_received_cents || 0,
      discountCents: row.discount_cents || 0,
      giftCostCents: row.gift_cost_cents,
      giftDescription: row.gift_description || '',
      packagingCostCents: Math.round(Number(row.packaging_cost_1e4 || 0) / 100),
      packagingItems: row.packaging_items || [],
      deliveryCostCents: row.delivery_cost_cents || 0,
      otherCostCents: row.other_cost_cents || 0,
      cashExpenses: row.cash_expenses || [],
      marginCents: row.payment_status !== 'paid' || row.product_cost_cents === null ? null :
        row.gross_cents - row.product_cost_cents - row.gift_cost_cents -
        Math.round(Number(row.packaging_cost_1e4 || 0) / 100) -
        Number(row.delivery_cost_cents || 0) - Number(row.other_cost_cents || 0),
      documentationStatus: row.documentation_status, note: row.note,
      fulfillmentStatus: row.fulfillment_status || 'handed_over',
      items: Array.isArray(row.item_snapshot) ? row.item_snapshot.map(item => ({
        name: item.name, quantity: item.quantity, unitPriceCents: item.unitPriceCents,
        purchaseCostCents: item.purchaseCostCents, imagePath: '' })) : []
    });
    if (row.variant_id) sales.get(row.id).items.push({
      variantId: row.variant_id, name: row.product_name || row.variant_id,
      imagePath: row.image_path || '',
      quantity: row.quantity, physicalQuantity: row.physical_quantity ?? row.quantity, unitPriceCents: row.unit_price_cents,
      purchaseCostCents: row.item_cost_cents, stockMovementId: row.stock_movement_id, issuedAt:row.issued_at,
      purchaseDocumentRef: row.purchase_document_ref, purchaseTaxesConfirmed: row.purchase_taxes_confirmed
    });
  }
  for (const sale of sales.values()) {
    if (sale.reference.startsWith('admin-') && sale.fulfillmentStatus === 'handed_over' &&
      ['pending','paid'].includes(sale.paymentStatus)) {
      sale.canCorrect = sale.items.length > 0 && sale.items.every(item => Boolean(item.variantId));
      for (const item of sale.items) item.canConfirmCost = Boolean(item.variantId) && item.physicalQuantity > 0 &&
        (item.purchaseCostCents === null || item.purchaseTaxesConfirmed === false);
    }
    if (!sale.pendingCosts.includes('purchase_taxes') && sale.items.some(item => item.purchaseTaxesConfirmed === false)) sale.pendingCosts.push('purchase_taxes');
  }
  return [...sales.values()];
}
