import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { homeDeals,mountDeals } from '../home-deals.js';
const fountain={variant_id:'heybopet-hb-pwfs-s30s-white',product_id:'heybopet-hb-pwfs-s30s',
  deliveryAvailable:true,availableForCart:true,priceCents:4667,regularPriceCents:5490,offerPercent:15,
  variant_image_path:'https://img.catmandog.es/assets/test.webp'};
const food={...fountain,variant_id:'orijen-kitten-340g',product_id:'orijen-kitten',offerPercent:10};
function render(rows,lang='ru'){
  const {window}=new JSDOM(homeDeals(rows,lang,()=>''),{pretendToBeVisual:true});
  return window.document.querySelector('.home-deals');
}
test('promos link to localized exact packs, using catalog offer prices',()=>{
  for(const lang of ['ru','es','uk']){
    const root=render([food,fountain],lang), prefix=lang==='es'?'':'/'+lang;
    assert.equal(root.querySelector('.deal-bar a').getAttribute('href'),prefix+'/ofertas');
    assert.equal(root.querySelector('[data-deal]').getAttribute('href'),
      prefix+'/producto/heybopet-besprovodnoi-fontan-3-l?variant='+fountain.variant_id);
    assert.match(root.textContent,/46,67/);
  }
  assert.equal(render([{...fountain,availableForCart:false},{...food,offerPercent:null}]),null);
  const single=render([{...fountain,offerPercent:null,priceCents:5490}]);
  assert.equal(single.querySelector('s,button,b'),null);
  assert.equal(single.querySelector('.deal-bar a').getAttribute('href'),'/ru/catalogo');
});
test('rotation is 1500 ms, pauses on selection, stops on disposal and respects reduced motion',()=>{
  const root=render([food,fountain]), win=root.ownerDocument.defaultView;
  let tick;
  win.setInterval=(cb,ms)=>{assert.equal(ms,1500);tick=cb;return 1;};
  win.clearInterval=()=>{tick=null;};
  const dispose=mountDeals(root);
  tick();
  assert.equal(root.querySelector('[data-deal]:not([hidden])').dataset.deal,food.variant_id);
  root.querySelector('[data-deal-index]').click();
  assert.equal(tick,null);
  assert.equal(root.querySelector('[data-deal]:not([hidden])').dataset.deal,fountain.variant_id);
  root.querySelector('[data-deal-toggle]').click();
  assert.ok(tick);
  dispose();
  assert.equal(tick,null);
  win.matchMedia=()=>({matches:true});
  mountDeals(root)();
  assert.equal(root.querySelector('[data-deal-toggle]').dataset.paused,'true');
});
