import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { products } from '../data.js';
import { launchHeyboPetProducts } from '../launch-heybopet-products.js';
import { translateFor } from '../locale.js';
import { storeSearch } from '../catalog-listing.js';
import { completions, giftSearch } from '../search-completions.js';

const queries = JSON.parse(readFileSync(new URL('search-queries.json',import.meta.url)));
const catalog = [...products.filter(p=>!p.catalogHidden && !p.id.startsWith('heybopet-')), ...launchHeyboPetProducts];
const search = lang => storeSearch(catalog, text=>translateFor(text, lang), lang);

for (const [lang, groups] of Object.entries(queries)) {
  test('storefront search audit / ' + lang, () => {
    const lookup = search(lang);
    for (const [kind, phrases] of Object.entries(groups)) {
      for (const q of phrases) {
        if (kind === 'gift') {
          assert.match(giftSearch(q,lang).href, /^\/regalos/);
          continue;
        }
        const hits = lookup(q);
        if (kind === 'noExactMatch') {
          assert.equal(hits.length,0,q);
          continue;
        }
        assert.ok(hits.length, q);
        const {product,group,title} = hits[0].entry;
        if (kind === 'food') assert.equal(product.category,'Корм',q);
        else if (['royal','acana','orijen','churu'].includes(kind)) assert.ok(title.toLowerCase().includes(kind),q);
        else if (kind === 'filters') assert.match(title,/фильтр|filtro/i,q);
        else if (kind !== 'match') assert.equal(group,kind,q);
        if (kind === 'drinkers') assert.ok(hits.every(hit=>!/фильтр|фільтр|filtro/i.test(hit.entry.title)),q);
        if (hits.some(hit=>hit.variant.available)) assert.ok(hits[0].variant.available,q);
      }
    }
  });
}

test('typeahead keeps results while typing and offers localized paths',()=>{
  const lookup = search('ru');
  for(const name of ['роял канин','акана','royal canin sterilised']) {
    for(let i=2;i<=name.length;i++) assert.ok(lookup(name.slice(0,i)).length,name.slice(0,i));
  }
  assert.deepEqual(completions('кор','ru',()=>true).slice(0,2),['Корм для кошек','Корм для собак']);
  assert.deepEqual(completions('кор','ru',()=>false),[]);
  assert.equal(giftSearch('подарки для кота','ru').href,'/regalos#gatos');
  assert.equal(giftSearch('подарункові набори','uk').href,'/regalos');
  assert.equal(giftSearch('sets de regalo para perros','es').href,'/regalos#perros');
});

test('same intent returns the same SKU set, including units, pet inflection and budget',()=>{
  const lookup=search('ru');
  const ids = q => lookup(q).map(hit=>hit.variant.sku.id);
  for(const [a,b] of [['поилки','поилка'],['сушка для кошек','сухой корм для кошек'],
    ['кошачий корм','корм для кота'],['роял канин стерилайзд 2000 г','Royal Canin Sterilised 2 kg'],
    ['акана 1.8 кг','акана 1800 г'],['тофу 18 литров','тофу 18 л'],
    ['корм для кошек с курицей','корм для кошек курица']]) assert.deepEqual(ids(a),ids(b),a);
  assert.ok(lookup('корм для кошек до 10 евро').every(hit=>hit.variant.sku.price<=10));
  assert.match(lookup('беспроводная поилка')[0].entry.title,/Heybo/i);
  assert.match(lookup('акана тунец')[0].entry.title,/Tuna/i);
  assert.match(lookup('автокормушка')[0].entry.title,/таймер/i);
});
