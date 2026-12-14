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

export const directSupplierSources = Object.freeze({
  ...Object.fromEntries(albetDogCareProducts.map(({ id, supplier }) => [id, {
    code: supplier.sku, url: supplier.url, checkedAt: albetCareCheckedAt,
    supplier: supplier.name, channel: 'B2B'
  }])),
  ...retailSources,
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
