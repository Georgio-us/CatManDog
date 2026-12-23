import { packPanel } from './pack-swap.js';
import { shopAvailability } from './storefront-availability.js';
import { couponNote } from './sku-offers.js';
import { churuGiftCartLabel } from './gift-box-ui.js';
import { checkoutTotals } from './checkout-model.js';
import { cartSku, storefrontPrice, canBuy } from './variants.js?v=sale-price-policy-20261109';
import { basketDelivery, basketLink } from './basket-delivery.js';
import { cartDeliveryKind, deliveryTiming } from './delivery-timing.js?v=all-spain-20261128';

export function fulfillmentState(sku) {
  if (sku?.saleStatus) return sku.saleStatus === 'available' ? 'stock' :
    sku.saleStatus === 'preorder' ? 'supplier' : 'pending';
  if (sku?.serverSourcingAvailability) {
    if (sku.serverSourcingAvailability === 'on_hand') return 'stock';
    if (sku.serverSourcingAvailability === 'source_on_demand') return 'supplier';
    return 'pending';
  }
  if (!sku || sku.serverPriceConfirmed !== true || sku.serverAvailableForCart !== true) return 'pending';
  if (sku.serverAvailabilityStatus === 'on_hand') return 'stock';
  if (sku.serverAvailabilityStatus === 'source_on_demand') return 'supplier';
  return 'pending';
}

export function basketGroups(cart, products) {
  const entries = cart.map((item, index) => {
    const product = products.find(entry => entry.id === (item.productId || item.id));
    const sku = cartSku(item, products);
    const state = fulfillmentState(sku);
    return { item, index, product, sku, state, price: storefrontPrice(sku) };
  });
  return {
    entries,
    stock: entries.filter(entry => entry.state === 'stock'),
    supplier: entries.filter(entry => entry.state === 'supplier'),
    pending: entries.filter(entry => entry.state === 'pending')
  };
}

export function renderLiveBasket({ cart, products, promo, grouping, language = 'ru', allowSplit = false, readyIds, packUndo, hidePacks = false, now = new Date(),
  recurringHtml = '', continueHref = '#/catalog', escape, icon, money, imageBlock }) {
  const { entries, stock, supplier, pending } = basketGroups(cart, products);
  const deliveryKind = cartDeliveryKind(entries.map(entry => ({ productId: entry.product?.id,
    fulfillment: entry.state, pickupAvailable: entry.sku?.pickupAvailable, serverSourcingAvailability: entry.sku?.serverSourcingAvailability,
    serverAvailabilityStatus: entry.sku?.serverAvailabilityStatus })));
  const exceptionalTiming = deliveryTiming(deliveryKind === 'standard' && supplier.some(entry => entry.sku?.saleStatus === 'preorder') ? 'supplier' : deliveryKind, language);
  const mixed = stock.length > 0 && supplier.length > 0;
  const split = allowSplit && mixed && grouping === 'separate';
  const priced = list => list.map(({ item, price, sku }) => ({ offerPercent: sku?.offerPercent, price: price || 0, qty: item.qty }));
  const combined = checkoutTotals(priced(entries), promo);
  const stockTotal = checkoutTotals(priced(stock), promo);
  const supplierTotal = checkoutTotals(priced(supplier), promo);
  const complete = entries.length > 0 && pending.length === 0 && entries.every(entry =>
    entry.product && entry.price !== null && entry.sku?.serverPriceConfirmed !== false &&
    canBuy(entry.sku));
  const delivery = complete && !split ? basketDelivery(entries, combined, promo, language, escape, money, readyIds, now) : null;
  const packs = delivery && !hidePacks ? packPanel(entries,promo,readyIds,language,now,escape,money,packUndo) : '';
  const label = entry => shopAvailability(entry.product, entry.state === 'pending'
    ? { saleStatus: 'unavailable' } : entry.sku, language).label;
  const progress = `<ol class="rc-flow-progress" aria-label="Этапы заказа"><li class="current"><span>1</span>Корзина</li><li><span>2</span>Доставка</li><li><span>3</span>Оплата</li><li><span>4</span>Готово</li></ol>`;
  const promoStatus = couponNote(priced(entries), promo, language) || (promo ? `<p class="rc-flow-promo-status" role="status"><strong data-no-translate>${escape(promo.code)}</strong><span>${promo.freeShipping ? 'Скидка 10% на товары и бесплатная доставка применены' : 'Промокод принят - скидка 10% будет учтена при оформлении подходящего заказа'}</span></p>` : '');
  if (!entries.length) return `<div class="page rc-flow-page live-order-page"><a class="rc-flow-back" href="${escape(continueHref)}">${icon('arrow')} В каталог</a>${progress}<div class="rc-flow-heading"><h1>Ваша корзина</h1><p>Пока здесь пусто</p>${promoStatus}</div><a class="button" href="${escape(continueHref)}">За покупками ${icon('arrow')}</a></div>`;

  const itemName = entry => escape(entry.product?.localized?.[language]?.name ||
    entry.product?.name || entry.sku?.name || 'Товар');
  const itemLabel = entry => escape(entry.item.configuration ? churuGiftCartLabel(entry.product, entry.item.configuration, language) ||
    entry.product?.localized?.[language]?.cartLabel || entry.item.size :
    entry.sku?.label || entry.item.variantLabel || entry.item.size || 'Вариант не выбран');
  const itemImage = entry => {
    const image = entry.sku?.image || entry.product?.image;
    const alt = entry.product?.localized?.[language]?.name;
    return imageBlock(alt && image && typeof image === 'object' ? { ...image, alt } : image);
  };
  const row = entry => `<div class="rc-flow-basket-item">${itemImage(entry)}<div><a href="${escape(basketLink(entry.product,entry.sku,language))}"><strong>${itemName(entry)}</strong></a><span>${itemLabel(entry)}${entry.sku?.offerPercent ? ` · -${entry.sku.offerPercent}% <del>${money(entry.sku.regularPriceCents/100)}</del>` : ''}</span>${delivery ? `<div class="basket-status">${delivery.row(entry)}</div>` : `<small data-no-translate>${escape(label(entry))}</small>`}<div class="rc-flow-quantity" aria-label="Количество"><button type="button" data-cart-qty="${entry.index}" data-delta="-1" aria-label="Уменьшить количество">${icon('minus')}</button><span>${entry.item.qty}</span><button type="button" data-cart-qty="${entry.index}" data-delta="1" aria-label="Увеличить количество">${icon('plus')}</button></div><button class="rc-flow-remove" type="button" data-remove="${entry.index}">Удалить</button></div><strong>${entry.price === null ? 'Цена уточняется' : money(entry.price * entry.item.qty)}</strong></div>`;
  const summaryItem = entry => `<div class="rc-flow-summary-item">${itemImage(entry)}<div><strong>${itemName(entry)}</strong><small>${itemLabel(entry)} · ${entry.item.qty} × ${entry.price === null ? 'цена уточняется' : money(entry.price)}</small></div><strong>${entry.price === null ? '' : money(entry.price * entry.item.qty)}</strong></div>`;
  const discountLine = totals => totals.discount ? `<div class="rc-flow-total-line"><span>Скидка</span><strong>-${money(totals.discount)}</strong></div>` : '';
  const deliveryLabel = promo?.freeShipping && entries.some(e => !e.sku?.offerPercent) ? 'Бесплатно по промокоду' : 'На оформлении';
  const groupSummary = (title, list, totals) => `<section class="rc-flow-summary-group"><h3>${title}</h3>${list.map(summaryItem).join('')}<div class="rc-flow-total-line"><span>Товары</span><strong>${money(totals.subtotal)}</strong></div>${discountLine(totals)}<div class="rc-flow-total-line"><span>Доставка</span><strong>${deliveryLabel}</strong></div><div class="rc-flow-total-line rc-flow-group-total"><span>Итого по заказу</span><strong>После выбора адреса</strong></div></section>`;
  const summary = `<aside class="rc-flow-summary"><h2>Ваш заказ</h2>${promoStatus}${split ? groupSummary('Заказ 1 - обычная доставка', stock, stockTotal) + groupSummary('Заказ 2 - под заказ', supplier, supplierTotal) : entries.map(summaryItem).join('') + `<div class="rc-flow-total-line"><span>Товары</span><strong>${complete ? money(combined.subtotal) : 'Итог уточняется'}</strong></div>${complete ? discountLine(combined) + delivery.html : ''}`}<div class="rc-flow-total-line rc-flow-total"><span>Итого к оплате</span><strong>${complete ? 'После выбора адреса' : 'Итог уточняется'}</strong></div></aside>`;
  const choice = allowSplit && mixed ? `<section class="rc-flow-panel rc-flow-delivery-choice"><h2>Как доставить товары</h2><p>В корзине есть товары с обычной доставкой и под заказ. Выберите способ получения до оформления</p><div class="rc-flow-choice-list"><label><input type="radio" name="live-delivery-grouping" value="together" ${split ? '' : 'checked'}><span><strong>Один заказ - одна доставка</strong><small>Отправим всё вместе после поступления товара под заказ. Срок уточним до оплаты</small><em>Стоимость доставки покажем при оформлении</em></span></label><label><input type="radio" name="live-delivery-grouping" value="separate" ${split ? 'checked' : ''}><span><strong>Два заказа - две доставки</strong><small>Товары с обычной доставкой можно получить раньше. Каждый заказ оплачивается и доставляется отдельно</small><em>Стоимость каждой доставки покажем при оформлении</em></span></label></div></section>` : delivery ? '' : `<p class="rc-flow-notice">${icon('truck')}${pending.length ? 'Уточняем наличие выбранных товаров' : exceptionalTiming}</p>`;
  return `<div class="page rc-flow-page live-order-page"><a class="rc-flow-back" href="${escape(continueHref)}">${icon('arrow')} Продолжить покупки</a>${progress}<div class="rc-flow-heading"><h1>Ваша корзина</h1><p>Проверьте товары, фасовки и количество перед оформлением</p></div><div class="rc-flow-layout basket-layout"><div class="rc-flow-main"><section class="rc-flow-panel">${entries.map(row).join('')}<div data-pack-slot>${packs}</div></section>${choice}${recurringHtml}<div class="rc-flow-actions"><button class="button" id="checkout" data-live-checkout-group="${split ? 'stock' : 'all'}" ${complete ? '' : 'disabled'}>Перейти к оформлению ${icon('arrow')}</button><a class="button outline" href="${escape(continueHref)}">Добавить товары</a></div>${split ? '<p class="rc-flow-help">Сначала оформите товары с обычной доставкой. Остальные останутся в корзине для второго заказа</p>' : ''}${!complete ? '<p class="rc-flow-help">Для оформления нужна розничная цена каждого варианта</p>' : ''}</div>${summary}</div></div>`;
}
