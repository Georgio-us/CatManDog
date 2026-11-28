import test from 'node:test';
import assert from 'node:assert/strict';
import { basketGroups, renderLiveBasket } from '../live-basket-ui.js';
import { giftBoxProducts } from '../gift-box-products.js';

const product = {
  id: 'food', name: 'Корм для кошек', variants: [
    { id: 'food-small', label: '400 г', price: 5.09, priceStatus: 'confirmed',
      serverPriceConfirmed: true, serverAvailableForCart: true, serverAvailabilityStatus: 'on_hand' },
    { id: 'food-large', label: '4 кг', price: 36.31, priceStatus: 'confirmed',
      serverPriceConfirmed: true, serverAvailableForCart: true, serverAvailabilityStatus: 'source_on_demand' },
    { id: 'food-pending', label: '10 кг', price: 74.99, priceStatus: 'temporary',
      serverPriceConfirmed: false, serverAvailableForCart: false, serverAvailabilityStatus: 'pending' }
  ]
};
const cart = ['food-small', 'food-large'].map(variantId => ({ id: 'food', productId: 'food', variantId, qty: 1 }));
const helpers = { products: [product], promo: null, escape: String, icon: () => '<svg></svg>',
  money: value => `${value.toFixed(2)} €`, imageBlock: () => '<div></div>' };

test('Cat’s Atelier shelf shows its preorder estimate in each language', () => {
  const shelf = { ...product, id: 'cats-atelier-sh-w-f75-g', name: 'Window shelf' };
  const shelfCart = [{ id: shelf.id, productId: shelf.id, variantId: 'food-large', qty: 1 }];
  for (const [language, phrase] of [
    ['ru', '4-6 рабочих дней'], ['es', '4 a 6 días laborables'], ['uk', '4-6 робочих днів']
  ]) {
    const html = renderLiveBasket({ ...helpers, products: [shelf], cart: shelfCart, language });
    assert.match(html, new RegExp(phrase));
    assert.doesNotMatch(html, /Доставка за 24-48 часов/);
  }
});

test('real basket uses server availability and defers delivery cost until the address is chosen', () => {
  assert.equal(basketGroups(cart, [product]).stock.length, 1);
  const one = renderLiveBasket({ ...helpers, cart, grouping: 'together' });
  assert.doesNotMatch(one, /Один заказ - одна доставка|Два заказа/);
  assert.match(one, /Валенсия: 24-48 часов/);
  assert.match(one, /материк: 2-4 дня · острова, Сеута и Мелилья: 2-10 рабочих дней/);
  assert.match(one, /После выбора адреса/);
  assert.match(one, /Испании - от 99 €/);
  assert.doesNotMatch(one, /45\.39 €/);
  const separate = renderLiveBasket({ ...helpers, cart, grouping: 'separate', allowSplit: true });
  assert.match(separate, /data-live-checkout-group="stock"/);
  assert.match(separate, /Стоимость каждой доставки покажем при оформлении/);
  assert.doesNotMatch(separate, /49\.38 €/);
  assert.match(separate, /Сначала оформите товары с обычной доставкой/);
  assert.match(separate, /Заказ 1 - обычная доставка/);
  assert.match(separate, /Заказ 2 - под заказ/);
});

test('unconfirmed availability cannot appear as stock or enter checkout', () => {
  const pendingCart = [{ id: 'food', productId: 'food', variantId: 'food-pending', qty: 1 }];
  const html = renderLiveBasket({ ...helpers, cart: pendingCart, grouping: 'together' });
  assert.match(html, /Недоступно/);
  assert.match(html, /id="checkout"[^>]*disabled/);
  assert.doesNotMatch(html, /Товары в наличии/);
  assert.match(html, /74\.99 €/);
});

test('an accepted QR code remains visible when the basket total is still unknown', () => {
  const pendingCart = [{ id: 'food', productId: 'food', variantId: 'food-pending', qty: 1 }];
  const html = renderLiveBasket({ ...helpers, cart: pendingCart, grouping: 'together',
    promo: { code: 'CMD10-D8E2EYWE', percent: 10 } });
  assert.match(html, /CMD10-D8E2EYWE/);
  assert.match(html, /Промокод принят - скидка 10% будет учтена/);
  assert.match(html, /Итог уточняется/);
});

test('supplier-linked SKU keeps its retail price in the basket but cannot check out yet', () => {
  const pendingSale = { ...product.variants[0], priceStatus: 'temporary',
    serverPriceConfirmed: false, serverSourcingAvailability: 'on_hand' };
  const linkedProduct = { ...product, variants: [pendingSale] };
  const html = renderLiveBasket({ ...helpers, products: [linkedProduct],
    cart: [{ id: 'food', productId: 'food', variantId: 'food-small', qty: 1 }], grouping: 'together' });
  assert.match(html, /Доступно к заказу/);
  assert.match(html, /5\.09 €/);
  assert.match(html, /id="checkout"[^>]*disabled/);
  assert.doesNotMatch(html, /Демонстрационная цена/);
});

test('basket does not describe a fixed displayed price as merely indicative', () => {
  const previewSku = { ...product.variants[0], saleStatus:'available',
    serverPriceConfirmed:false, priceStatus:'temporary' };
  const html = renderLiveBasket({ ...helpers, products:[{ ...product, variants:[previewSku] }],
    cart:[{ id:'food', productId:'food', variantId:'food-small', qty:1 }], grouping:'together' });
  assert.match(html, /id="checkout"[^>]*disabled/);
  assert.doesNotMatch(html, /оплата откроется после подтверждения цен/);
});


test('configured gift boxes show the active language even with legacy Spanish cart labels', () => {
  for (const gift of giftBoxProducts) {
    const item = { productId: gift.id, variantId: gift.id, qty: 1,
      size: gift.localized.es.cartLabel, configuration: {} };
    for (const language of ['es', 'ru', 'uk']) {
      const html = renderLiveBasket({ ...helpers, products: [gift], cart: [item], language });
      assert.ok(html.includes(gift.localized[language].name), language);
      assert.ok(html.includes(gift.localized[language].cartLabel), language);
      if (language !== 'es') {
        assert.ok(!html.includes(gift.localized.es.name));
        assert.ok(!html.includes(gift.localized.es.cartLabel));
      }
    }
  }
});
