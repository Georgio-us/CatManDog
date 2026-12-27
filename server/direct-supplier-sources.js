import { rewardProducts } from '../dog-reward-treats.js';
import { albetCareCheckedAt, albetDogCareProducts } from '../albet-dog-care.js';
import { duvoDogAccessories, duvoDogBowlRetailPrices, duvoDogBowlSupplierCheckedAt } from '../duvo-dog-accessories.js';

// Direct B2B sources verified in the account, outside imported supplier price files.
// This proves a purchasing route for the exact SKU, not perpetual supplier stock.
const verifiedAt = '2026-11-26';
const source = (code, url) => ({ code, url, checkedAt: verifiedAt, supplier: 'Royal Canin', channel: 'TIENDA B2B' });
// Exact formats accepted for retail procurement. Sale price can come from the
// other shop's ordinary price. Stock and Merchant approval are independent.
const retailOffer = (supplier, code, url, amount, checkedAt) => ({ supplier, code, url, amount, checkedAt });
const kiwoko = 'https://www.kiwoko.com/alimentacion-gato/';
const miscotaHairball = 'https://www.miscota.es/pr-85802';
const miscotaJunior = 'https://www.miscota.es/gatos/advance/pr-67756';
export const hillsAdvanceRetailPilot = Object.freeze({
  'hills-digestion-1500g': {
    procurement: retailOffer('Kiwoko', 'HIL605955', kiwoko + '1.5-kg-hill_s-science-plan-perfect-digestion-adult-pollo-pienso-para-gatos/HIL605955.html', 25.79, '2026-12-07T20:56:53+01:00')
  },
  'hills-wet-adult-chicken-85g': {
    procurement: retailOffer('Kiwoko', 'HIL2104PZ', kiwoko + '85-g-hill_s-science-plan-adult-pollo-sobre-para-gatos/HIL2104PZ.html', 2.19, '2026-12-07T20:56:50+01:00')
  },
  'advance-hairball-1500g': {
    procurement: retailOffer('Kiwoko', 'ADV921864', kiwoko + '1.5-kg-advance-sterilized-hairball-pavo-y-cebada-pienso-para-gatos/ADV921864.html', 16.09, '2026-12-07T20:56:50+01:00'),
    price: retailOffer('Miscota', '8410650218649', miscotaHairball, 16.01, '2026-12-07T20:58:11+01:00')
  },
  'advance-hairball-3000g': {
    procurement: retailOffer('Miscota', '8410650239156', miscotaHairball, 26.86, '2026-12-07T20:58:12+01:00')
  },
  'advance-junior-1500g': {
    procurement: retailOffer('Miscota', '8410650174501', miscotaJunior, 18.30, '2026-12-07T20:57:38+01:00')
  }
});
const retailSources = Object.fromEntries(Object.entries(hillsAdvanceRetailPilot).map(([id, { procurement }]) =>
  [id, { ...procurement, channel: 'Розничная закупка' }]));

const duvoBowlSources = Object.fromEntries(duvoDogAccessories.flatMap(product => product.variants
  .filter(variant => Object.hasOwn(duvoDogBowlRetailPrices, variant.supplierCode))
  .map(variant => [variant.id, { code: variant.supplierCode, url: variant.supplier.url,
    checkedAt: duvoDogBowlSupplierCheckedAt, supplier: 'Grupo Yagu', channel: 'B2B' }])));

// 16 Dec 2026, authenticated B2B. Regular case price in net cents, before promotions.
// Match the shop unit barcode, not the barcode printed on the wholesale case.
const decemberTreats = [
  ['tc-b121011ccc-reference-pack', '5060333434649', 'APP9504MLA', 2009, 12, 10, 'https://tienda.distrivet.es/webshop-producto.asp?NoProducto=APP9504MLA'],
  ['tc-b85b72cc24-reference-pack', '8711231156856', '116022', 691, 1, 21, 'https://www.albet.es/beaphar-gel-dental-perros-gatos'],
  ['tc-7934eaf44b-reference-pack', '8711231112951', '116001', 1162, 1, 10, 'https://www.albet.es/beaphar-aceite-salmon'],
  ['tc-b5a74b28d5-reference-pack', '8711231129478', '116036', 541, 1, 10, 'https://www.albet.es/beaphar-pasta-malta-gatos'],
  ['tc-57f941fe4f-reference-pack', '4262365738264', '940576', 996, 12, 10, 'https://www.albet.es/broth-pollo-atun-churu-gatos'],
  ['tc-185b159101-reference-pack', '4262365730664', '946508', 684, 6, 10, 'https://www.albet.es/dashi-delights-churu-complementos-gatos-14262365730661-2'],
  ['tc-5da4b0e874-reference-pack', '4262365730657', '946507', 684, 6, 10, 'https://www.albet.es/dashi-delights-churu-complementos-gatos-14262365730654-2'],
  ['tc-0206d66a70-reference-pack', '4262365731937', '946524', 684, 6, 10, 'https://www.albet.es/products/89531'],
  ['tc-84ace3f3f7-reference-pack', '4002064407524', '750801', 261, 1, 10, 'https://www.albet.es/gimcat-malta-gatos'],
  ['tc-ea417c8cdd-reference-pack', '7350055513516', 'FP0320', 1639, 1, 10, 'https://tienda.distrivet.es/webshop-producto.asp?NoProducto=FP0320'],
  ['tc-157b188bba-reference-pack', '8445290040923', '880124', 2367, 1, 10, 'https://www.albet.es/fortiflora-gatos'],
  ['tc-0c0460f2f4-reference-pack', '8445290020574', '880081', 990, 1, 10, 'https://www.albet.es/skin-coat-gato-suplemento-pro-plan-8445290020574-2'],
  ['tc-636d6973f1-reference-pack', '3605874367432', '407881', 1414, 1, 10, 'https://tienda.distrivet.es/webshop-producto.asp?NoProducto=407881'],
];
const treatsSources = Object.fromEntries(decemberTreats.map(([id, ean, code, caseCents, units, iva, url]) =>
  [id, { ean, code, caseCents, units, iva, url, supplier: url.startsWith('https://www.albet.es/') ? 'Albet' : 'Distrivet',
    checkedAt:'2026-12-16', channel:'B2B' }]));

export const directSupplierSources = Object.freeze({
  ...Object.fromEntries(rewardProducts.map(({id,supplier}) => [id, {
    code:supplier.sku, url:supplier.url, checkedAt:'2026-12-22', supplier:supplier.name,
    channel:supplier.name === 'Kiwoko' ? 'Розничная закупка' : 'B2B'
  }])),
  ...Object.fromEntries(albetDogCareProducts.map(({ id, supplier }) => [id, {
    code: supplier.sku, url: supplier.url, checkedAt: albetCareCheckedAt,
    supplier: supplier.name, channel: 'B2B'
  }])),
  ...retailSources,
  ...Object.fromEntries([
    [1, '3006002', '3182550402460', 581], [4, '3006403', '3182550402149', 2234],
    [10, '3006602', '3182550778305', 4692], [15, '3006803', '3182550402163', 7038]
  ].map(([kg, code, ean, caseCents]) => ['rc-maxi-puppy-' + kg + 'kg', {
    code, ean, caseCents, units:1, iva:10, checkedAt:'2026-03-01', supplier:'Royal Canin',
    channel:'Тариф TIENDA', url:'https://webshop.royalcanin.com/es/es/'
  }])),
  ...treatsSources,
  ...duvoBowlSources,
  'cmd-source-sku-fed555ebbd6d68b1': {
    code: 'ACR205', url: 'https://tienda.distrivet.es/webshop-producto.asp?NoProducto=ACR205',
    checkedAt: '2026-12-10', supplier: 'Distrivet', channel: 'B2B'
  },
  'rc-energy-4300-15kg': { code: '2782802', url: 'https://webshop.royalcanin.com/es/es/es-2782802-sport-life-energy-4300-15kg', checkedAt: '2026-12-10', supplier: 'Royal Canin', channel: 'TIENDA B2B' },
  'rc-labrador-puppy-3kg': source('2491400', 'https://webshop.royalcanin.com/es/es/es-2491400-bhn-labrador-junior-3k'),
  'rc-labrador-puppy-12kg': source('2491800', 'https://webshop.royalcanin.com/es/es/es-2491800-bhn-labrador-junior-12k'),
  'rc-labrador-adult-3kg': source('2487400', 'https://webshop.royalcanin.com/es/es/es-2487400-bhn-labrador-adult-3kg'),
  'rc-labrador-adult-12kg': source('2487800', 'https://webshop.royalcanin.com/es/es/es-2487800-bhn-labrador-adult-12kg'),
  'rc-labrador-sterilised-12kg': source('3996800', 'https://webshop.royalcanin.com/es/es/es-3996800-bhn-labrador-ad-sterilided-12k'),
  'rc-labrador-adult5-12kg': source('1339800', 'https://webshop.royalcanin.com/es/es/es-1339800-bhn-labrador-ageing-5-12kg'),
  'rc-labrador-adult-wet-140g': source('1259000', 'https://webshop.royalcanin.com/es/es/es-1259000-labrador-10x140gr')
});

export const directSupplierSource = (variantId, source) => {
  const verified = directSupplierSources[variantId];
  if (verified?.ean) return source?.ean === verified.ean &&
    (!source.supplierCode || source.supplierCode === verified.code) ? verified : null;
  return verified && source?.supplierCode === verified.code ? verified : null;
};

// Keep B2B base prices out of the storefront bundle.
const albetCareCosts = new Map([
  ['116094', 4.10], ['103009', 6.25], ['103010', 5.00], ['103058', 5.00]
]);

export function withAlbetCareCost(variant) {
  const source = directSupplierSources[variant.id];
  if (source?.supplier !== 'Albet' || source.code !== variant.supplierCode) return variant;
  const amount = albetCareCosts.get(source.code);
  if (!amount) return variant;
  return { ...variant, purchasePrice: amount, purchasePriceStatus: 'confirmed', purchasePriceTaxIncluded: false,
    purchaseQuote: { amountExVat: amount, currency: 'EUR', supplier: source.supplier,
      supplierCode: source.code, checkedAt: source.checkedAt, taxRatePercent: 21, sourceUrl: source.url } };
}
