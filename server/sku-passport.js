import { decemberFoodPrices } from './december-food-prices.js';
import { purchaseReference } from './purchase-reference.js';
import { isDecemberMarketVariant } from './market-product-publication.js';
import { skuPublication } from './seo.js';
import { directSupplierSource, hillsAdvanceRetailPilot } from './direct-supplier-sources.js';

function missingCostReason(id) {
  if (['rc-british-400g','rc-british-4000g','rc-maine-coon-400g','rc-sterilised-senior-10000g'].includes(id))
    return 'Фасовка есть в рознице. В Royal Canin Webshop и прайсе PSR её нет на 16.12.2026';
  if (id === 'orijen-regional-red-340g') return 'Distrivet по коду 064992282349 показывает корм для собак ORD115. Проверить кошачий вариант отдельно';
  if (id === 'tc-4b391892b7-reference-pack') return 'В Albet не найден точный Hairball Salmon 4 × 14 г';
  if (id === 'heybopet-hb-pwfs-s30s-black') return 'Цена чёрной поилки не подтверждена отдельно';
  return 'Нет закупочной цены';
}

export function skuPassport(row, live, source) {
  const publication = live ? skuPublication(live) : null;
  const quote = row.purchase_quote || source?.purchaseQuote;
  const basis = source?.pricingBasis;
  const direct = directSupplierSource(row.variant_id, source) || hillsAdvanceRetailPilot[row.variant_id]?.procurement;
  const suppliers = [...new Set([source?.supplier?.name, row.supplier_name, direct?.supplier, quote?.supplier,
    row.documented_supplier_name, ...(row.matched_suppliers || [])].filter(Boolean))];
  const market = row.product_id?.startsWith('cmd-market-') || isDecemberMarketVariant(row.product_id, row.variant_id);
  const local = /^OU JIA MASCOTAS\b/i.test(row.document_ref) ? 'OU JIA Mascotas' :
    row.product_id?.startsWith('cmd-gift-box-') ? 'Сборка CatManDog' : null;
  const channel = local || (market ? 'Оптовый рынок' : ({
    Acana:'Distrivet', Orijen:'Distrivet', Leonardo:'Albet', Churu:'Albet',
    'Royal Canin':'Royal Canin', 'Duvo+':'Yagu', 'Heybo Pet':'HeyboPet'
  })[row.brand]);
  const retail = source?.productSource?.kind === 'retailer' ? source.productSource : null;
  const route = suppliers.length ? suppliers.join(', ') : channel ? channel + (market || local ? '' : ' · по бренду') :
    retail?.name ? retail.name + ' · розничный ориентир' : null;
  const units = Number.isInteger(quote?.unitsPerPurchase) && quote.unitsPerPurchase > 0 ? quote.unitsPerPurchase : 1;
  const quoteCents = (!quote?.currency || quote.currency === 'EUR') ?
    quote?.priceCents ?? (Number.isFinite(quote?.amountExVat) ? Math.round(quote.amountExVat * 100) : null) : null;
  const quoted = quoteCents != null;
  const quotedBase = quoted ? (quote.taxBasis === 'excludes_iva' || Number.isFinite(quote.amountExVat)
    ? Math.round(quoteCents / units) : null)
    : Number.isFinite(basis?.supplierCostExVat) ? Math.round(basis.supplierCostExVat * 100) : null;
  const quotedIva = quoted ? quote.taxRatePercent ?? (Number.isFinite(quote.taxRateBps) ? quote.taxRateBps / 100 : null)
    : Number.isFinite(basis?.taxRate) ? basis.taxRate * 100 : null;
  const quotedRecargo = quoted ? quote.recargoRatePercent ?? null :
    Number.isFinite(basis?.recargoRate) ? basis.recargoRate * 100 : null;
  const unitCost = row.cost_quantity > 0 ? Math.round(row.total_cost_cents / row.cost_quantity) : null;
  const reference = purchaseReference(row, source, quoted ? {
    cents:Math.round(quoteCents / units), label:[quote.supplier || 'Предложение',
      quotedBase != null ? 'без IVA' : quote.taxBasis === 'includes_iva' ? 'с IVA' : 'налоги не уточнены'].join(' · '),
    date:quote.checkedAt, url:quote.url || quote.sourceUrl
  } : null, quotedBase);
  const baseCents = reference?.netCents ?? quotedBase;
  const iva = reference?.iva ?? quotedIva;
  const recargo = reference?.recargo ?? quotedRecargo;
  const estimate = reference?.netCents != null ? reference.cents :
    baseCents != null && iva != null && recargo != null ?
      Math.round(baseCents * (100 + iva + recargo) / 100) : null;
  const article = reference?.article || source?.supplier?.sku || direct?.code || quote?.supplierCode || quote?.article || source?.supplierCode || null;
  const url = reference?.url || source?.supplier?.url || quote?.url || retail?.url;
  const referenceUrl = /^https?:\/\//i.test(url) ? url : null;
  const issues = {};
  if (row.price_basis === 'owner' && row.price_review) issues.retailReview = row.price_review;
  if (!row.price_accepted) issues.price = 'Розница не подтверждена';
  if (!suppliers.length && !channel) issues.supplier = retail ? 'Уточнить основной канал закупки' : 'Нет канала закупки';
  if (unitCost == null && !reference)
    issues.cost = missingCostReason(row.variant_id);
  if (baseCents != null && (iva == null || recargo == null))
    issues.tax = 'Уточнить ' + [iva == null && 'IVA', recargo == null && 'recargo'].filter(Boolean).join(' и ');
  if (row.stock_quantity > 0 && !row.document_ref?.trim()) issues.document = 'Остаток без ссылки на документ стоимости';
  if (!row.name?.trim() || !row.category?.trim()) issues.content = 'Проверьте название и категорию';
  if (!publication?.path) issues.page = 'Нет страницы SKU в каталоге SEO';
  if (publication) {
    const missing = ['es','ru','uk', 'en'].filter(lang => !publication.languages.includes(lang));
    if (missing.length) issues.copy = 'Проверить текст ' + missing.join(', ').toUpperCase();
    if (!publication.image) issues.image = 'Нет фото';
    if (publication.approved && !publication.feed && publication.delivery) issues.feed = 'Есть допуск, но SKU не войдёт в фид';
    if (publication.approved && !publication.gtin && !row.product_id.startsWith('cmd-gift-box-'))
      issues.gtin = 'Проверить GTIN';
  }
  if (row.price_accepted && row.stock_quantity > 0 && unitCost != null && row.sale_price_cents <= unitCost)
    issues.margin = 'Цена не выше себестоимости партии';
  else if (row.price_accepted && reference?.netCents != null &&
      Number.isInteger(row.sale_price_cents) && row.sale_price_cents <= estimate)
    issues.margin = 'Розница не выше базовой закупки с налогами';
  return { retailDecision: decemberFoodPrices.get(row.variant_id), publication, reference, route, referenceUrl, suppliers, article, estimate, baseCents, iva, recargo, unitCost, issues,
    checkedAt: reference ? String(reference.date || '').slice(0,10) || null : direct?.checkedAt || null };
}
