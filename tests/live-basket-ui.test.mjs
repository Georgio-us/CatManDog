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
    ['ru', 'Срок согласуем'], ['es', 'Plazo por confirmar'], ['uk', 'Строк узгодимо']
  ]) {
    const html = renderLiveBasket({ ...helpers, products: [shelf], cart: shelfCart, language });
    assert.match(html, new RegExp(phrase));
    assert.doesNotMatch(html, /Доставка за 24-48 часов/);
  }
});

test('real basket uses server availability and previews both zones before the address is chosen', () => {
  assert.equal(basketGroups(cart, [product]).stock.length, 1);
  const one = renderLiveBasket({ ...helpers, cart, grouping: 'together' });
  assert.doesNotMatch(one, /Один заказ - одна доставка|Два заказа/);
  assert.match(one, /Валенсия.*2–3 рабочих дня/);
  assert.match(one, /Доставка по Испании.*2–5 рабочих дней/);
  assert.match(one, /После выбора адреса/);
  assert.match(one, /Доставка по Испании.*9\.99 €/);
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
  assert.match(html, /Доступно/);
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

test('actual stock uses Madrid cutoff, unknown quantity cannot promise today', () => {
  const view = (qty,now,readyIds) => renderLiveBasket({...helpers,cart:[{...cart[0],qty}],now:new Date(now),readyIds});
  const early = '2026-12-23T15:59:00Z';
  assert.match(view(1,early),/Сегодня при заказе до 17:00/);
  assert.match(view(1,'2026-12-23T16:00:00Z'),/Завтра/);
  assert.match(view(2,early),/Уточним срок/);
  assert.match(view(2,early,new Set()),/2–3 рабочих дня/);
  assert.match(view(2,early,new Set(['food-small'])),/Сегодня при заказе/);
});

test('weight bands, mixed shipment, discount threshold and free shipping', () => {
  const view = (qty,promo) => renderLiveBasket({...helpers,cart:[{...cart[1],qty}],promo});
  assert.match(view(5),/9\.99 €/);
  assert.match(view(8),/14\.99 €/);
  assert.match(view(9,{freeShipping:true}),/До 32 кг/);
  assert.match(view(3),/Валенсия.*Бесплатно/);
  assert.match(view(3,{percent:10}),/Валенсия.*4\.99 €/);
  assert.match(view(1,{freeShipping:true}),/Доставка по Испании.*Бесплатно/);
  assert.match(renderLiveBasket({...helpers,cart}),/Отправим всё вместе.*4 кг/);
});

test('links to an in-stock alternative without changing selected variant', () => {
  const items = structuredClone(product);
  items.category='Корм';
  items.variants[0].pickupAvailable = true;
  const html = renderLiveBasket({...helpers,products:[items],cart:[cart[1]]});
  assert.match(html,/class="pack-choice"[^]*?href="[^"]*variant=food-small/);
  assert.match(html,/variant=food-large/);
});
