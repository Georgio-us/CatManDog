import { hillsAdvanceRetailPilot } from './direct-supplier-sources.js';

// Exact B2B articles from the signed-in Yagu selection and style audit, 29 Oct.
// 40BW230 is sold as the whole display. 7514634 uses the ordinary pre-sale tariff.
const yagu = new Map(Object.entries({
  1128085:1662, 1128083:1978, 1127723:1163, 1127724:1696, 7611509:624,
  7611510:852, 7516407:476, 7516408:862, 7517046:314, 1126845:436,
  '40BW230':1946, 7514634:301, 2170001:411
}));

const positive = value => Number.isSafeInteger(value) && value > 0;
const tax = basis => ({includes_iva:'с IVA', excludes_iva:'без IVA'})[basis] || 'налоги не уточнены';

export function catalogUnitPrice(item) {
  const raw = item?.raw_prices;
  if (item?.brand === 'Ownat' && raw?.kind === 'recommended_shop_ex_iva' &&
      positive(raw.unitsPerCase) && raw.unitsPerCase > 1 && positive(raw.recommendedShopCaseCents))
    return { cents: Math.round(raw.recommendedShopCaseCents / raw.unitsPerCase),
      caseCents: raw.recommendedShopCaseCents, units: raw.unitsPerCase };
  return positive(item?.shop_price_cents) ? { cents:item.shop_price_cents } : null;
}

// Commercial reference only. Never applied to stock, receipts or sale margins.
export function purchaseReference(row, source, quote, baseCents) {
  if (positive(row.supplier_cost_cents)) return { cents:row.supplier_cost_cents,
    label: [row.supplier_name, row.supplier_vat_included ? 'с IVA' : 'без IVA', row.supplier_note].filter(Boolean).join(' · '),
    date:row.supplier_checked_at, url:row.supplier_url };
  if (positive(row.purchase_price_cents)) return { cents:row.purchase_price_cents, label:'Закупка в карточке SKU' };
  if (positive(quote?.cents)) return quote;
  if (positive(baseCents)) return { cents:baseCents, label:'Расчёт поставщика · без IVA' };
  for (const item of row.tariffs || []) {
    const unit = catalogUnitPrice(item);
    if (!unit || (item.brand === 'Ownat' && (!source?.ean || source.ean !== item.ean))) continue;
    if (item.brand !== 'Ownat' && item.article !== source?.supplier?.sku) continue;
    return { ...unit, label:[item.supplier_name, item.source_file, tax(item.shop_price_tax_basis)].join(' · '),
      date:item.price_date, article:item.article };
  }
  const supplier = source?.supplier;
  if (['Yagu','Grupo Yagu'].includes(supplier?.name) && yagu.has(supplier.sku) &&
      row.variant_id.split('-').includes(supplier.sku))
    return { cents:yagu.get(supplier.sku), label:'Yagu B2B · тариф без IVA', date:'2026-10-29',
      url:'https://odoo.grupoyagu.com/shop?search=' + supplier.sku };
  // Supplier list price of the standard configuration, independent of store promotions.
  if (row.variant_id?.startsWith('cats-atelier-') && supplier?.name === 'Cat’s Atelier' &&
      source?.pricingBasis?.kind === 'exact_retail' && Number.isFinite(source.retailPrice) && source.retailPrice > 0)
    return { cents:Math.round(Math.round(source.retailPrice * 100) * 65 / 100),
      label:'Cat’s Atelier · стандартная цена минус 35% · доставка отдельно, налоги при заказе',
      url:'https://catsatelier.com/en/content/10-retail-partnership-programme', date:'2026-11-20' };
  const retail = hillsAdvanceRetailPilot[row.variant_id]?.procurement;
  if (retail) return { cents:Math.round(retail.amount * 100), label:retail.supplier + ' · розничная закупка',
    date:retail.checkedAt, url:retail.url };
  return null;
}
