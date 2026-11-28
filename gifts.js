import { products } from './data.js?v=yagu-toys-20261116';
import { locale } from './locale.js?v=yagu-toys-20261116';
import { productHref } from './seo-products.js?v=yagu-toys-20261116';

const toys = ['mouse', 'rope', 'rabbit'];
const treats = ['creamy-treats', 'crunchy-treats', 'pure-treats'];
const find = id => products.find(p => p.id === id);
const presets = {
  birthday: { toy: 'mouse', treat: 'creamy-treats', accessory: 'birthday-bandana' },
  play: { toy: 'rope', treat: 'crunchy-treats', accessory: 'none' },
  cosy: { toy: 'rabbit', treat: 'pure-treats', accessory: 'none' }
};

export function normalizeGift(config = {}) {
  if (!config || typeof config !== 'object') config = {};
  return {
    season: config.season === 'newyear' ? 'newyear' : 'halloween',
    toy: toys.includes(config.toy) ? config.toy : 'mouse',
    treat: treats.includes(config.treat) ? config.treat : 'creamy-treats',
    accessory: config.accessory === 'none' ? 'none' : 'birthday-bandana',
    accessorySize: config.accessorySize === 'XS' ? 'XS' : 'S',
    recipient: typeof config.recipient === 'string' ? config.recipient.slice(0, 40) : '',
    message: typeof config.message === 'string' ? config.message.slice(0, 160) : '',
    preset: (config.preset === 'custom' || Object.hasOwn(presets, config.preset)) ? config.preset : 'birthday'
  };
}

export function giftOffer(product, config = {}) {
  const c = normalizeGift(config);
  let ids, price = product.price, image = product.image, label = 'Готовый набор';
  let preorder = false;
  if (product.gift === 'visit') {
    ids = ['rabbit', 'mouse', 'creamy-treats'];
  } else if (product.gift === 'season') {
    preorder = c.season === 'newyear';
    ids = preorder ? ['rabbit', 'pure-treats', 'elf-hat'] : ['mouse', 'crunchy-treats', 'halloween-bandana'];
    price = preorder ? 34.9 : 29.9;
    image = preorder ? 38 : product.image;
    label = preorder ? 'Новый год · предзаказ' : 'Хэллоуин';
    if (!preorder) label += ` · бандана ${c.accessorySize}`;
  } else if (product.gift === 'personal') {
    ids = [c.toy, c.treat, ...(c.accessory === 'none' ? [] : [c.accessory])];
    price = Math.round((5.6 + ids.reduce((sum, id) => sum + find(id).price, 0)) * 100) / 100;
    label = `Индивидуальный набор${c.accessory !== 'none' ? ` · бандана ${c.accessorySize}` : ''}`;
  }
  return { config: c, price, image, label, preorder, items: (ids || []).map(find) };
}

// Recompute from the selected contents instead of trusting a stored price.
export function cartUnitPrice(item) {
  const product = find(item.id);
  return product.gift ? giftOffer(product, item.giftConfig).price : product.price;
}

export function giftOptions(product, state, helpers) {
  const { money } = helpers;
  const c = normalizeGift(state);
  let html = '';
  if (product.gift === 'season') {
    html = `<fieldset class="gift-fieldset"><legend>Какой праздник?</legend><div class="season-options"><button class="season-option ${c.season === 'halloween' ? 'active' : ''}" data-gift-season="halloween" aria-pressed="${c.season === 'halloween'}"><strong>Хэллоуин</strong><span>Сейчас · ${money(29.9)}</span></button><button class="season-option ${c.season === 'newyear' ? 'active' : ''}" data-gift-season="newyear" aria-pressed="${c.season === 'newyear'}"><strong>Новый год</strong><span>Предзаказ · ${money(34.9)}</span></button></div></fieldset>`;
  }
  if (product.gift === 'personal') {
    html = `<fieldset class="gift-fieldset"><legend>Начните с характера кота</legend><div class="gift-presets">${[['birthday','День рождения'],['play','Любит играть'],['cosy','Любит уют']].map(([id,label])=>`<button class="pill ${c.preset === id ? 'active' : ''}" data-gift-preset="${id}" aria-pressed="${c.preset === id}">${label}</button>`).join('')}</div></fieldset>
    <div class="gift-selects"><label>Игрушка<select data-gift-choice="toy">${toys.map(id=>`<option value="${id}" ${c.toy===id?'selected':''}>${find(id).name} · ${money(find(id).price)}</option>`).join('')}</select></label><label>Лакомство<select data-gift-choice="treat">${treats.map(id=>`<option value="${id}" ${c.treat===id?'selected':''}>${find(id).name} · ${money(find(id).price)}</option>`).join('')}</select></label><label>Праздничный аксессуар<select data-gift-choice="accessory"><option value="birthday-bandana" ${c.accessory!=='none'?'selected':''}>Бандана Birthday Star · ${money(8.9)}</option><option value="none" ${c.accessory==='none'?'selected':''}>Без аксессуара</option></select></label></div>`;
  }
  if ((product.gift === 'season' && c.season === 'halloween') || (product.gift === 'personal' && c.accessory !== 'none')) {
    html += `<label class="gift-size">Размер банданы<select data-gift-choice="accessorySize"><option value="XS" ${c.accessorySize==='XS'?'selected':''}>XS</option><option value="S" ${c.accessorySize==='S'?'selected':''}>S</option></select></label>`;
  }
  return html;
}

export function giftSummary(product, state, helpers) {
  const { money, imageBlock } = helpers;
  const offer = giftOffer(product, state);
  return `<h3>Что внутри</h3><ul class="gift-contents">${offer.items.map(p=>`<li><a href="${productHref(p.id)}">${imageBlock(p.image)}<span>${p.name}<small>${p.id.includes('bandana')?offer.config.accessorySize+' · 1 шт':p.sizes[0]==='1 шт'?'1 шт':p.sizes[0]+' · 1 шт'}</small></span></a></li>`).join('')}</ul><div class="gift-wrapping"><span>Подарочная коробка, лента и открытка</span><strong>${product.gift==='personal'?money(5.6):'Включены'}</strong></div>`;
}

export function giftDetail(product, state, helpers) {
  const { escape, money, imageBlock, icon, crumbs } = helpers;
  const offer = giftOffer(product, state);
  const c = offer.config;
  return `<div class="page gift-detail">${crumbs(product.name)}<div class="detail-grid">
    <div class="gift-gallery"><div id="gift-picture">${imageBlock(offer.image,'detail-image')}</div><p class="gift-photo-note">${product.gift==='personal'?'Пример оформления Ваш точный состав - справа':'Игрушки, лакомство и упаковка - в одной коробке'}</p><div class="gift-gallery-note"><h3>Маленький подарок<br>Большой повод для радости</h3><p>Без случайных мелочей: то, с чем можно играть, что можно попробовать и что приятно подарить</p></div></div>
    <div class="detail-copy"><span class="eyebrow">CatManDog · Little celebrations</span><h1>${product.name}</h1><div id="gift-status" class="gift-status">${offer.preorder?'Новогодний предзаказ':'Для кошек · подарочная упаковка'}</div><div class="detail-price" id="gift-price" aria-live="polite">${money(offer.price)}</div><p>${product.description}</p>
    <div id="gift-options">${giftOptions(product,c,helpers)}</div><div class="gift-summary" id="gift-summary">${giftSummary(product,c,helpers)}</div>
    <fieldset class="gift-fieldset gift-message"><legend>Для кого этот подарок?</legend><label>Кличка кота <span>необязательно</span><input data-gift-text="recipient" maxlength="40" value="${escape(c.recipient)}" placeholder="Например, Мурчик"></label><label>Текст открытки <span>необязательно</span><textarea data-gift-text="message" data-no-translate maxlength="160" rows="3" placeholder="${locale()==='es'?'Para mi pequeño compañero, con mucho cariño':'Маленькому хозяину - с большой любовью'}">${escape(c.message)}</textarea></label><span class="gift-message-count" id="gift-message-count">${c.message.length}/160</span></fieldset>
    <div class="buy-row"><div class="quantity"><button data-detail-qty="-1" aria-label="Уменьшить количество">${icon('minus')}</button><span id="detail-qty">1</span><button data-detail-qty="1" aria-label="Увеличить количество">${icon('plus')}</button></div><button class="button" data-gift-buy="${product.id}" id="gift-buy">${offer.preorder?'Предзаказать набор':'Добавить набор'} ${icon('bag')}</button></div><p class="gift-order-note" id="gift-order-note">${offer.preorder?'Предзаказ подарочного набора пока недоступен. Дату отправки сообщим при запуске':'Упаковка входит в цену. Оформление заказов пока недоступно'}</p>
    <details class="customer-product-details"><summary>Как подарить<span class="customer-details-chevron">${icon('arrow')}</span></summary><p>Откройте коробку вместе с человеком, который заботится о коте Новые лакомства предлагайте маленькими порциями с учётом привычного рациона Игрушки используйте для совместной игры</p></details><details class="customer-product-details"><summary>Об аксессуарах и составе<span class="customer-details-chevron">${icon('arrow')}</span></summary><p>Банданы и шапочка - необязательный реквизит для короткого фото Если кошке некомфортно, положите аксессуар рядом Не фиксируйте шапочку и не оставляйте кошку в аксессуарах без присмотра Состав выбранного набора сохраняется в корзине</p></details>
    </div></div></div>`;
}

export function applyGiftPreset(state, name) {
  return normalizeGift({ ...state, ...presets[name], preset: name });
}
