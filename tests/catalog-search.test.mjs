import assert from 'node:assert/strict';
import test from 'node:test';
import { searchCatalog, foodCategoryForQuery, matchesFoodCategory } from '../catalog-search.js';

const royalCanin = {
  title: 'Royal Canin Sterilised 37',
  brand: 'Royal Canin',
  details: 'Pienso para gatos',
  variants: [
    { label: '4 кг', available: true },
    { label: '2 кг', available: true },
  ],
};
const churu = {
  title: 'Churu - atún',
  brand: 'Churu',
  details: 'Premios',
  variants: [{ label: '4 × 14 g', available: true }],
};
const entries = [royalCanin, churu];

test('search chooses the exact variant across localized units', () => {
  for (const query of ['Royal Canin Sterilised 2 kg', 'Royal Canin Sterilised 2kg', 'Royal Canin Sterilised 2 кг']) {
    assert.equal(searchCatalog(entries, query)[0]?.variant.label, '2 кг');
  }
  assert.equal(searchCatalog(entries, 'Royal Canin Sterilised 3 kg').length, 0);
});

test('search handles accents and one typo', () => {
  assert.equal(searchCatalog(entries, 'Churu atun')[0]?.entry, churu);
  assert.equal(searchCatalog(entries, 'Ryal Canin Sterilised')[0]?.entry, royalCanin);
});

test('related products are explicitly marked and exclude unavailable options', () => {
  const [hit] = searchCatalog(entries, 'Royal Canin Sterilised 5 kg', { alternatives: true });
  assert.equal(hit.entry, royalCanin);
  assert.equal(hit.alternative, true);
  assert.deepEqual(searchCatalog(entries, 'xyz', { alternatives: true }), []);
});

test('generic food searches resolve to the corresponding catalog category', () => {
  assert.equal(foodCategoryForQuery('корм'), 'all');
  assert.equal(foodCategoryForQuery('мокрый корм'), 'wet');
  assert.equal(foodCategoryForQuery('Сухой  корм'), 'dry');
  assert.equal(foodCategoryForQuery('Comida húmeda'), 'wet');
  assert.equal(foodCategoryForQuery('вологий корм'), 'wet');
  assert.equal(foodCategoryForQuery('Leonardo сухой корм'), null);
  assert.equal(matchesFoodCategory({ category: 'Корм', foodType: 'dry' }, 'dry'), true);
  assert.equal(matchesFoodCategory({ category: 'Корм', foodType: 'wet' }, 'dry'), false);
  assert.equal(matchesFoodCategory({ category: 'Аксессуары' }, 'all'), false);
});

test('localized queries respect species and category for results and suggestions', () => {
  const cat = { ...royalCanin, product: { pet:'cat', category:'Корм', foodType:'dry' } };
  const dog = { ...cat, product: { ...cat.product, pet:'dog' } };
  const litter = { ...cat, title:'Uniko tofu', product: { pet:'cat', category:'Наполнитель' } };
  const entries = [dog, litter, cat];
  for (const q of ['корм для стерилизованного кота','корм для стерилизованной кошки',
    'корм для стерилизованных котов','корм для стерилізованих кішок',
    'корм для стерилізованого кота','pienso para gata esterilizada','pienso para gatos esterilizados']) {
    assert.deepEqual(searchCatalog(entries, q).map(hit => hit.entry), [cat], q);
  }
  for (const q of ['наполнитель для кота','наповнювач для котів','arena para gatos']) {
    assert.deepEqual(searchCatalog(entries, q).map(hit => hit.entry), [litter]);
  }
  assert.deepEqual(searchCatalog(entries,'наполнитель для собак', {alternatives:true}), []);
  assert.deepEqual(searchCatalog(entries,'корм для кота роял канин 5 кг',{alternatives:true}).map(hit=>hit.entry), [cat]);
  assert.equal(searchCatalog(entries, 'роял канін для кота 2 кг')[0].variant.label,'2 кг');
  for (const q of ['роял канин стерилайзд 2 кг', 'роял канін стерілайзд 2 кг']) {
    assert.equal(searchCatalog(entries, q)[0]?.variant.label, '2 кг');
  }
  assert.equal(searchCatalog([churu], 'чуру')[0].entry,churu);
});
