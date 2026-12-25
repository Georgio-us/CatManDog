import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { homePromotions } from '../home-shortcuts.js';
import { seoDocument } from '../server/seo.js';

test('one gift banner opens a localized and crawlable collection with pet anchors',async()=>{
  for(const lang of ['ru','uk','es']){
    const prefix=lang==='es'?'':'/'+lang;
    const path=prefix+'/regalos';
    const home=new JSDOM(homePromotions(()=>'',lang)).window.document;
    assert.equal(home.querySelector('.promo-holiday').getAttribute('href'),path);
    assert.equal(home.querySelector('.gift-switch-controls,.gift-dots'),null);
    const html=await seoDocument(path);
    assert.doesNotMatch(html,/noindex|src="undefined"/);
    const doc=new JSDOM(html).window.document;
    assert.equal(doc.querySelector('link[rel=canonical]').href,'https://catmandog.es'+path);
    for(const l of ['ru','uk','es'])assert.equal(doc.querySelector('link[hreflang='+l+']').href,'https://catmandog.es'+(l==='es'?'':'/'+l)+'/regalos');
    assert.equal(doc.querySelectorAll('h1').length,1);
    const list=[...doc.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent)).find(e=>e['@type']==='ItemList');
    const hrefs=[...doc.querySelectorAll('main .giftbox-landing-card')].map(a=>a.getAttribute('href'));
    assert.equal(new Set(hrefs).size,4);
    assert.deepEqual(list.itemListElement.map(e=>e.url),hrefs.map(h=>'https://catmandog.es'+h));
    for(const pet of ['gatos','perros']){
      const cards=doc.querySelectorAll('#'+pet+' .giftbox-landing-card');
      assert.equal(cards.length,2);
      const old=new JSDOM(await seoDocument(path+'/'+pet)).window.document;
      assert.deepEqual([...old.querySelectorAll('.giftbox-landing-card')].map(a=>a.href),[...cards].map(a=>a.href));
      for(const card of cards){
        const detail=new JSDOM(await seoDocument(card.href)).window.document;
        const trail=[...detail.querySelectorAll('.product-navigation .breadcrumbs a')].map(a=>a.getAttribute('href'));
        assert.deepEqual(trail,[prefix+'/',path,path+'#'+pet]);
      }
    }
  }
});
