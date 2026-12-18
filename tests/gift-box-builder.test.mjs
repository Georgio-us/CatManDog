import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../data.js';
import { giftBoxDetail, giftBoxLanding, normalizeGiftBoxState, replaceGiftBoxFlavor } from '../gift-box-ui.js';
import { giftBoxProducts } from '../gift-box-products.js';

const helpers = {
  language: 'es', products, productHref: id => `/producto/${id}`,
  escape: value => String(value), imageBlock: () => '', money: value => String(value), crumbs: () => ''
};

test('gift landing shows both fillings before the customer opens a set', () => {
  const landing = giftBoxLanding(products, helpers);
  assert.match(landing, /mixed-house-and-contents-light-v4\.webp/);
  assert.match(landing, /churu-house-side-spill-light-v4\.webp/);
  assert.match(landing, /4 sticks Churu · 2 sobres · juguete/);
  assert.match(landing, /Surtido Churu/);
  assert.match(landing, /12 sticks · 4 sabores a elegir · juguete/);
  assert.match(landing, /Sobre 1.*Sobre 2.*Juguete/);
  assert.match(landing, /Atún.*Pollo.*Queso.*Vieira/);
  assert.equal((landing.match(/Elegir el contenido/g) || []).length, 2);
  assert.equal((landing.match(/class="giftbox-landing-preview-item"/g) || []).length, 9);
  for (const flavor of ['tuna', 'chicken', 'cheese', 'scallop']) {
    assert.match(landing, new RegExp(`churu-${flavor}-stick-gray-v2\\.webp`));
  }
  assert.doesNotMatch(landing, /churu-tuna-stick\.webp|churu-chicken-stick\.webp/);
  assert.match(giftBoxLanding(products, { ...helpers, language: 'ru' }), /Выбрать наполнение/);
  assert.match(giftBoxLanding(products, { ...helpers, language: 'uk' }), /Обрати наповнення/);
});

test('the default mixed set stays readable if the live catalog is unavailable', () => {
  const product = giftBoxProducts[0];
  const html = giftBoxDetail(product, normalizeGiftBoxState('mixed'), { ...helpers, products: giftBoxProducts });
  assert.match(html, /Leonardo Finest Selection Pure Chicken 85 g/);
  assert.match(html, /leonardo-wet-pure-chicken-85g-studio-20261128\.webp/);
  assert.doesNotMatch(html, /<strong>leonardo-wet-pure-chicken<\/strong>/);
});

test('gift box starts ready and offers saleable 85 g Leonardo pouches as an optional change', () => {
  const product = products.find(item => item.id === 'cmd-gift-box-mix');
  const state = normalizeGiftBoxState('mixed');
  const ready = giftBoxDetail(product, state, helpers);
  assert.ok(ready.indexOf('giftbox-gallery') < ready.indexOf('giftbox-copy'));
  assert.ok(ready.indexOf('giftbox-price-line') < ready.indexOf('giftbox-builder'));
  assert.match(ready, /<details class="customer-product-details">/);
  assert.doesNotMatch(ready, /Vista previa|maqueta preliminar|abriremos los pedidos/);
  assert.equal((ready.match(/data-giftbox-edit=/g) || []).length, 4);
  for (const [language, labels] of Object.entries({
    es: ['Cambiar sabor', 'Cambiar sobre', 'Cambiar juguete'],
    ru: ['Изменить вкус', 'Заменить пауч', 'Заменить игрушку'],
    uk: ['Змінити смак', 'Замінити пауч', 'Замінити іграшку']
  })) {
    const html = giftBoxDetail(product, state, { ...helpers, language });
    for (const label of labels) assert.ok(html.includes(`class="giftbox-edit-action">${label}`));
  }
  assert.equal((ready.match(/data-giftbox-choice=/g) || []).length, 0);
  assert.doesNotMatch(ready, /giftbox-step-number/);

  const wet = giftBoxDetail(product, normalizeGiftBoxState('mixed', { ...state, editField: 'wetOne' }), helpers);
  assert.equal((wet.match(/data-giftbox-choice="wetOne"/g) || []).length, 21);
  for (const name of ['Kitten en gelatina', 'Kitten en salsa', 'Persian paté']) assert.match(wet, new RegExp(name));
  for (const name of ['Leonardo Finest Selection Rabbit & Cranberries', 'Leonardo Finest Selection Duck & Cheese', 'Leonardo Finest Selection Pure Chicken']) assert.ok(wet.includes(name));

  const churu = giftBoxDetail(product, normalizeGiftBoxState('mixed', { ...state, editField: 'churu' }), helpers);
  assert.equal((churu.match(/data-giftbox-choice="churu"/g) || []).length, 4);
});

test('12 stick set starts as a complete mix and exposes four flavors and one-tap presets', () => {
  const product = products.find(item => item.id === 'cmd-gift-box-churu-12');
  const state = normalizeGiftBoxState('churu_only');
  assert.equal(state.tuna + state.chicken + state.cheese + state.scallop, 12);
  const ready = giftBoxDetail(product, state, helpers);
  assert.doesNotMatch(ready, /data-giftbox-count=/);
  assert.deepEqual([...ready.matchAll(/class="giftbox-component-head" data-giftbox-edit="([^"]+)"/g)]
    .map(match => match[1]), ['flavor-tuna', 'flavor-chicken', 'toy']);
  assert.doesNotMatch(ready, /giftbox-selection-items|Sabores del set/);
  const flavorEditing = giftBoxDetail(product,
    normalizeGiftBoxState('churu_only', { ...state, editField: 'flavor-tuna' }), helpers);
  assert.equal((flavorEditing.match(/data-giftbox-choice="flavor-tuna"/g) || []).length, 4);
  const changedFlavor = replaceGiftBoxFlavor({ ...state, toy:'fish' }, 'tuna', 'scallop');
  assert.equal(changedFlavor.tuna, 0);
  assert.equal(changedFlavor.scallop, 6);
  assert.equal(changedFlavor.chicken, 6);
  assert.equal(changedFlavor.toy, 'fish');
  assert.equal(replaceGiftBoxFlavor(state, 'tuna', 'chicken').chicken, 12);
  for (const [language, action, toy] of [
    ['es', 'Cambiar sabor', '1 ratón Duvo+'],
    ['ru', 'Изменить вкус', '1 мышка Duvo+'],
    ['uk', 'Змінити смак', '1 мишка Duvo+']
  ]) {
    const html = giftBoxDetail(product, state, { ...helpers, language });
    assert.ok(html.includes(`class="giftbox-edit-action">${action}`));
    assert.ok(html.includes(toy));
  }
  const editing = giftBoxDetail(product, normalizeGiftBoxState('churu_only', { ...state, editField: 'flavors' }), helpers);
  assert.equal((editing.match(/data-giftbox-preset=/g) || []).length, 4);
  assert.equal((editing.match(/data-giftbox-count=/g) || []).length, 8);
  assert.match(editing, /1 ratón Duvo\+/);
  const toyEditing = giftBoxDetail(product, normalizeGiftBoxState('churu_only', { ...state, toy:'fish', editField:'toy' }), helpers);
  assert.equal((toyEditing.match(/data-giftbox-choice="toy"/g) || []).length, 3);
  assert.match(toyEditing, /data-giftbox-value="fish" aria-pressed="true"/);
  assert.match(toyEditing, /giftbox-purchase-actions/);
  const changing = giftBoxDetail(product, normalizeGiftBoxState('churu_only', { tuna: 7, chicken: 6, cheese: 0, scallop: 0, editField: 'flavors' }), helpers);
  assert.match(changing, /Elegidos 13 de 12/);
  assert.match(changing, /exactamente 12 sticks/);
});

test('late store and product scores stay below both gift builders and still open reviews', async t => {
  const {JSDOM} = await import('jsdom');
  const {loadProductReviews} = await import('../product-reviews.js');
  t.mock.method(globalThis, 'fetch', async () => ({ok:true,
    json:async()=>({count:1,average:5,reviews:[{name:'Test',rating:5}]})}));
  for (const product of giftBoxProducts) {
    const html = giftBoxDetail(product, normalizeGiftBoxState(product.giftBoxType), helpers);
    const dom = new JSDOM(`<main>${html}<div data-store-reviews></div><div data-product-reviews="${product.id}"></div></main>`);
    const main = dom.window.document.querySelector('main');
    dom.window.HTMLElement.prototype.scrollIntoView = () => {};
    await loadProductReviews(main,'es');
    const scores = main.querySelectorAll('.review-summaries button');
    assert.equal(scores.length,2);
    assert.ok(main.querySelector('.giftbox-purchase-actions').compareDocumentPosition(scores[0]) & 4);
    scores[0].click();
    assert.equal(dom.window.document.activeElement, main.querySelector('[data-store-reviews] h2'));
    dom.window.close();
  }
});
