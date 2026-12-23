import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogHeading } from '../catalog-heading.js';
import { ukrainianHeadings } from '../locales/catalog-headings-uk.js';
import { spanishHeadings } from '../locales/catalog-headings-es.js';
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
    assert.equal(catalogHeading(id,'uk','original'),ukrainianHeadings[id]);
    assert.equal(catalogHeading(id,'es','original'),spanishHeadings[id]);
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

test('Spanish titles cover the same families without Russian labels or accidental duplicates',()=>{
  assert.deepEqual(Object.keys(spanishHeadings).sort(),Object.keys(russianHeadings).sort());
  assert.equal(new Set(Object.values(spanishHeadings)).size,Object.keys(spanishHeadings).length);
  for(const [id,title] of Object.entries(spanishHeadings)){
    assert.equal(productDetailHeading(id,'es'),title);
    assert.doesNotMatch(title,/\p{Script=Cyrillic}|\s{2}|^\s|[.\s]$|[—–]|undefined|\bnull\b/u,id);
  }
  assert.equal(catalogHeading('new-product','es','Producto'),'Producto');
});
test('Spanish search and family headings keep species and distinct pack choices',async()=>{
  for (const [id,words] of [['rc-kitten-regular','pienso para gatitos'],['leonardo-light','gatos esterilizados'],['yagu-donut-pana','cama redonda']]){
    const p=products.find(item=>item.id===id);
    assert.ok(findStoreProducts([p],words,String,false,'es').length,id);
    const title=spanishHeadings[id];
    assert.doesNotMatch(title,/\bkg\b|\d+ g\b|beige|gris/iu);
    assert.ok((await seoDocument(seoProductForId(id).path)).includes('<h1>'+title.replaceAll('&','&amp;')+'</h1>'));
  }
  assert.match(spanishHeadings['yagu-2170001'],/10 l$/);
});

test('Spanish variant labels translate assorted colours before and after hydration',async()=>{
  const {spanishVariantLabel}=await import('../server/seo.js');
  const {translateFor}=await import('../locale.js');
  assert.equal(spanishVariantLabel('7 см, цвет ассорти'),'7 cm, color surtido');
  assert.equal(translateFor('7 см, цвет ассорти','es',true),'7 cm, color surtido');
});

test('Ukrainian titles cover the same families without Russian labels or accidental duplicates',()=>{
  assert.deepEqual(Object.keys(ukrainianHeadings).sort(),Object.keys(russianHeadings).sort());
  assert.equal(new Set(Object.values(ukrainianHeadings)).size,Object.keys(ukrainianHeadings).length);
  for(const [id,title] of Object.entries(ukrainianHeadings)){
    assert.equal(productDetailHeading(id,'uk'),title);
    assert.doesNotMatch(title,/[ыэёъЫЭЁЪ]|\s{2}|^\s|[.\s]$|[—–]|undefined|\bnull\b/u,id);
  }
  assert.equal(catalogHeading('new-product','uk','Товар'),'Товар');
});
test('Ukrainian search and family headings keep species and distinct pack choices',async()=>{
  for (const [id,words] of [['rc-kitten-regular','корм для кошенят'],['leonardo-light','стерилізованих котів'],['yagu-donut-pana','кругла вельветова']]){
    const p=products.find(item=>item.id===id);
    assert.ok(findStoreProducts([p],words,String,false,'uk').length,id);
    const title=ukrainianHeadings[id];
    assert.doesNotMatch(title,/кг|\d+ г(?: |$)|бежев|сірий/iu);
    assert.ok((await seoDocument('/uk'+seoProductForId(id).path)).includes('<h1>'+title.replaceAll('&','&amp;')+'</h1>'));
  }
  assert.match(ukrainianHeadings['yagu-2170001'],/10 л$/);
});
