import { deliveryDetail } from './delivery-display.js';
import { productLayout } from './product-layout.js';
import { shopAvailability } from './storefront-availability.js';
import { offerBadge, oldPrice } from './sku-offers.js';
import { hasVariants, resolveVariant, storefrontPrice, canBuy } from './variants.js?v=sale-price-policy-20261109';
import { customerFacts, orderedVariants } from './product-content.js?v=pack-weight-20261128';
import { catalogEditorialChuruCat } from './catalog-editorial-churu-cat.js';
import { seoWave2Copy, seoWave2VisibleCopy } from './seo-wave2-copy.js?v=seo-wave2-visible-20261125';
import { productGallery } from './product-gallery.js?v=atelier-hidden-studio-20261128';
import { atelierHasOptions, atelierOptionsMarkup } from './atelier-configuration.js?v=atelier-click-colors-20261121';
import { marketApproximateSizeNote } from './locales/market-products.js';
import { atelierDescriptionMarkup } from './atelier-description.js';
import { deliveryTiming, importChargesNotice } from './delivery-timing.js?v=all-spain-20261128';

export function customerDetails(details, translate, escape, category) {
  const useful = customerFacts(details);
  if (!useful.length) return '';
  return `<details class="customer-product-details"><summary>${category === 'Корм' ? 'О корме' : 'О товаре'}<span class="customer-details-chevron"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></summary><ul>${useful.map(detail => `<li>${escape(translate(detail))}</li>`).join('')}</ul></details>`;
}

const availabilityCopy = {
  ru: {
    pending: ['Наличие уточняется', 'Наличие этой фасовки уточняем. Пока её нельзя оформить.'],
    unavailable: ['Недоступно', 'Оставьте запрос, и мы сообщим, когда сможем предложить этот вариант.'],
    add: 'Добавить в корзину', order: 'Заказать с доставкой', request:'Сообщить о поступлении', pricePending:'Цена уточняется', delivery: 'Валенсия · 1-2 рабочих дня со склада, 2-3 при обычной закупке · Материк · 2-5 рабочих дней'
  },
  es: {
    pending: ['Disponibilidad pendiente', 'Estamos comprobando la disponibilidad de este formato. Todavía no se puede pedir.'],
    unavailable: ['No disponible', 'Déjanos una solicitud y te avisaremos cuando podamos ofrecer este formato.'],
    add: 'Añadir a la cesta', order: 'Pedir con entrega', request:'Avisadme cuando esté disponible', pricePending:'Precio pendiente de confirmar', delivery: 'València · 1-2 días laborables en stock, 2-3 con reposición · Península · 2-5 días laborables'
  },
  uk: {
    pending: ['Наявність уточнюється', 'Наявність цього формату уточнюємо. Поки його не можна замовити.'],
    unavailable: ['Недоступно', 'Залиште запит, і ми повідомимо, коли зможемо запропонувати цей варіант.'],
    add: 'Додати до кошика', order: 'Замовити з доставкою', request:'Повідомити про надходження', pricePending:'Ціна уточнюється', delivery: 'Валенсія · 1-2 робочі дні зі складу, 2-3 за звичайної закупівлі · Материк · 2-5 робочих днів'
  }
};

function customerAvailability(variant) {
  if (variant.saleStatus) return variant.saleStatus === 'preorder' ? 'source_on_demand' : variant.saleStatus;
  if (variant.serverSourcingAvailability) return variant.serverSourcingAvailability;
  const raw = variant.serverAvailabilityStatus || variant.availabilityStatus;
  if (raw === 'unavailable' || ['out-of-stock', 'outOfStock', 'discontinued'].includes(raw)) return 'unavailable';
  if (variant.serverPriceConfirmed === false) return 'pending';
  if (raw === 'on_hand') return variant.serverAvailableForCart === false ? 'unavailable' : 'on_hand';
  if (raw === 'source_on_demand' && variant.serverSourceOrderable !== false) return 'source_on_demand';
  return 'pending';
}

export function accessoryDetail(product, helpers) {
  const { crumbs, imageBlock, escape, icon, favorites, goodTogether, money,
    translate = value => value, variantId, variantHref = id => `?variant=${encodeURIComponent(id)}`,
    quantity = 1, language = 'ru', configuration = { fabric:'41', wood:'57' }, pickupMode = false } = helpers;
  const p = resolveVariant(product, variantId);
  if (!p) return '';
  const price = storefrontPrice(p);
  const specialAvailability = Boolean(p.saleStatus || p.serverSourcingAvailability);
  const t = availabilityCopy[language] || availabilityCopy.ru;
  const pickupText = {
    es:{ready:'Disponible para recoger',missing:'No disponible para recoger',add:'Añadir a la cesta',
      note:'Después del pago acordaremos contigo cuándo recogerlo'},
    ru:{ready:'Доступно к самовывозу',missing:'Недоступно к самовывозу',add:'Добавить в корзину',
      note:'После оплаты согласуем с вами время получения'},
    uk:{ready:'Доступно для самовивозу',missing:'Недоступно для самовивозу',add:'Додати до кошика',
      note:'Після оплати узгодимо з вами час отримання'}
  }[language] || {ready:'Доступно к самовывозу',missing:'Недоступно к самовывозу',add:'Добавить в корзину',note:'После оплаты согласуем время получения'};
  const state = customerAvailability(p);
  const confirmOrder = p.orderConfirmationRequired && p.saleStatus !== 'unavailable';
  const display = shopAvailability(product, p, language);
  const displayState = state === 'pending' || state === 'unavailable' ? state : display.status;
  const timing = displayState === 'available' ? '' : deliveryTiming(display.timing, language);
  const sizeNote = product.approximateSize ? marketApproximateSizeNote[language] || marketApproximateSizeNote.ru : null;
  const marketProduct = product.marketSource?.kind === 'in_person_wholesale_market';
  const allowed = canBuy(p) && state !== 'pending' && state !== 'unavailable';
  const requestable = !pickupMode && (confirmOrder || p.saleStatus === 'unavailable');
  const displayPrice = price === null ? 'Цена уточняется' : money(price);
  const editorial = catalogEditorialChuruCat[product.id];
  const useEditorial = editorial && product.description === editorial.description;
  const wave2 = seoWave2Copy[product.id];
  const displayDescription = wave2
    ? language === 'es' ? wave2.description
      : seoWave2VisibleCopy[product.id]?.[language] || p.description
    : useEditorial ? product.description : p.description;
  const displayDetails = useEditorial
    ? [...new Set([...(p.details || []), ...(product.details || [])])] : p.details;
  const variants = hasVariants(product) && product.variants.length > 1;
  const displayVariants = orderedVariants(product);
  const label = translate(product.optionLabel || p.optionLabel || 'Вариант');
  const mixed = displayVariants.some(v => v.saleStatus === 'available');
  const disabledOption = v => mixed && v.saleStatus === 'unavailable'
    ? `<span class="size format-disabled" aria-disabled="true">${escape(translate(v.label))}<small>${language === 'es' ? 'No disponible' : 'Недоступно'}</small></span>` : '';
  const optionMarkup = specialAvailability && variants
    ? displayVariants.map(v => {
      if (disabledOption(v)) return disabledOption(v);
      const option = shopAvailability(product, v, language);
      const optionState = pickupMode ? (v.pickupAvailable ? 'on_hand' : 'unavailable') : option.status;
      return `<a href="${escape(variantHref(v.id))}" class="size availability-option ${v.id===p.id?'active':''} ${optionState==='unavailable'?'availability-option-unavailable':''}" data-variant="${escape(v.id)}" ${v.id===p.id?'aria-current="true"':''}><strong>${escape(translate(v.label))}${offerBadge(v)}</strong>${pickupMode || option.status !== 'available' ? `<small>${escape(pickupMode ? (v.pickupAvailable ? pickupText.ready : pickupText.missing) : option.label)}</small>` : ''}</a>`;
    }).join('')
    : variants ? displayVariants.map(v=>disabledOption(v)||`<a href="${escape(variantHref(v.id))}" class="size ${v.id===p.id?'active':''}" data-variant="${escape(v.id)}" ${v.id===p.id?'aria-current="true"':''}>${escape(translate(v.label))}${offerBadge(v)}</a>`).join('')
      : marketProduct && p.label ? `<span class="size active">${escape(translate(p.label))}</span>`
        : (p.sizes || []).map(s=>`<span class="size active">${escape(s)}</span>`).join('');
  const confirmationNote = {
    ru: 'Подтвердим наличие и сроки перед оплатой',
    es: 'Confirmaremos la disponibilidad y el plazo antes del pago',
    uk: 'Підтвердимо наявність і терміни перед оплатою'
  };
  const note = confirmOrder ? confirmationNote[language] || confirmationNote.ru
    : displayState === 'pending' || displayState === 'unavailable' ? t[displayState][1] : '';
  const selectedAvailability = pickupMode
    ? `<div class="availability-selected availability-selected-${p.pickupAvailable ? 'on_hand' : 'unavailable'}" role="status"><strong>${escape(p.pickupAvailable ? pickupText.ready : pickupText.missing)}</strong>${p.pickupAvailable ? `<p>${escape(pickupText.note)}</p>` : ''}</div>`
    : displayState === 'available' && allowed ? deliveryDetail(display, language, quantity)
    : specialAvailability
      ? `<div class="availability-selected availability-selected-${displayState}" role="status"><strong>${escape(displayState === 'pending' ? t.pending[0] : display.label)}</strong>${note ? `<p>${escape(note)}</p>` : ''}</div>` : '';
  const buyable = pickupMode ? p.pickupAvailable === true && canBuy(p)
    : specialAvailability ? allowed : canBuy(p) && state !== 'unavailable';
  const requestOrder = { ru: 'Запросить заказ', es: 'Solicitar pedido', uk: 'Запросити замовлення' };
  const action = pickupMode ? buyable ? pickupText.add : pickupText.missing
    : requestable ? (confirmOrder ? requestOrder[language] || requestOrder.ru : t.request) : !buyable && p.serverPriceConfirmed === false
    ? t.pricePending : specialAvailability ? (['on_hand','available'].includes(state) ? t.add : state === 'source_on_demand' ? t.order : t[state][0]) : (buyable ? 'Добавить в корзину' : 'Вариант недоступен');
  const weightUnit = language === 'es' ? 'kg' : 'кг';
  const priceNote = price === null ? '' : `<p class="retail-note">Цена товара${p.packageWeightKg ? ` · ${money(price / p.packageWeightKg)} / ${weightUnit}` : ''}${specialAvailability || pickupMode ? '' : `<br>${escape(buyable ? display.label : t[state][0])}`}</p>`;
  return productLayout(crumbs(product.name), productGallery(p, imageBlock, escape, language), `<span class="eyebrow">${escape(p.line || p.brand || '')}</span><h1>${escape(helpers.detailHeading || p.name || product.name)}</h1>${variants?`<p class="variant-current">${escape(label)}: ${escape(translate(p.label))}</p>`:''}<span class="detail-price-label">${variants?'Цена выбранного варианта':'Цена товара'}</span><div class="detail-price">${displayPrice}${oldPrice(p,money)}${offerBadge(p)}</div>${priceNote}${atelierDescriptionMarkup(product, language, escape) || `<p>${escape(translate(displayDescription || ''))}</p>`}${atelierHasOptions(product.id)?atelierOptionsMarkup(product.id,configuration,language,escape):`<span class="size-label">${escape(label)}</span><div class="size-options variant-options ${specialAvailability && variants ? 'availability-options' : ''}" aria-label="${escape(label)}">${optionMarkup}</div>${sizeNote ? `<p class="retail-note">${escape(sizeNote)}</p>` : ''}`}${selectedAvailability}<div class="buy-row">${buyable?`<div class="quantity"><button data-detail-qty="-1" aria-label="Уменьшить количество">${icon('minus')}</button><span id="detail-qty">${quantity}</span><button data-detail-qty="1" aria-label="Увеличить количество">${icon('plus')}</button></div>`:''}<button class="button" ${buyable?`data-buy="${escape(product.id)}"`:requestable?`data-request-availability="${escape(p.id)}"`:'disabled'}>${escape(action)} ${buyable?icon(state === 'source_on_demand' && specialAvailability ? 'arrow' : 'bag'):requestable?icon('arrow'):''}</button><button class="icon-button favorite-detail ${favorites.includes(product.id)?'selected':''}" data-favorite="${escape(product.id)}" aria-label="В избранное" aria-pressed="${favorites.includes(product.id)}">${icon('heart')}</button></div>${buyable?`<div class="detail-service">${icon('check')} ${pickupMode ? escape(pickupText.note) : `${timing ? escape(timing) + " · " : ""}<a class="text-link" href="#/info/delivery">${({ru:'подробнее',es:'más información',uk:'докладніше'})[language] || 'подробнее'}</a>`}</div>`:''}<p class="detail-import-note">${escape(importChargesNotice(language))}</p>${customerDetails(displayDetails, translate, escape, p.category)}`) + goodTogether(product);

}
