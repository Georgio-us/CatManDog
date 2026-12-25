import test from 'node:test';
import assert from 'node:assert/strict';
import { recurringKey, draftAfterQuickAdd, recurringChoiceFromCart } from '../recurring-cart.js';
import { catalogGroup, categoryKey } from '../catalog-listing.js';
import { homeGroupForProduct } from '../home-catalog.js';
import { quickBasketMatches } from '../quick-basket-search.js';

const first = { id: 'food', variantId: 'small', qty: 1 };
const second = { ...first, variantId: 'large' };
const cart = [first, second];
const start = () => draftAfterQuickAdd(null, [first], recurringKey(first), false);

test('a saved opt-out survives a new quick basket variant', () => {
  const draft = start();
  assert.equal(draft.enabled, true);
  assert.deepEqual(draft.items, [recurringKey(first)]);
  const off = { ...draft, enabled: false, cadenceWeeks: 6, nextDate: '2030-01-03' };
  const after = draftAfterQuickAdd(JSON.parse(JSON.stringify(off)), cart, recurringKey(second), false);
  assert.deepEqual(after, off);
  assert.equal(recurringChoiceFromCart(after, cart), null);
});

test('adding more of an excluded variant preserves its exclusion', () => {
  const both = draftAfterQuickAdd(start(), cart, recurringKey(second), false);
  assert.deepEqual(both.items, cart.map(recurringKey));
  const partial = { ...both, items: [recurringKey(second)] };
  const more = [{ ...first, qty: 2 }, second];
  const after = draftAfterQuickAdd(partial, more, recurringKey(first), true);
  assert.deepEqual(recurringChoiceFromCart(after, more).items, [
    { productId: 'food', variantId: 'large', qty: 1 }
  ]);
});

test('tray accessories and Dentalife have consistent shelf and catalog groups', () => {
  for (const id of ['014','015','016','023','048','tc-2b64c192f5']) {
    const snack = id.startsWith('tc-');
    const product = { id: snack ? id : 'cmd-market-' + id, category: 'Уход' };
    assert.equal(categoryKey(product), snack ? 'Лакомства' : 'Наполнитель');
    assert.equal(catalogGroup(product), snack ? 'treats' : 'trays');
    assert.equal(homeGroupForProduct(product), catalogGroup(product));
  }
});

test('category fallback respects pet, availability and the original selection', () => {
  const treat = { pet: 'cat', category: 'Лакомства', price: 2, name: 'Churu' };
  const dry = { ...treat, category: 'Корм', foodType: 'dry', name: 'Food' };
  const products = [dry, treat, { ...treat, pet: 'dog' }, { ...treat, saleStatus: 'unavailable' },
    { ...treat, category: 'Уход' }];
  const run = query => quickBasketMatches(products, {
    pet: 'cat', group: 'dry-food', groups: ['dry-food','treats'], query,
    search: (list, q) => list.filter(p => p.name.includes(q))
      .map(product => ({ entry: { product }, variant: { sku: product, available: true } }))
  });
  assert.deepEqual(run('Churu'), { group: 'treats', outside: true, matches: [[treat, treat]] });
  assert.deepEqual(run(''), { group: 'dry-food', selected: [dry] });
  assert.deepEqual(run('Food'), { group: 'dry-food', matches: [[dry, dry]] });
  assert.deepEqual(run('missing').matches, []);
});
