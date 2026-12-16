import { products } from '../data.js';
import { snapshots } from '../variants.js';

// Research is part of the versioned catalog. Older database rows can predate
// that research, while owner edits in the database always take precedence.
const researched = new Map(products.flatMap(product => snapshots(product)
  .map(variant => [variant.id, variant])));
const cents = value => Number.isFinite(value) ? Math.round(value * 100) : null;

// One-time owner decision. Keep the original market evidence and flag these
// prices for review until a different price is set. Amounts in cents.
export const yaguOwnerPrices = new Map([
  ['tc-84ace3f3f7-yagu-T68669', [789, 1396]],
  ['tc-84ace3f3f7-yagu-T68670', [439, 835]],
  ['dog-duvo-huggi-rabbit-7516407', [529, 781]],
  ['dog-yagu-harness-blue-1128108', [1345, 1542]],
  ['dog-yagu-harness-blue-1128109', [1345, 1542]],
  ['dog-yagu-harness-blue-1128110', [1345, 1789]],
  ['yagu-2170004-catalog-pack', [849, 1091]],
]);

export const careOwnerPrices = new Map([
  ['tc-636d6973f1-reference-pack', [1099, 2048]],
  ['tc-b85b72cc24-reference-pack', [749, 1134]],
  ['tc-7934eaf44b-reference-pack', [1199, 1682]],
]);

export function salePriceDecision(row) {
  const priceCents = row.price_override_cents ?? row.source_price_cents;
  if (!Number.isInteger(priceCents) || priceCents <= 0)
    return { priceCents: null, accepted: false, basis: 'missing', review: 'Нет розничной цены' };
  if (row.price_confirmed === true)
    return { priceCents, accepted: true, basis: 'owner',
      review: (yaguOwnerPrices.get(row.variant_id) ?? careOwnerPrices.get(row.variant_id))?.[1] === priceCents
        ? 'Решение владельца от 16.12.2026 · закупка с налогами +30%. Перепроверить поставщика и розницу'
        : null };
  if (row.price_override_cents !== null && row.price_override_cents !== undefined)
    return { priceCents: row.source_price_cents ?? null, accepted: false,
      basis: 'unapproved_override', review: 'Изменение цены не утверждено' };

  const source = researched.get(row.variant_id) || row.price_source || row.source || {};
  const retail = source.retailPrice;
  const basis = source.pricingBasis;
  if (basis?.kind === 'supplier_quote_candidate')
    return { priceCents, accepted: false, basis: basis.kind,
      review: 'Соответствие модели в предложении поставщика не подтверждено' };
  if (basis?.checkedAt && cents(basis.amount) === priceCents) {
    if (basis.kind === 'market_comparison' && basis.offers?.some(offer => offer.url) &&
        source.purchasePriceStatus === 'confirmed' &&
        source.purchasePriceTaxIncluded === false &&
        Number.isFinite(source.purchasePrice) &&
        Number.isFinite(basis.conservativePurchaseTaxPercent) &&
        Number.isFinite(basis.minimumMarginPercent) &&
        (priceCents - Math.ceil(source.purchasePrice *
          (1 + basis.conservativePurchaseTaxPercent / 100) * 100)) / priceCents * 100 >=
          basis.minimumMarginPercent)
      return { priceCents, accepted: true, basis: 'market_comparison', review: null };
    if (basis.kind === 'exact_retail' && basis.offers?.some(offer => offer.url))
      return { priceCents, accepted: true, basis: 'exact_retail', review: null };
    if (basis.kind === 'analogue_median' && basis.sampleSize >= 2 && basis.exampleUrl)
      return { priceCents, accepted: true, basis: 'calculated_analogue',
        review: 'Цена рассчитана по аналогам; проверить при следующем обновлении' };
    if (basis.kind === 'analogue_single' && basis.exampleUrl)
      return { priceCents, accepted: true, basis: 'calculated_analogue',
        review: 'Цена рассчитана по одному аналогу; проверить при следующем обновлении' };
    if (basis.kind === 'scaled_pack' && basis.sourceUrl && basis.sourcePackGrams > 0)
      return { priceCents, accepted: true, basis: 'calculated_pack',
        review: 'Цена рассчитана по другой фасовке; проверить при следующем обновлении' };
    if (basis.kind === 'supplier_cost_floor' && basis.sourceFile && basis.competitorUrl &&
        Number.isFinite(basis.supplierCostExVat) && Number.isFinite(basis.taxRate) &&
        Number.isFinite(basis.recargoRate) &&
        priceCents > Math.ceil(basis.supplierCostExVat *
          (1 + basis.taxRate + basis.recargoRate) * 100))
      return { priceCents, accepted: true, basis: 'supplier_cost_floor',
        review: 'Розница конкурента ниже базовой закупки с налогами; цена выше себестоимости без скидки' };
    if (basis.kind === 'retail_source_floor' && basis.sourceUrl &&
        Number.isFinite(basis.sourceCostInclVat) &&
        priceCents > Math.ceil(basis.sourceCostInclVat * 100))
      return { priceCents, accepted: true, basis: 'retail_source_floor',
        review: 'Резервная закупка в рознице; проверить остаток и доставку при заказе' };
  }
  if (retail?.sourceUrl && retail.checkedAt && cents(retail.amount) === priceCents &&
      (!basis || basis.kind === 'exact_retail'))
    return { priceCents, accepted: true, basis: 'exact_retail', review: null };
  return { priceCents, accepted: false, basis: basis?.kind || 'unsupported',
    review: basis?.kind === 'supplier_quote_candidate'
      ? 'Соответствие модели в предложении поставщика не подтверждено'
      : 'Нет проверяемого основания для розничной цены' };
}
