import test from 'node:test';
import assert from 'node:assert/strict';
import { shopAvailability, listingAvailability, stockedListingVariant } from '../storefront-availability.js';
import { renderLiveBasket } from '../live-basket-ui.js';

const product = { id:'rc-sterilised' };
const normal = { saleStatus:'available', serverSourcingAvailability:'source_on_demand', pickupAvailable:false };
const pickup = { ...normal, pickupAvailable:true, serverSourcingAvailability:'on_hand' };
const special = { ...normal, saleStatus:'preorder' };
const off = { ...pickup, saleStatus:'unavailable' };

test('normal delivery is available regardless of sourcing, pickup belongs to a specific size', () => {
  for (const [language, word, hint] of [['ru','Доступно','Возможен самовывоз'],['es','Disponible','Recogida disponible'],['uk','Доступно','Можливий самовивіз']]) {
    assert.equal(shopAvailability(product, normal, language).label,word);
    assert.equal(shopAvailability(product, pickup, language).pickup,hint);
    assert.equal(listingAvailability(product, [pickup,normal], language).pickup,hint);
    assert.equal(listingAvailability(product, [normal,special], language).label,word);
    assert.equal(listingAvailability(product, [pickup], language).pickup,hint);
    assert.equal(shopAvailability(product, off, language).pickup,'');
    assert.equal(shopAvailability(product, off, language).status,'unavailable');
    assert.equal(shopAvailability(product, {sale_status:'available',pickup_available:true},language).pickup,hint);
  }
});

test('exceptional delivery has an explicit estimate or waits for confirmation', () => {
  assert.equal(shopAvailability(product,special).timing,'supplier');
  assert.equal(shopAvailability({id:'cats-atelier-test'},normal).timing,'atelier');
  assert.equal(shopAvailability({id:'yagu-7845778'},normal).status,'preorder');
  assert.equal(shopAvailability({id:'yagu-7845778'},pickup).status,'available');
  const html = renderLiveBasket({ products:[{ ...product, name:'Корм',variants:[{ ...special,id:'preorder1',label:'85 г',price:2,serverPriceConfirmed:true }] }],
    cart:[{productId:product.id,variantId:'preorder1',qty:1}],promo:null,escape:String,icon:()=>'',money:String,imageBlock:()=>'' });
  assert.match(html,/Срок уточним/);
  assert.doesNotMatch(html,/24-48|поставщик/);
});

test('Uniko links to free 6 L stock without changing the 18 L promise', () => {
  const small = {...pickup,id:'cat-litter-uniko-tofu-6l-pack'};
  const large = {...normal,id:'cat-litter-uniko-tofu-18l-pack'};
  const family = {id:'cat-litter-uniko-tofu',variants:[large,small],detailVariantId:large.id};
  assert.equal(stockedListingVariant(family),small);
  assert.equal(listingAvailability(family,[large]).pickup,'');
  for (const blocked of [off,special,{...pickup,serverAvailableForCart:false},{...pickup,storefrontRetired:true}])
    assert.equal(stockedListingVariant({...family,variants:[large,blocked]}),undefined);
});
