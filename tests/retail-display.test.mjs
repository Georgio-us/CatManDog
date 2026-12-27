import test from 'node:test';
import assert from 'node:assert/strict';

import { catalogProducts, products } from '../data.js';
import { productRetailResearch, productDisplayedPriceSummary, retailResearch, retailRangeText } from '../retail-research.js';
import { isDemoPrice, normalizeCart } from '../variants.js';
import { retiredProductIds } from '../catalog-policy.js';
import { yaguLaunchProducts } from '../yagu-launch-products.js';
import { selectedAcanaOrijenFormats } from '../acana-orijen-selected-formats.js';

const product = id => catalogProducts.find(item => item.id === id);
const variant = id => catalogProducts.flatMap(item => item.variants?.length ? item.variants : [item]).find(item => item.id === id);
const euro = value => `${value.toFixed(2)} €`;

test('family preview covers researched pack sizes while each detail keeps its own offers', () => {
  const family = product('rc-sterilised');
  const summary = productRetailResearch(family);
  assert.equal(summary.variantCount, 4);
  assert.equal(summary.pricedVariants, 4);
  assert.equal(retailRangeText(summary, euro), '5.09 € - 74.99 €');
  assert.notDeepEqual(
    [summary.min, summary.max],
    [retailResearch(family.variants[0]).min, retailResearch(family.variants[0]).max],
  );
});

test('out-of-stock exact pack price appears in the family retail range', () => {
  const family = product('hills-kitten');
  const summary = productRetailResearch(family);
  assert.equal(summary.variantCount, 3);
  assert.equal(summary.pricedVariants, 3);
  const sevenKg = family.variants.find(variant => variant.id === 'hills-kitten-7000g');
  assert.equal(retailResearch(sevenKg).min, 78.49);
  assert.equal(retailResearch(sevenKg).offers[0].availability, 'out_of_stock');
});

test('exact single product offers remain visible with VAT', () => {
  const family = product('yagu-7502810');
  const summary = productRetailResearch(family);
  assert.equal(summary.min, 123.99);
  assert.equal(summary.max, 123.99);
  assert.equal(retailResearch(family.variants[0]).offers[0].taxIncluded, true);
});

test('Yagu variants keep supplier costs separate from retail benchmarks', () => {
  const variants = catalogProducts.filter(item => item.isReal).flatMap(item => item.variants?.length ? item.variants : [item]);
  const pending = variants.filter(isDemoPrice);
  assert.deepEqual(new Set(pending.map(item => item.supplier?.sku)), new Set());
  assert.ok(variants.filter(item => !isDemoPrice(item)).length >= 609);
  assert.equal(yaguLaunchProducts.filter(item => product(item.id)).length, 11);
  assert.equal(product('yagu-kubo-plus-pana'), undefined);
  const donut = variant('yagu-1128036');
  assert.equal(donut.price, 38.26);
  assert.equal(donut.retailPrice.sourceName, 'MisMascotas');
  assert.equal(donut.purchasePrice, null);
  const beti = variant('yagu-1128216');
  assert.equal(beti.price, 21.44);
  assert.equal(beti.pricingBasis.kind, 'analogue_single');
  assert.equal(retailResearch(beti), null);
  assert.deepEqual(product('yagu-duvo-balcony-net').variants.map(item => item.supplier.sku), ['7611509', '7611510']);
  assert.equal(new Set(variants.map(item => item.id)).size, variants.length);
});

test('first dog assortment retains its 22 original families and 43 priced variants', () => {
  const selectedIds = new Set(selectedAcanaOrijenFormats.map(item => item.id));
  const addedFamilies = new Set(selectedAcanaOrijenFormats.map(item => item.productId));
  const dogs = catalogProducts.filter(item => item.pet === 'dog' && !item.id.startsWith('yagu-')
    && !item.id.startsWith('albet-')
    && !item.id.startsWith('cmd-market-') && !item.id.startsWith('cmd-local-')
    && !item.id.startsWith('rc-labrador-')
    && item.id !== 'dog-true-origins-wild-lamb-salmon-100g' && item.id !== 'rc-training-treats-110g'
    && item.id !== 'rc-maxi-puppy' && item.id !== 'rc-energy-4300-15kg'
    && !item.id.startsWith('churu-dog-')
    && !['dog-duvo-inox-flat', 'dog-duvo-inox-double'].includes(item.id)
    && !['royal-canin-chihuahua-adult', 'cmd-source-0f4a3ef9889b8ff3'].includes(item.id)
    && (!addedFamilies.has(item.id) || item.variants.some(variant => !selectedIds.has(variant.id))));
  const variants = dogs.flatMap(item => item.variants.filter(variant => !selectedIds.has(variant.id)));
  assert.equal(dogs.length, 22);
  assert.equal(variants.length, 43);
  assert.equal(new Set(variants.map(item => item.id)).size, 43);
  assert.deepEqual(variants.filter(isDemoPrice).map(item => item.id), []);
  assert.ok(variants.every(item => item.purchasePrice === null && item.purchasePriceStatus === 'pending'));
  assert.equal(variants.filter(item => item.pricingBasis?.kind === 'analogue_single').length, 8);
});

test('revised Adrián basket has exact formats, separate costs and studio images', () => {
  assert.equal(selectedAcanaOrijenFormats.length, 11);
  for (const item of selectedAcanaOrijenFormats) {
    const found = variant(item.id);
    assert.ok(found, item.id);
    assert.equal(found.supplier.sku, item.article);
    assert.equal(found.supplierTariffExVat, item.tariff);
    assert.equal(found.price, item.retail);
    if (item.id.includes('orijen')) {
      assert.equal(found.image.src, `https://img.catmandog.es/assets/orijen-studio-2026-11-28/editorial/${item.id}-studio-v2.webp`);
    } else {
      assert.equal(found.image.src, `/media/acana-orijen-selected-2026-11-09/${item.image}`);
    }
    assert.equal(found.availabilityStatus, 'source_on_demand');
    assert.equal(found.saleStatus, 'available');
  }
});

test('removed products are absent from every live catalog path and old carts', () => {
  assert.deepEqual(products.filter(item => retiredProductIds.has(item.id)).map(item => item.id), []);
  assert.deepEqual(catalogProducts.filter(item => retiredProductIds.has(item.id)).map(item => item.id), []);
  assert.deepEqual(normalizeCart([{ id: 'kong-scrunchie', size: '1 шт', qty: 1 },
    { id: 'trixie-balcony-chair', size: '1 шт', qty: 1 },
    { id: 'mesh', size: '1 × 1 м', qty: 1 }], products), []);
});

test('supplier calculation stays separate from purchase and competitor retail prices', () => {
  const sku = variant('heybopet-hbzh-icb-19');
  assert.equal(sku.price, 385);
  assert.equal(sku.pricingBasis.quoteUnitEUR, 192.5);
  assert.equal(sku.pricingBasis.minimumOrderUnits, 1);
  assert.equal(sku.purchasePrice, null);
  assert.equal(retailResearch(sku), null);
  assert.equal(productDisplayedPriceSummary(sku).min, 385);
});

test('analogue and scaled pack prices remain labelled estimates', () => {
  const analog = variant('heybopet-hbzh-icb-20');
  assert.equal(analog.price, 274.99);
  assert.equal(analog.pricingBasis.kind, 'analogue_median');
  assert.equal(retailResearch(analog), null);
  const grass = variant('yagu-7500815-catalog-pack');
  assert.equal(grass.price, 8.61);
  assert.equal(grass.pricingBasis.kind, 'scaled_pack');
  assert.equal(retailResearch(grass), null);
});

test('dog rewards are sold by the individual pouch at 399 cents', () => {
  for (const [id,label] of [['rc-training-treats-110g','110 г'],['dog-true-origins-wild-lamb-salmon-100g','100 г']]) {
    const item = catalogProducts.find(p => p.id === id);
    assert.equal(item.pet,'dog');
    assert.equal(item.category,'Лакомства');
    assert.equal(item.variants.length,1);
    const [sku] = item.variants;
    assert.equal(sku.label,label);
    assert.equal(sku.price,3.99);
    assert.equal(sku.saleStatus,'available');
    assert.equal(sku.priceStatus,'confirmed');
    assert.ok(sku.image.src.endsWith('-studio-v1.webp'));
  }
});
