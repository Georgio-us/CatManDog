import test from 'node:test';
import assert from 'node:assert/strict';
import { giftBoxSelection, sameCartConfiguration } from '../gift-box-configuration.js';
import { giftBoxQuantity, giftBoxRemaining } from '../server/gift-box-stock.js';
import { priceQuote } from '../server/pricing.js';
import { seoProducts } from '../seo-products.js';
import { seoDocument, serveMerchantFeed } from '../server/seo.js';

const row = { variant_id:'cmd-gift-box-churu-12',product_id:'cmd-gift-box-churu-12',
  label:'1 set',name:'Casita Churu',sale_status:'available',availability:'source_on_demand',
  source_orderable:true,price_confirmed:true,price_override_cents:1499,
  source_price_cents:1499 };

test('Churu set saves the exact 12-stick mix and rejects missing or invalid quantities', () => {
  const configuration = { tuna:3, chicken:3, cheese:3, scallop:3 };
  const quote = priceQuote([{productId:row.product_id,variantId:row.variant_id,qty:1,configuration}], [row]);
  assert.equal(quote.orderable,true);
  assert.equal(quote.subtotalCents,1499);
  assert.deepEqual(quote.items[0].configuration,{...configuration, toy:'mice'});
  assert.equal(sameCartConfiguration(row.product_id, configuration, {toy:'mice', ...configuration}), true);
  assert.equal(sameCartConfiguration(row.product_id, configuration, {...configuration, toy:'fish'}), false);
  const fishQuote = priceQuote([{productId:row.product_id,variantId:row.variant_id,qty:1,
    configuration:{...configuration,toy:'fish'}}], [row]);
  assert.equal(fishQuote.items[0].configuration.toy, 'fish');
  assert.match(fishQuote.items[0].variantLabel, /1 pez Duvo\+/);
  assert.throws(() => giftBoxSelection(row.product_id, {...configuration, toy:'unknown'}), /наполнение/);
  assert.match(quote.items[0].variantLabel,/tuna 3.*1 ratón Duvo\+/u);
  assert.throws(() => priceQuote([{productId:row.product_id,variantId:row.variant_id,qty:1,
    configuration:{...configuration,scallop:2}}], [row]), /наполнение/);
  assert.throws(() => giftBoxSelection(row.product_id, null), /наполнение/);
});

test('mixed set accepts two selectable pouches and one toy only', () => {
  const selected = giftBoxSelection('cmd-gift-box-mix', {churu:'tuna',
    wetOne:'leonardo-wet-rabbit',wetTwo:'persianPate',toy:'mice'});
  assert.equal(selected.options.wetTwo,'persianPate');
  assert.throws(() => giftBoxSelection('cmd-gift-box-mix', {churu:'tuna',
    wetOne:'unknown',wetTwo:'persianPate',toy:'mice'}), /наполнение/);
});

test('both gift SKUs use one pool of twelve houses', async () => {
  let query;
  const db = { query: async (sql, params) => { query = {sql,params}; return {rows:[{remaining:9}]}; } };
  assert.equal(await giftBoxRemaining(db),9);
  assert.deepEqual(query.params,[['cmd-gift-box-mix','cmd-gift-box-churu-12', 'cmd-gift-box-dog-classic', 'cmd-gift-box-dog-play']]);
  assert.equal(giftBoxQuantity([{productId:'cmd-gift-box-mix',qty:2},
    {productId:'cmd-gift-box-churu-12',qty:3},{productId:'other',qty:9}]),5);
  assert.ok(seoProducts.filter(item => item.id.startsWith('cmd-gift-box-')).every(item => item.indexable));
});

test('gift page is indexable and Merchant omits GTIN and bundle without a main product', async () => {
  const path = '/producto/catmandog-casita-regalo-gato-12-sticks-churu';
  const html = await seoDocument(path);
  assert.doesNotMatch(html, /name="robots" content="noindex/u);
  assert.match(html, /juguete Duvo\+/u);
  assert.match(html, new RegExp(`<link rel="canonical" href="https://catmandog.es${path}">`, 'u'));
  const response = { body:'', writeHead() {}, end(value) { this.body=value; } };
  const db = { query: async sql => ({ rows: sql.includes('FROM catalog_variants v JOIN catalog_products p')
    ? [{...row,brand:'CatManDog',image_path:'/media/gift-box-2026-11-28/house-front-green-ribbon-light-v4.webp'}]
    : sql.includes('FROM gift_box_stock') ? [{remaining:12}] : [] }) };
  await serveMerchantFeed({method:'GET'},response,'/google-products.xml',db);
  assert.doesNotMatch(response.body, /<g:is_bundle>yes<\/g:is_bundle>/u);
  assert.match(response.body, /<g:identifier_exists>no<\/g:identifier_exists>/u);
  assert.match(response.body, /juguete Duvo\+/u);
  assert.doesNotMatch(response.body, /<g:gtin>/u);
});

import {dogSets,dogChoices,dogItems} from '../dog-gifts.js';
import {giftBoxProducts} from '../gift-box-products.js';
import {giftBoxDetail,normalizeGiftBoxState,giftBoxLanding,churuGiftCartLabel} from '../gift-box-ui.js';
import {existsSync} from 'node:fs';

test('dog presets keep the exact order choices and shared house capacity at 14.99',()=>{
  for (const [id,preset] of Object.entries(dogSets)) {
    const variant={...row,variant_id:id,product_id:id};
    const line=configuration=>({productId:id,variantId:id,qty:1,configuration});
    const product=giftBoxProducts.find(p=>p.id===id);
    const state=normalizeGiftBoxState(id);
    for(const field of Object.keys(preset)) assert.equal(state[field],preset[field]);
    for(const snack of dogChoices.snack) for(const meal of dogChoices.meal) for(const toy of dogChoices.toy){
      const config={snack,meal,toy};
      const {items}=priceQuote([line(config)],[variant]);
      assert.equal(items[0].unitPriceCents,1499);
      assert.deepEqual(items[0].configuration,config);
      assert.ok(items[0].variantLabel.includes(dogItems[toy][2]));
      for(const [index,language] of ['es','ru','uk'].entries()){
        assert.ok(churuGiftCartLabel(product,config,language).includes(dogItems[meal][index+2]));
      }
    }
    for(const invalid of [null,{}, {...preset,meal:'kittenJelly'}, {...preset,toy:'mice'}, {...preset,extra:1}]){
      assert.throws(()=>priceQuote([line(invalid)],[variant]));
    }
    const {items}=priceQuote([line(preset),line({...preset,toy:'ball'})],[variant]);
    assert.equal(giftBoxQuantity(items),2);
    for(const language of ['es','ru','uk']){
      const helpers={language,products:giftBoxProducts,escape:String,productHref:String,money:String,crumbs:()=>'',imageBlock:()=>''};
      const landing=giftBoxLanding(giftBoxProducts,{...helpers,pet:'dog'});
      assert.ok(landing.includes(id));
      assert.doesNotMatch(landing,/Churu|Leonardo/);
      const html=giftBoxDetail(product,{...state,editField:'meal'},helpers);
      assert.equal((html.match(/data-giftbox-choice="meal"/g)||[]).length,3);
      assert.match(html,/Training Treats/);
      assert.doesNotMatch(html,/Churu|Leonardo|undefined/);
    }
  }
  for(const [,path] of Object.values(dogItems)) assert.ok(existsSync('.'+path),path);
});
