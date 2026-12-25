import { storefrontHref } from './storefront-language-routes.js';
import { productHref } from './seo-products.js';
import { hasOffer } from './sku-offers.js';

import { slots } from './home-deal-art.js';

const copy={
  ru:['Смотреть все акционные предложения','Предложения','Смотреть каталог','Подробнее'],
  es:['Ver todas las ofertas','Destacados','Ver catálogo','Ver detalles'],
  uk:['Переглянути всі акційні пропозиції','Пропозиції','До каталогу','Докладніше']
};
const escapeAttr=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

export function homeDeals(rows,lang,icon) {
  const idx=['ru','es','uk'].indexOf(lang);
  const [all,label,catalog,details]=copy[lang]||copy.ru;
  const money=cents=>(cents/100).toFixed(2).replace('.',',')+' €';
  const available=rows.filter(r=>r.deliveryAvailable && r.availableForCart && r.priceCents>0);
  const slides=[],dots=[];
  for(const {id,brand,title,caption,image,box,outline,lines,wash,tint} of slots) {
    const row=available.find(r=>r.variant_id===id);
    if(!row || (box && !hasOffer(row))) continue;
    const url=storefrontHref(productHref(row.product_id),lang)+'?variant='+encodeURIComponent(id);
    const i=slides.length;
    const art=box?`<svg class="deal-pack" viewBox="${box}" aria-hidden="true">
      <defs><clipPath id="pack-${id}"><path clip-rule="evenodd" d="${outline}"/></clipPath></defs>
      <image width="1254" height="1254" clip-path="url(#pack-${id})" href="${image}"/></svg>`
      :`<img alt="" src="${image}" draggable="false">`;
    const pattern=box?`<svg class="deal-lines" aria-hidden="true" viewBox="0 0 416 510" preserveAspectRatio="none"><path d="${lines}"/></svg>`
      :`<svg class="deal-water" aria-hidden="true" viewBox="0 0 620 240"><ellipse cx="350" cy="182" rx="157" ry="25"/><ellipse cx="350" cy="182" rx="203" ry="39"/><ellipse cx="350" cy="182" rx="259" ry="57"/><ellipse cx="350" cy="182" rx="333" ry="83"/></svg>`;
    slides.push(`<a class="deal-slide" data-deal="${id}" href="${escapeAttr(url)}" ${i?'hidden':''}>
      <div class="deal-back" aria-hidden="true" ${box?`style="--wash:${wash};--tint:${tint}"`:''}>${pattern}</div>
      <span class="deal-brand">${brand} ${hasOffer(row)?`<b>-${Number(row.offerPercent)}%</b>`:''}</span>
      <h2>${title[idx]}</h2><p>${caption[idx]}</p>
      <div class="deal-stage">${art}
        <span class="deal-price"><strong>${money(row.priceCents)}</strong>${hasOffer(row)?`<s>${money(row.regularPriceCents)}</s>`:''}</span>
        <span class="deal-details">${details} ${icon('arrow')}</span>
        <span class="deal-swipe" aria-hidden="true"></span>
      </div>
    </a>`);
    dots.push(`<button type="button" data-deal-index="${i}" aria-label="${brand} ${caption[idx]}" aria-pressed="${!i}"></button>`);
  }
  const offers=available.some(hasOffer);
  if(!slides.length) return '';
  return `<div class="home-deals" role="group" aria-label="${label}" data-no-translate>
    ${slides.join('')}
    ${slides.length>1?`<div class="gift-dots deal-controls">${dots.join('')}</div>`:''}
    <div class="deal-bar"><a class="promo-link" href="${storefrontHref(offers?'/ofertas':'/catalogo',lang)}"><span>${offers?all:catalog}</span>${icon('arrow')}</a></div>
  </div>`;
}

export function mountDeals(root) {
  if(!root) return ()=>{};
  const doc=root.ownerDocument, win=doc.defaultView;
  const slides=[...root.querySelectorAll('[data-deal]')],dots=root.querySelectorAll('[data-deal-index]');
  const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  let index=0,stopped=false,visible=!win.IntersectionObserver,hover=false,focus=false,timer,touch;
  const track=root.closest('.home-shortcuts');
  const area=track||root;
  const mobile=win.matchMedia?.('(max-width:760px)');
  let suppressUntil=0;
  function show(next) {
    index=(next+slides.length)%slides.length;
    slides.forEach((s,i)=>{ s.hidden=i!==index;dots[i]?.setAttribute('aria-pressed',String(i===index)); });
  }
  function sync() {
    win.clearInterval(timer);
    if(slides.length<2 || stopped || touch || hover || focus || motion?.matches || !visible || doc.hidden) return;
    timer=win.setInterval(()=>{
      show(index+1);
      if(index===0) {
        stopped=true;
        win.clearInterval(timer);
      }
    },1500);
  }
  const events=new win.AbortController();
  const on=(target,name,fn,opts={})=>target?.addEventListener?.(name,fn,{signal:events.signal,...opts});
  on(area,'click',e=>{
    if(e.detail && Date.now()<suppressUntil) {
      e.preventDefault();e.stopPropagation();return;
    }
    const dot=e.target.closest('[data-deal-index]');
    if(dot) {stopped=true;show(Number(dot.dataset.dealIndex));sync();}
  },{capture:true});
  on(area,'pointerdown',e=>{
    if(e.pointerType!=='touch') return;
    suppressUntil=0;
    if(touch || e.isPrimary===false) {touch=null;sync();return;}
    // Lock the gesture to its starting surface, even if it ends outside the image.
    const inner=slides.length>1 && !!e.target.closest('.deal-swipe');
    if(!inner && !(track && mobile?.matches)) return;
    touch={id:e.pointerId,x:e.clientX,y:e.clientY,inner};
    sync();
  });
  function finish(e) {
    if(!touch || touch.id!==e.pointerId) return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    const {inner}=touch;
    touch=null;
    if(e.type==='pointerup' && Math.abs(dx)>22 && Math.abs(dx)>Math.abs(dy)*1.15) {
      suppressUntil=Date.now()+400;
      stopped=true;
      if(inner) show(index+(dx<0?1:-1));
      else {
        // With two banners, either direction reaches the other one.
        const end=track.scrollWidth-track.clientWidth;
        track.scrollTo({left:track.scrollLeft>end/2?0:end,behavior:motion?.matches?'instant':'smooth'});
      }
    }
    sync();
  }
  on(area,'pointerup',finish);
  on(area,'pointercancel',finish);
  on(root,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync();}});
  on(root,'pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;sync();}});
  on(root,'focusin',()=>{focus=true;sync();});
  on(root,'focusout',e=>{if(!root.contains(e.relatedTarget)){focus=false;sync();}});
  on(doc,'visibilitychange',sync);
  on(motion,'change',sync);
  const observer=win.IntersectionObserver && new win.IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=0.4;
    sync();
  },{threshold:[0,0.4]});
  observer?.observe(root);
  sync();
  return ()=>{events.abort();observer?.disconnect();win.clearInterval(timer);};
}
