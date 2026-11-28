import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../data.js';
import { giftBoxDetail, normalizeGiftBoxState } from '../gift-box-ui.js';

const helpers = {
  language: 'es', products, productHref: id => `/producto/${id}`,
  escape: value => String(value), imageBlock: () => '', money: value => String(value), crumbs: () => ''
};

test('gift box starts ready and offers saleable 85 g Leonardo pouches as an optional change', () => {
  const product = products.find(item => item.id === 'cmd-gift-box-mix');
  const state = normalizeGiftBoxState('mixed');
  const ready = giftBoxDetail(product, state, helpers);
  assert.ok(ready.indexOf('giftbox-gallery') < ready.indexOf('giftbox-copy'));
  assert.ok(ready.indexOf('giftbox-price-line') < ready.indexOf('giftbox-builder'));
  assert.match(ready, /<details class="customer-product-details">/);
  assert.doesNotMatch(ready, /Vista previa|maqueta preliminar|abriremos los pedidos/);
  assert.equal((ready.match(/data-giftbox-edit=/g) || []).length, 4);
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
  const editing = giftBoxDetail(product, normalizeGiftBoxState('churu_only', { ...state, editField: 'flavors' }), helpers);
  assert.equal((editing.match(/data-giftbox-preset=/g) || []).length, 4);
  assert.equal((editing.match(/data-giftbox-count=/g) || []).length, 8);
  const changing = giftBoxDetail(product, normalizeGiftBoxState('churu_only', { tuna: 7, chicken: 6, cheese: 0, scallop: 0, editField: 'flavors' }), helpers);
  assert.match(changing, /Elegidos 13 de 12/);
  assert.match(changing, /exactamente 12 sticks/);
});
