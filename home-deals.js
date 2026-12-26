import { storefrontHref } from './storefront-language-routes.js';
import { productHref } from './seo-products.js';
import { hasOffer } from './sku-offers.js';

import { slots } from './home-deal-art.js';

const copy={
  ru:['Смотреть все акционные предложения','Предложения','Смотреть каталог','Подробнее'],
  en: ["View all offers","Featured offers","Browse products","View details"],
  es:['Ver todas las ofertas','Destacados','Ver catálogo','Ver detalles'],
  uk:['Переглянути всі акційні пропозиції','Пропозиції','До каталогу','Докладніше']
};
const escapeAttr=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

// Keep the other campaign artwork available without mounting hidden slides.
const fountain=slots.find(slot=>slot.id==='heybopet-hb-pwfs-s30s-white');
export function homeDeals(rows,lang,icon,featured=fountain) {
  const idx=['ru','es','uk', 'en'].indexOf(lang);
  const [all,label,catalog,details]=copy[lang]||copy.ru;
  const money=cents=>lang==='en'?'€'+(cents/100).toFixed(2):(cents/100).toFixed(2).replace('.',',')+' €';
  const available=rows.filter(r=>r.deliveryAvailable && r.availableForCart && r.priceCents>0);
  const {id,brand,title,caption,image,box,outline,lines,wash,tint}=featured;
  const row=available.find(r=>r.variant_id===id);
  if(!row || (box && !hasOffer(row))) return '';
  const url=storefrontHref(productHref(row.product_id),lang)+'?variant='+encodeURIComponent(id);
  const art=box?`<svg class="deal-pack" viewBox="${box}" aria-hidden="true">
    <defs><clipPath id="pack-${id}"><path clip-rule="evenodd" d="${outline}"/></clipPath></defs>
    <image width="1254" height="1254" clip-path="url(#pack-${id})" href="${image}"/></svg>`
    :`<img alt="" src="${image}" draggable="false">`;
  const pattern=box?`<svg class="deal-lines" aria-hidden="true" viewBox="0 0 416 510" preserveAspectRatio="none"><path d="${lines}"/></svg>`
    :`<svg class="deal-water" aria-hidden="true" viewBox="0 0 620 240"><ellipse cx="350" cy="182" rx="157" ry="25"/><ellipse cx="350" cy="182" rx="203" ry="39"/><ellipse cx="350" cy="182" rx="259" ry="57"/><ellipse cx="350" cy="182" rx="333" ry="83"/></svg>`;
  const banner=`<a class="deal-slide" data-deal="${id}" href="${escapeAttr(url)}">
    <div class="deal-back" aria-hidden="true" ${box?`style="--wash:${wash};--tint:${tint}"`:''}>${pattern}</div>
    <span class="deal-brand">${brand} ${hasOffer(row)?`<b>-${Number(row.offerPercent)}%</b>`:''}</span>
    <h2>${title[idx]}</h2><p>${caption[idx]}</p>
    <div class="deal-stage">${art}
      <span class="deal-price"><strong>${money(row.priceCents)}</strong>${hasOffer(row)?`<s>${money(row.regularPriceCents)}</s>`:''}</span>
      <span class="deal-details">${details} ${icon('arrow')}</span>
    </div>
  </a>`;
  const offers=available.some(hasOffer);
  return `<div class="home-deals" role="group" aria-label="${label}" data-no-translate>
    ${banner}
    <div class="deal-bar"><a class="promo-link" href="${storefrontHref(offers?'/ofertas':'/catalogo',lang)}"><span>${offers?all:catalog}</span>${icon('arrow')}</a></div>
  </div>`;
}

export function mountDeals(root) {
  const track=root?.closest('.home-shortcuts');
  if(!track) return ()=>{};
  const win=root.ownerDocument.defaultView;
  const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const events=new win.AbortController();
  // The browser owns scrolling and tap cancellation. Only assist a swipe that
  // would otherwise stop at the outside edge of the two-banner track.
  const options={signal:events.signal,passive:true};
  let start;
  track.addEventListener('touchstart',e=>{
    const point=e.touches[0],end=track.scrollWidth-track.clientWidth;
    start=e.touches.length===1 && end>0
      ? {x:point.clientX,y:point.clientY,second:track.scrollLeft>end/2} : null;
  },options);
  track.addEventListener('touchcancel',()=>{start=null;},options);
  track.addEventListener('touchend',e=>{
    const origin=start;
    start=null;
    if(!origin || e.touches.length || !e.changedTouches.length) return;
    const point=e.changedTouches[0],dx=point.clientX-origin.x,dy=point.clientY-origin.y;
    if(Math.abs(dx)<24 || Math.abs(dx)<=Math.abs(dy)*1.15) return;
    if(origin.second ? dx>0 : dx<0) return;
    track.scrollTo({left:origin.second?0:track.scrollWidth-track.clientWidth,
      behavior:motion?.matches?'instant':'smooth'});
  },options);
  return ()=>events.abort();
}
