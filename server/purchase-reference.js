import { decemberFoodPrices } from './december-food-prices.js';
import { directSupplierSource, hillsAdvanceRetailPilot } from './direct-supplier-sources.js';

// Exact B2B articles from the signed-in Yagu selection and style audit, 29 Oct.
// 40BW230 is sold as the whole display. 7514634 uses the ordinary pre-sale tariff.
const yagu = new Map(Object.entries({
  1128085:1662, 1128083:1978, 1127723:1163, 1127724:1696, 7611509:624,
  7611510:852, 7516408:862, 7517046:314, 1126845:436,
  '40BW230':1946, 7514634:301, 2170001:411
}));

// Signed-in Yagu, 16 Dec. Regular net cents per storefront unit, before
// promotional discounts. Bow Wow is one display, the owl and NutriPlus one unit.
const yaguDecember = new Map([
  ['dog-duvo-huggi-rabbit-7516407', 476],
  ['yagu-9235142-catalog-pack', 680],
  ['yagu-40BW822-studio', 1831],
  ['yagu-7588782-studio', 1038],
  ['yagu-7571313-studio', 678],
  ['yagu-7571307-studio', 634],
  ['yagu-7515812-catalog-pack', 1178],
  ['yagu-7515813-studio', 1178],
  ['yagu-7515814-studio', 2158],
  ['yagu-7514968-studio', 1134],
  ['yagu-7845778-catalog-pack', 2778],
  ['yagu-7815320-catalog-pack', 230],
  ['tc-84ace3f3f7-yagu-T68669', 964],
  ['tc-84ace3f3f7-yagu-T68670', 576],
  ['yagu-9235036-catalog-pack', 6116],
  ['yagu-9235038-catalog-pack', 234],
  ['yagu-9235123-catalog-pack', 72],
  ['yagu-9235044-catalog-pack', 234],
  ['yagu-9235121-catalog-pack', 1131],
  ['yagu-9235150-studio', 2183],
  ['yagu-9235071-catalog-pack', 201],
  ['dog-mp-sensibowl-slomo-9235074', 762],
  ['dog-mp-sensibowl-slomo-9235073', 762],
  ['dog-nutriplus-wet-lamb-4000202', 250],
  ['dog-nutriplus-adult-chicken-4000026', 3905],
  ['dog-nutriplus-adult-chicken-4000004', 1045],
  ['yagu-2170005-catalog-pack', 678],
  ['yagu-2170004-catalog-pack', 665],
  ['yagu-2170014-catalog-pack', 997],
  ['dog-yagu-harness-blue-1128108', 940],
  ['dog-yagu-harness-blue-1128109', 940],
  ['dog-yagu-harness-blue-1128110', 1090],
  ['yagu-1128224', 873],
  ['yagu-1128225', 992],
  ['yagu-1128226', 1196],
  ['yagu-1128227', 1624],
  ['yagu-1128216', 873],
  ['yagu-1128217', 992],
  ['yagu-1128218', 1196],
  ['yagu-1128219', 1624],
  ['yagu-1128188', 858],
  ['yagu-1128189', 1370],
  ['yagu-1128184', 858],
  ['yagu-1128185', 1370],
  ['yagu-1128244', 957],
  ['yagu-1128245', 1530],
  ['yagu-1127850-studio', 2072],
  ['yagu-1127353', 1696],
  ['yagu-1127354', 2582],
  ['yagu-1127355', 1163],
  ['yagu-1127356', 1696],
  ['yagu-1127357', 2582],
  ['yagu-1128035', 1288],
  ['yagu-1128037', 2855],
  ['yagu-1128029', 1288],
  ['yagu-1128030', 1897],
  ['yagu-1128031', 2855],
  ['yagu-1128077-studio', 1687],
  ['yagu-1127836-studio', 1646],
  ['yagu-1128084', 2370],
  ['yagu-1127841-studio', 1996],
  ['yagu-1128027', 1960],
  ['yagu-1128028', 2090],
  ['yagu-1128023', 1960],
  ['yagu-1128024', 2090],
  ['yagu-1126841-studio', 500],
  ['duvo-dog-7563103', 154],
  ['duvo-dog-7563101', 82],
  ['duvo-dog-7563102', 110],
  ['duvo-dog-7563143', 720],
]);
const yaguFood = new Set(['40BW822', 'T68669', 'T68670', '4000202', '4000026', '4000004']);

// Estimate gross per sale unit once, before rounding a case down to cents.
function grossUnit(net, food, units = 1) {
  return { netCents:net / units, iva:food ? 10 : 21, recargo:food ? 1.4 : 5.2,
    cents:Math.round(net * (food ? 1114 : 1262) / (units * 1000)) };
}

function yaguBasePrice(variantId, supplier) {
  const net = yaguDecember.get(variantId);
  const article = supplier?.sku;
  if (!net || !['Yagu', 'Grupo Yagu'].includes(supplier?.name) ||
      !article || !variantId.split('-').includes(article) || !/^(?:[0-9]{7}|T[0-9]{5}|40BW822)$/.test(article)) return null;
  return { ...grossUnit(net, yaguFood.has(article)), article, date:'2026-12-16',
    label:'Yagu · базовая закупка с IVA и recargo',
    url:'https://odoo.grupoyagu.com/shop?search=' + article };
}

// Albet B2B, 3 November. Match both the storefront SKU and the recorded pack barcode.
const albetCases = new Map([
  ['tc-0ed7b07305-reference-pack', ['18859387700824','940203',2028,'bites-receta-pollo-churu-snack-gatos']],
  ['tc-61ec2b29f1-reference-pack', ['4262365738271','940577',996,'broth-pollo-vieira-churu-gatos']],
  ['tc-db3fbe95f1-reference-pack', ['4262365738424','940550',996,'stew-pollo-churu-gatos']]
]);

function defaultGiftCost(id) {
  // Terra Decor 26001856, Albet VM/26349, RC SIP26181705, Yagu FA2607714.
  // Keep fractional cents until the entire default configuration is priced.
  const box = (1199 + 1158) / 12;
  if (id === 'cmd-gift-box-dog-classic' || id === 'cmd-gift-box-dog-play') {
    // Default contents only. Reconcile replacements and actual packing at fulfilment.
    const classic = id === 'cmd-gift-box-dog-classic';
    return {example:true, cents:Math.round(box + 1801/7 + 349 + (classic ? 109 + 303/2 : 199 + 68)),
      date:'2026-12-24', label:'Ориентир с налогами для стартового состава · при сборке сверить замены, чеки и расход бумаги'};
  }
  const stick = 2329 / 48;
  const mouse = 414 / 2 / 2;
  const churuOnly = id === 'cmd-gift-box-churu-12';
  const contents = churuOnly ? 12 * stick + mouse :
    4 * stick + 1401 / 12 + 1641 / 16 + 2 * mouse;
  return { example:true, cents: Math.round(box + contents), date:'2026-11-28',
    label:'Пример с налогами, при продаже считать выбранный состав · домик и наполнитель, ' +
      (churuOnly ? '12 стиков Churu и 1 мышка' : '4 стика Churu, Royal Canin Sterilised, Leonardo Pure Chicken и 2 мышки') };
}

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
    if (item.brand === 'Ownat' && item.shop_price_tax_basis === 'excludes_iva')
      return { ...unit, ...grossUnit(unit.caseCents ?? unit.cents, true, unit.units),
        label:[item.supplier_name, item.source_file, 'тариф магазину с расчётом IVA и recargo'].filter(Boolean).join(' · '),
        date:item.price_date, article:item.article };
    return { ...unit, label:[item.supplier_name, item.source_file, tax(item.shop_price_tax_basis)].join(' · '),
      date:item.price_date, article:item.article };
  }
  if (row.variant_id === 'advance-gastro-sensitive-1500g' && source?.ean === '8410650215037') {
    const { checkedAt, offers: [offer] } = decemberFoodPrices.get(row.variant_id);
    return { article:'921503', cents:offer.cents, label:'Miscota · розничная закупка с IVA',
      date:checkedAt, url:offer.url };
  }
  const b2b = directSupplierSource(row.variant_id, source);
  if (b2b?.caseCents) {
    const { supplier, code, caseCents, units, iva, url, checkedAt } = b2b;
    return { article:code, caseCents, units, ...grossUnit(caseCents, iva === 10, units), date:checkedAt, url,
      label:supplier + ' · базовая закупка с IVA и recargo' + (units > 1 ? ' · коробка ' + units + ' шт' : '') };
  }
  const pack = albetCases.get(row.variant_id);
  if (pack && pack[0] === source?.ean) {
    const [,article,caseCents,slug] = pack;
    return { article, ...grossUnit(caseCents,true,12), caseCents, units:12, date:'2026-11-03',
      label:'Albet · с IVA и recargo · коробка 12 шт', url:'https://www.albet.es/' + slug };
  }
  if (['cmd-gift-box-mix','cmd-gift-box-churu-12','cmd-gift-box-dog-classic','cmd-gift-box-dog-play'].includes(row.variant_id))
    return defaultGiftCost(row.variant_id);
  const supplier = source?.supplier;
  const regular = yaguBasePrice(row.variant_id, supplier);
  if (regular) return regular;
  if (['Yagu','Grupo Yagu'].includes(supplier?.name) && yagu.has(supplier.sku) &&
      row.variant_id.split('-').includes(supplier.sku))
    return { ...grossUnit(yagu.get(supplier.sku), supplier.sku === '40BW230'), article:supplier.sku,
      label:'Yagu B2B · тариф с расчётом IVA и recargo', date:'2026-10-29',
      url:'https://odoo.grupoyagu.com/shop?search=' + supplier.sku };
  // Supplier list price of the standard configuration, independent of store promotions.
  if (row.variant_id?.startsWith('cats-atelier-') && supplier?.name === 'Cat’s Atelier' &&
      source?.pricingBasis?.kind === 'exact_retail' && Number.isFinite(source.retailPrice) && source.retailPrice > 0)
    return { cents:Math.round(Math.round(source.retailPrice * 100) * 65 / 100),
      label:'Cat’s Atelier · стандартная цена минус 35% · до первого заказа считаем с налогами, доставка отдельно',
      url:'https://catsatelier.com/en/content/10-retail-partnership-programme', date:'2026-11-20' };
  const retail = hillsAdvanceRetailPilot[row.variant_id]?.procurement;
  if (retail) return { cents:Math.round(retail.amount * 100), label:retail.supplier + ' · розничная закупка',
    date:retail.checkedAt, url:retail.url };
  return null;
}
