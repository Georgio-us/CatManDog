import test from 'node:test';
import assert from 'node:assert/strict';
import { restoreQuantity, saveQuantity, transferQuantity } from '../product-quantity.js';
import { accessoryDetail } from '../accessory-ui.js';

function tab() {
  const values = new Map();
  return {
    history: { state: { storefrontSource: 'catalog' }, replaceState(state) { this.state = state; } },
    sessionStorage: { setItem: values.set.bind(values), getItem: values.get.bind(values), removeItem: values.delete.bind(values) }
  };
}

test('returning to a product restores its quantity only in the same history entry and SKU', () => {
  const browser = tab();
  saveQuantity('18l', 2, browser);
  assert.equal(browser.history.state.storefrontSource, 'catalog');
  assert.equal(restoreQuantity('18l', 'ru', browser), 2);
  assert.equal(restoreQuantity('6l', 'ru', browser), 1);
  browser.history.state = null;
  assert.equal(restoreQuantity('18l', 'ru', browser), 1);
});

test('changing language transfers quantity once and respects variant boundaries', () => {
  const browser = tab();
  saveQuantity('18l', 2, browser);
  transferQuantity('es', browser);
  browser.history.state = null;
  assert.equal(restoreQuantity('18l', 'es', browser), 2);
  browser.history.state = null;
  assert.equal(restoreQuantity('18l', 'es', browser), 1);
  saveQuantity('18l', 4, browser);
  transferQuantity('uk', browser);
  browser.history.state = null;
  assert.equal(restoreQuantity('6l', 'uk', browser), 1);
});

test('a single fountain without options has no empty variant label or repeated price caption', () => {
  const product = { id: 'fountain', name: 'Fountain', price: 46.67, saleStatus: 'available', sizes: [] };
  const blank = () => '';
  for (const language of ['ru','uk','es']) {
    const html = accessoryDetail(product, { language, quantity: 2, crumbs: blank, imageBlock: blank, escape: String,
      icon: blank, favorites: [], goodTogether: blank, money: String });
    assert.doesNotMatch(html, /class="size-label"/);
    assert.equal(html.match(/Цена товара/g)?.length, 1);
    assert.match(html, /id="detail-qty">2</);
    assert.ok(html.includes({ru:'Условия доставки и возврата',uk:'Умови доставки та повернення',es:'Envíos y devoluciones'}[language]));
  }
});
