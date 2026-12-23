import test from 'node:test';
import assert from 'node:assert/strict';

import { marketProducts } from '../market-products.js';
import { catalogProducts } from '../data.js';
import { catalogRows } from '../server/catalog.js';
import { marketEs, marketUk } from '../locales/market-products.js';
import { seoProducts } from '../seo-products.js';
import { accessoryDetail } from '../accessory-ui.js';

test('approved market assortment has sellable prices, exact images and no bowls', () => {
  assert.equal(marketProducts.length, 57);
  assert.equal(marketProducts.reduce((total, product) => total + product.variants.length, 0), 61);
  assert.equal(catalogRows().filter(row => row.product.id.startsWith('cmd-market-')).length, 61);
  assert.ok(marketProducts.every(product => product.brand !== 'Pet Bowls'));
  assert.ok(marketProducts.every(product => catalogProducts.some(item => item.id === product.id)));
  assert.ok(marketProducts.every(product => seoProducts.some(item => item.id === product.id)));
  for (const product of marketProducts) {
    const series = ['cmd-market-050', 'cmd-market-angelpet-8'].includes(product.id) ? 'angelpet-2026-12-13' : '2026-12-01';
    assert.ok(product.image.src.startsWith('https://img.catmandog.es/assets/market/' + series + '/'));
    assert.equal(product.image.presentation, 'editorial');
    assert.ok(marketEs[product.name], product.id);
    assert.ok(marketUk[product.name], product.id);
    for (const variant of product.variants) {
      assert.ok(variant.price > 0, variant.id);
      assert.equal(variant.purchasePriceStatus, 'unknown');
      assert.equal(variant.availabilityStatus, 'source_on_demand');
      assert.equal(variant.saleStatus, 'available');
    }
  }
  assert.equal(marketProducts.find(product => product.id === 'cmd-market-007').variants[0].price, 11.95);
  assert.equal(marketProducts.find(product => product.id === 'cmd-market-014').variants[0].price, 29.95);
});

test('market products keep the existing on-demand status and delivery terms', () => {
  const source = marketProducts.find(item => item.id === 'cmd-market-053');
  const product = { ...source, variants: source.variants.map(variant => ({ ...variant,
    serverSourcingAvailability: 'source_on_demand' })) };
  const helpers = { crumbs: () => '', imageBlock: () => '', escape: value => String(value),
    icon: () => '', favorites: [], goodTogether: () => '', money: amount => `${amount} €`,
    translate: value => value };
  const spanish = accessoryDetail(product, { ...helpers, language: 'es' });
  assert.doesNotMatch(spanish, />Disponible<|Entrega hoy/);
  assert.match(spanish, /València · 2–3 días/);
  assert.doesNotMatch(spanish, /mercado mayorista|proveedor|comprobaremos/iu);
});

test('market variant displays the selected size label in Ukrainian', () => {
  const product = marketProducts.find(item => item.id === 'cmd-market-hoppyd-bed');
  const html = accessoryDetail(product, { crumbs: () => '', imageBlock: () => '', escape: String,
    icon: () => '', favorites: [], goodTogether: () => '', money: String,
    translate: value => value === 'Размер' ? 'Розмір' : value,
    variantId: 'cmd-market-026', language: 'uk' });
  assert.match(html, /class="variant-current">Розмір: 78 × 59 × 21 см/u);
});

test('market cards explain approximate dimensions without changing orderable sizes', () => {
  const approximate = marketProducts.filter(product => product.approximateSize);
  assert.equal(approximate.length, 40);
  const helpers = { crumbs: () => '', imageBlock: () => '', escape: String,
    icon: () => '', favorites: [], goodTogether: () => '', money: String, language: 'es' };
  const ball = marketProducts.find(item => item.id === 'cmd-market-046');
  const bed = marketProducts.find(item => item.id === 'cmd-market-hoppyd-bed');
  assert.match(accessoryDetail(ball, helpers), /Medidas aproximadas/u);
  for (const product of marketProducts.filter(item => item.variants.length === 1)) {
    const html = accessoryDetail(product, helpers);
    assert.ok(html.includes(`<span class="size active">${product.variants[0].label}</span>`), product.id);
  }
  assert.doesNotMatch(accessoryDetail(bed, helpers), /Medidas aproximadas/u);
  assert.equal(bed.variants.length, 3);
});

test('Angelpet bags have separate, localized cards and exact pack counts', () => {
  for (const [id, rolls, ean, price] of [
    ['cmd-market-050', 3, '8435335646890', 1.79],
    ['cmd-market-angelpet-8', 8, '8435335646876', 4.49],
    ['cmd-market-049', 16, '8435335646883', 8.49]
  ]) {
    const product = marketProducts.find(item => item.id === id);
    assert.equal(product.variants.length, 1);
    const [variant] = product.variants;
    assert.equal(variant.id, id);
    assert.equal(variant.ean, ean);
    assert.equal(variant.price, price);
    assert.equal(product.approximateSize, false);
    for (const dict of [marketEs, marketUk]) {
      assert.ok(dict[variant.label].includes('15'));
      assert.ok(dict[product.description].includes(String(rolls * 15)));
      assert.equal(product.details.length, 6);
      assert.ok(product.details.includes('EAN: ' + ean));
      assert.ok(product.details.every(detail => dict[detail]));
      assert.match(dict[product.name], /biodegradables|біорозкладні/u);
    }
  }
});
