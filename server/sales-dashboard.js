import { marketingLedger } from './marketing.js';
import { recordDashboardChecks } from './check-history.js';
import { receiptsQuery, expensesQuery, receiptAudit } from './receipt-audit.js';
import { capitalQuery, inventoryCapital } from './inventory-capital.js';
import { estimateOrderMargin, loadAdminOrders } from './order-operations.js';
import { listExternalSales } from './external-sales.js';
import { syncMissingStripeFees } from './stripe-fees.js';

const money = value => Number(value || 0);

const madridDay = new Intl.DateTimeFormat('sv-SE', { timeZone:'Europe/Madrid' });

function purchaseDay(sale) {
  if (!sale.date) return '';
  const date = new Date(sale.date);
  if (!Number.isFinite(date.getTime())) return '';
  // PostgreSQL DATE represents a calendar day in the server's local zone.
  if (sale.kind === 'external' && sale.date instanceof Date)
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  return madridDay.format(date);
}

function newestPurchase(a,b) {
  if (!a.day && !b.day) return 0;
  const byDay = b.day.localeCompare(a.day);
  if (byDay) return byDay;
  // Within a day put timed orders first. Manual entries have no time of sale.
  if (a.kind !== b.kind) return a.kind === 'site' ? -1 : 1;
  const byTime = a.kind === 'site' ? new Date(b.date) - new Date(a.date) : 0;
  return byTime || String(a.id).localeCompare(String(b.id));
}

export function buildSalesDashboard(orders, externalSales, totals, personalExpenses = [], stockRows = []) {
  const site = orders.filter(order => !order.is_test && order.payment_status === 'paid' &&
    order.status !== 'cancelled');
  const outside = externalSales.filter(sale => sale.paymentStatus === 'paid');
  const sales = [
    ...site.map(order => ({
      kind: 'site', id: order.id, reference: order.number,
      salesMargin: order.salesMargin || estimateOrderMargin(order),
      customer: order.customer_name || 'Покупатель не указан',
      date: order.paid_at || order.created_at, grossCents: money(order.total_cents),
      merchandiseCents: money(order.merchandiseGrossCents),
      discountCents: money(order.discount_cents),
      deliveryRevenueCents: money(order.delivery_cents),
      stripeFeeCents: Number.isInteger(order.stripe_fee_cents) ? order.stripe_fee_cents : null,
      productCostCents: order.purchaseTotalCents,
      packagingCostCents: money(order.packagingCostCents),
      giftCostCents: money(order.giftCostCents),
      deliveryCostCents: money(order.deliveryCostCents),
      otherCostCents: money(order.otherCostCents),
      cashExpenses: order.cashExpenses || [],
      spreadCents: order.purchaseTotalCents === null ? null :
        money(order.total_cents) - money(order.purchaseTotalCents) -
        money(order.packagingCostCents) - money(order.giftCostCents) -
        money(order.deliveryCostCents) - money(order.otherCostCents),
      status: order.status, paymentChannel: 'Stripe',
      packagingItems: order.packagingItems || [], giftItems: order.giftItems || [],
      items: (order.items || []).map(item => ({ name: item.name, variantId:item.variantId,
        variant: item.variantLabel, quantity: item.qty,
        unitPriceCents: item.unitPriceCents, imagePath: item.imagePath || '' }))
    })),
    ...outside.map(sale => ({
      kind: 'external', id: sale.id, reference: sale.reference,
      customer: sale.customerNote || 'Покупатель не указан', date: sale.expectedCents != null ? sale.paidOn || sale.saleDate : sale.saleDate,
      grossCents: money(sale.grossCents),
      merchandiseCents: money(sale.grossCents) - money(sale.extraReceivedCents),
      discountCents: money(sale.discountCents), deliveryRevenueCents: 0,
      stripeFeeCents: 0,
      extraReceivedCents: money(sale.extraReceivedCents),
      productCostCents: sale.productCostCents,
      packagingCostCents: money(sale.packagingCostCents),
      giftCostCents: money(sale.giftCostCents),
      deliveryCostCents: money(sale.deliveryCostCents),
      otherCostCents: money(sale.otherCostCents),
      cashExpenses: sale.cashExpenses || [],
      spreadCents: sale.marginCents, pendingCosts: sale.pendingCosts || [], status: sale.fulfillmentStatus || 'handed_over',
      paymentChannel: sale.paymentChannel,
      dateBasis: sale.dateBasis || 'sale',
      packagingItems: sale.packagingItems || [],
      giftItems: sale.giftCostCents ? [{
        name: sale.giftDescription || 'Подарок не указан', quantity: 1 }] : [],
      items: (sale.items || []).filter(item => item.quantity > 0).map(item => ({ name: item.name, variantId:item.variantId, variant: '',
        purchaseDocumentRef:item.purchaseDocumentRef, issuedAt:item.issuedAt,
        quantity: item.quantity, unitPriceCents: item.unitPriceCents, purchaseCostCents: item.purchaseCostCents,
        purchaseTaxesConfirmed: item.purchaseTaxesConfirmed, imagePath: item.imagePath || '' }))
    }))
  ].map(sale => ({ ...sale, day:purchaseDay(sale) })).sort(newestPurchase);
  // Marketing only includes standalone product issues. Order gifts already
  // reduce the order result, and personal purchases may bypass stock entirely.
  const marketing = stockRows.flatMap(row => (row.uses || [])
    .filter(use => use.purpose === 'marketing')
    .map(use => ({name:row.name,quantity:use.quantity,costCents:use.cost})));
  const expectedCount = money(totals.site_count) + money(totals.external_count);
  const costCoverageComplete = sales.length === expectedCount &&
    sales.every(sale => sale.spreadCents !== null);
  const feeCoverageComplete = sales.length === expectedCount &&
    sales.every(sale => sale.stripeFeeCents !== null);
  const covered = sales.filter(sale => sale.kind === 'external' ? sale.spreadCents !== null : sale.salesMargin.resultCents !== null);
  const margin = {
    saleCount: covered.length,
    revenueCents: covered.reduce((sum, sale) => sum + sale.grossCents, 0),
    resultCents: covered.length ? covered.reduce((sum, sale) =>
      sum + (sale.kind === 'site' ? sale.salesMargin.resultCents : sale.spreadCents), 0) : null,
    preliminary: covered.length !== expectedCount || covered.some(sale => sale.salesMargin?.pendingCosts.length || sale.pendingCosts?.length)
  };
  return {
    totals: {
      purchases: expectedCount,
      margin,
      sitePurchases: money(totals.site_count),
      externalPurchases: money(totals.external_count),
      receivedCents: money(totals.site_gross_cents) + money(totals.external_gross_cents),
      deliveryRevenueCents: sales.length === expectedCount ? sales.reduce((sum, sale) =>
        sum + sale.deliveryRevenueCents, 0) : null,
      discountCents: sales.length === expectedCount ? sales.reduce((sum, sale) =>
        sum + sale.discountCents, 0) : null,
      productCostCents: costCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.productCostCents, 0) : null,
      packagingCostCents: costCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.packagingCostCents, 0) : null,
      giftCostCents: sales.length === expectedCount ? sales.reduce((sum, sale) =>
        sum + sale.giftCostCents, 0) : null,
      deliveryCostCents: costCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.deliveryCostCents, 0) : null,
      otherCostCents: costCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.otherCostCents, 0) : null,
      stripeFeeCents: feeCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.stripeFeeCents, 0) : null,
      merchandiseCents: costCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.merchandiseCents, 0) : null,
      calculatedSpreadCents: costCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.spreadCents, 0) : null,
      cashResultCents: costCoverageComplete && feeCoverageComplete ? sales.reduce((sum, sale) =>
        sum + sale.spreadCents - sale.stripeFeeCents, 0) : null,
      fulfillmentToConfirm: site.filter(order =>
        ['received', 'packing'].includes(order.status)).length,
      knownBuyers: new Set(sales.map(sale => sale.customer)
        .filter(name => !['Покупатель не указан','Соседка'].includes(name))).size,
      unknownBuyerPurchases: sales.filter(sale =>
        ['Покупатель не указан','Соседка'].includes(sale.customer)).length,
      missingPaymentChannel: outside.filter(sale =>
        sale.paymentChannel === 'not_recorded').length,
      externalDocumentsPending: outside.filter(sale =>
        sale.documentationStatus === 'pending').length,
      marketingProductCents: marketing.some(item => item.costCents == null) ? null :
        marketing.reduce((sum,item) => sum + item.costCents, 0),
      personalExpenseCents: personalExpenses.reduce((sum, item) =>
        sum + money(item.total_cost_cents), 0)
    }, sales, marketing, personalExpenses: personalExpenses.map(item => ({
      name: item.item_name, quantity: item.quantity,
      costCents: item.total_cost_cents, date: item.expense_date
    }))
  };
}

export async function loadSalesDashboard(db) {
  await syncMissingStripeFees(db);
  const [orders, externalSales, totals, personal, capital] = await Promise.all([
    loadAdminOrders(db), listExternalSales(db),
    db.query(`SELECT
      (SELECT count(*)::integer FROM orders WHERE is_test=false AND
        payment_status='paid' AND status!='cancelled') AS site_count,
      (SELECT coalesce(sum(total_cents),0)::bigint FROM orders WHERE is_test=false AND
        payment_status='paid' AND status!='cancelled') AS site_gross_cents,
      (SELECT count(*)::integer FROM external_sales WHERE payment_status='paid') AS external_count,
      (SELECT coalesce(sum(gross_cents),0)::bigint FROM external_sales
        WHERE payment_status='paid') AS external_gross_cents`),
    db.query(`SELECT item_name,quantity,total_cost_cents,expense_date
      FROM owner_expenses WHERE category='personal'
      ORDER BY expense_date DESC,created_at DESC`),
    db.query(capitalQuery)
  ]);
  const dashboard = buildSalesDashboard(orders, externalSales, totals.rows[0], personal.rows, capital.rows);
  const [receipts, expenses] = await Promise.allSettled([db.query(receiptsQuery), db.query(expensesQuery)]);
  const result = { ...dashboard, book:await marketingLedger(db,dashboard.totals), capital:inventoryCapital(capital.rows),
    missingDocuments: receipts.status === 'fulfilled' ? receiptAudit(dashboard.sales, receipts.value.rows) : null,
    expenseIssues: expenses.status === 'fulfilled' ? expenses.value.rows : null };
  await recordDashboardChecks(db,result);
  return result;
}
