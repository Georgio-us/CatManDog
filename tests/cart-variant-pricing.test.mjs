import test from 'node:test';
import assert from 'node:assert/strict';

import { catalogProducts } from '../data.js';
import { accessoryDetail } from '../accessory-ui.js';
import { matchesHomePrice } from '../home-catalog.js';
import { catalogPrice, cartSku, normalizeCart, sameCartSku, storefrontPrice } from '../variants.js';

const family = catalogProducts.find(product => product.id === 'rc-sterilised');
const euro = amount => `${amount.toFixed(2)} €`;

test('catalogue range and selected variant use storefront prices', () => {
  assert.deepEqual([catalogPrice(family).min, catalogPrice(family).max], [5.09, 74.99]);
  const selected = family.variants.find(variant => variant.id === 'rc-sterilised-4000g');
  assert.equal(storefrontPrice(selected), 36.31);
  assert.equal(matchesHomePrice(family, 28), true); // 400 g is available below this limit
  const twoKgOnly = { variants: [family.variants.find(variant => variant.id === 'rc-sterilised-2000g')] };
  assert.equal(matchesHomePrice(twoKgOnly, 28), false); // A lower competitor offer must not pass the storefront filter
});

test('product detail shows the chosen price without internal retail research', () => {
  globalThis.location = { hostname: 'localhost' };
  const html = accessoryDetail(family, {
    crumbs: () => '', imageBlock: () => '', escape: String, icon: () => '',
    favorites: [], goodTogether: () => '', money: euro, variantId: 'rc-sterilised-4000g'
  });
  assert.match(html, /Фасовка: 4 кг|Вес: 4 кг|Вариант: 4 кг/);
  assert.match(html, /<div class="detail-price">36\.31 €<\/div>/);
  assert.doesNotMatch(html, /Precios observados en otras tiendas|Цены в изученных магазинах|Карточка поставщика|Исходное фото/);
  assert.match(html, /<details class="customer-product-details">/);
  assert.doesNotMatch(html, /<details[^>]* open/);
  assert.doesNotMatch(html, /<div class="detail-price">36\.31 € - 36\.49 €<\/div>/);
});

test('Churu page keeps format information without supplier links or duplicated sections', () => {
  const churu = catalogProducts.find(product => product.id === 'tc-4e50c58957');
  const html = accessoryDetail(churu, {
    crumbs: () => '', imageBlock: () => '', escape: String, icon: () => '<svg></svg>',
    favorites: [], goodTogether: () => '', money: euro,
    variantId: 'tc-4e50c58957-carton48'
  });
  assert.match(html, /В коробе 12 закрытых пачек/);
  assert.match(html, /Транспортная коробка на изображении показана условно/);
  assert.equal((html.match(/<details/g) || []).length, 1);
  assert.doesNotMatch(html, /<details[^>]* open|Информация о товаре|Исходное фото|Источник товара|Карточка поставщика|Цены в изученных магазинах/);
});

test('Sterilised 37 keeps its retail price when supplier availability changes', () => {
  globalThis.location = { hostname: 'localhost' };
  const product = structuredClone(family);
  const states = ['on_hand', 'on_hand', 'source_on_demand', 'unavailable'];
  for (const [index, variant] of product.variants.entries()) {
    variant.serverAvailabilityStatus = states[index];
    variant.serverSourcingAvailability = states[index];
    variant.availabilityStatus = states[index];
    variant.serverPriceConfirmed = index !== 2;
    variant.serverSourceOrderable = true;
  }
  const helpers = {
    crumbs: () => '', imageBlock: () => '', escape: String, icon: () => '',
    favorites: [], goodTogether: () => '', money: euro, language: 'ru'
  };
  const stock = accessoryDetail(product, { ...helpers, variantId: product.variants[0].id });
  assert.match(stock, /400 г<\/strong><small data-no-translate>Обычная доставка<\/small><\/a>/);
  assert.match(stock, /4 кг<\/strong><small data-no-translate>Обычная доставка<\/small><\/a>/);
  assert.match(stock, /10 кг<\/strong><small data-no-translate>Недоступно<\/small>/);
  assert.match(stock, /data-buy="rc-sterilised"[^>]*>Добавить в корзину/);

  const unconfirmed = accessoryDetail(product, { ...helpers, variantId: product.variants[2].id });
  assert.match(unconfirmed, /<div class="detail-price">36\.31 €<\/div>/);
  assert.doesNotMatch(unconfirmed, /Демонстрационная цена/);
  assert.match(unconfirmed, /data-buy="rc-sterilised"[^>]*>Заказать с доставкой/);
  assert.doesNotMatch(unconfirmed, /Цены в изученных магазинах|Precios observados en otras tiendas|Розничный ориентир/);
});

test('Spanish detail distinguishes free stock from orderable supplier inventory', () => {
  const product = structuredClone(family);
  Object.assign(product.variants[0], { saleStatus: 'available', pickupAvailable: true,
    serverSourcingAvailability: 'on_hand' });
  Object.assign(product.variants[1], { saleStatus: 'available', pickupAvailable: false,
    serverSourcingAvailability: 'source_on_demand' });
  const html = accessoryDetail(product, {
    crumbs: () => '', imageBlock: () => '', escape: String, icon: () => '',
    favorites: [], goodTogether: () => '', money: euro, language: 'es',
    variantId: product.variants[0].id
  });
  assert.match(html, /En stock.*17:00/u);
  assert.doesNotMatch(html, /Por encargo|proveedor/u);
  assert.match(html, /400 г<\/strong><small data-no-translate>En stock<\/small><\/a>/u);
  assert.match(html, /2 кг<\/strong><small data-no-translate>Entrega estándar<\/small><\/a>/u);
  assert.doesNotMatch(html, /Recogida disponible|>Disponible</u);
});

test('cart keeps distinct variants and an exact unit price', () => {
  const items = normalizeCart([
    { productId: family.id, variantId: 'rc-sterilised-4000g', size: '4 кг', qty: 2 },
    { productId: family.id, variantId: 'rc-sterilised-2000g', size: '2 кг', qty: 1 }
  ], catalogProducts);
  assert.equal(items[0].variantLabel, '4 кг');
  assert.equal(items[0].variantId, 'rc-sterilised-4000g');
  assert.equal(storefrontPrice(cartSku(items[0], catalogProducts)) * items[0].qty, 72.62);
  assert.equal(sameCartSku(items[0], items[1]), false);
});

test('legacy cart without a known pack never silently chooses a default', () => {
  const [unresolved] = normalizeCart([{ productId: family.id, size: '', qty: 1 }], catalogProducts);
  assert.equal(unresolved.needsVariantSelection, true);
  assert.equal(cartSku(unresolved, catalogProducts), null);
  const [known] = normalizeCart([{ productId: family.id, size: '4 кг', qty: 1 }], catalogProducts);
  assert.equal(known.variantId, 'rc-sterilised-4000g');
});
