import test from 'node:test';
import assert from 'node:assert/strict';

import { marketProducts } from '../market-products.js';
import { catalogProducts } from '../data.js';
import { catalogRows } from '../server/catalog.js';
import { marketEs, marketUk } from '../locales/market-products.js';
import { seoProducts } from '../seo-products.js';
import { accessoryDetail } from '../accessory-ui.js';

test('approved market assortment has sellable prices, exact images and no bowls', () => {
  assert.equal(marketProducts.length, 56);
  assert.equal(marketProducts.reduce((total, product) => total + product.variants.length, 0), 60);
  assert.equal(catalogRows().filter(row => row.product.id.startsWith('cmd-market-')).length, 60);
  assert.ok(marketProducts.every(product => product.brand !== 'Pet Bowls'));
  assert.ok(marketProducts.every(product => catalogProducts.some(item => item.id === product.id)));
  assert.ok(marketProducts.every(product => seoProducts.some(item => item.id === product.id)));
  for (const product of marketProducts) {
    assert.ok(product.image.src.startsWith('https://img.catmandog.es/assets/market/2026-12-01/'));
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
  assert.match(spanish, /Por encargo/);
  assert.match(spanish, /Entrega en València en 24-48 horas/);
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
  assert.equal(approximate.length, 41);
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
