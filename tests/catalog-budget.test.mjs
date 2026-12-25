import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCatalog } from '../catalog-listing.js';
import { homePriceVariant } from '../home-catalog.js';

test('a budget links to a purchasable matching pack on both shelves', () => {
  const product = { id:'sample', name:'Ownat', brand:'Ownat', pet:'cat', category:'Корм', defaultVariantId:'large',
    variants:[{id:'large',label:'1,5 кг',price:6.69},{id:'missing',label:'100 г',price:1,saleStatus:'unavailable'},
      {id:'small',label:'400 г',price:2.29}] };
  assert.equal(homePriceVariant(product,3).id,'small');
  for (const limit of [3,Infinity]) {
    const matchedVariants = new Map();
    const search = q => filterCatalog([product], new URLSearchParams({q,...(limit === Infinity ? {maxPrice:'3'} : {})}),
      {translate:s=>s,language:'ru-RU',priceLimit:limit,matchedVariants});
    for (const q of ['', 'Ownat','корм','Ownat 400 г']) {
      matchedVariants.clear();
      assert.equal(search(q).length,1);
      assert.equal(matchedVariants.get(product.id).id,'small');
    }
    assert.deepEqual(search('Ownat 1,5 кг'),[]);
  }
});
