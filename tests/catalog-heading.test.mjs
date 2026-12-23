import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogHeading } from '../catalog-heading.js';
import { russianHeadings } from '../locales/catalog-headings-ru.js';
import { productDetailHeading, seoProductForId } from '../seo-products.js';
import { findStoreProducts } from '../catalog-listing.js';
import { seoDocument } from '../server/seo.js';
import { products } from '../data.js';

test('reviewed Russian headings are unique, localized and mapped to published families',()=>{
  const keys=Object.keys(russianHeadings);
  assert.ok(keys.length>=524);
  assert.equal(new Set(Object.values(russianHeadings)).size,keys.length);
  for(const id of keys){
    const heading=russianHeadings[id];
    assert.ok(seoProductForId(id),id);
    assert.equal(productDetailHeading(id,'ru'),heading);
    assert.match(heading,/[а-яё]/iu);
    assert.doesNotMatch(heading,/\s{2}|^\s|[.\s]$|[—–]|undefined|\bnull\b/u);
    for(const lang of ['es','uk']) assert.equal(catalogHeading(id,lang,'original'),'original');
  }
  assert.equal(catalogHeading('new-product','ru','Новый товар'),'Новый товар');
});

test('Russian search indexes new titles and retains original details and tags',()=>{
  const p={...products.find(x=>x.id==='leonardo-light'),tag:'уникальныйтег'};
  for(const query of ['стерилизованных','уникальныйтег','Leonardo']){
    assert.ok(findStoreProducts([p],query,String,false,'ru').length,query);
  }
});
test('family heading does not claim a single size or colour and survives variant selection',async()=>{
  for (const id of ['rc-kitten-regular','yagu-donut-pana','leonardo-light']){
    const title=russianHeadings[id];
    assert.doesNotMatch(title,/кг|бежев|серый|\d+ г\b/iu);
    const html=await seoDocument('/ru'+seoProductForId(id).path);
    assert.ok(html.includes('<h1>'+title.replaceAll('&','&amp;')+'</h1>'));
  }
  assert.match(russianHeadings['yagu-2170001'],/10 л/);
});
