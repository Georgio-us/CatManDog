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
import { deliveryLinkLabel, deliveryTiming, importChargesNotice } from './delivery-timing.js?v=all-spain-20261128';

export function customerDetails(details, translate, escape, category) {
  const useful = customerFacts(details);
  if (!useful.length) return '';
  return `<details class="customer-product-details"><summary>${category === 'Корм' ? 'О корме' : 'О товаре'}<span class="customer-details-chevron"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></summary><ul>${useful.map(detail => `<li>${escape(translate(detail))}</li>`).join('')}</ul></details>`;
}

const availabilityCopy = {
  ru: {
    pending: ['Наличие уточняется', 'Наличие этой фасовки уточняем. Пока её нельзя оформить.'],
    unavailable: ['Недоступно', 'Оставьте запрос, и мы сообщим, когда сможем предложить этот вариант.'],
    add: 'Добавить в корзину', order: 'Заказать с доставкой', request:'Сообщить о поступлении', pricePending:'Цена уточняется', delivery: 'Валенсия · со склада до 17:00 доставим сегодня, с 17:00 завтра. При обычной закупке 2-3 рабочих дня · Материк · 2-5 рабочих дней'
  },
  en: {
    pending: ["Outstanding availability", "We are checking the availability of this format. It is not yet possible to order."],
    unavailable: ["Unavailable", "Leave us a request and we will let you know when we can offer this format."],
    add: "Add to basket", order: "Order with delivery", request:"Notify me when available", pricePending:"Price to be confirmed", delivery: "Valencia · in stock, delivered today if you order before 17:00 or tomorrow from 17:00. With replacement, 3 working days · Peninsula · 2-5 working days"
  },
  es: {
    pending: ['Disponibilidad pendiente', 'Estamos comprobando la disponibilidad de este formato. Todavía no se puede pedir.'],
    unavailable: ['No disponible', 'Déjanos una solicitud y te avisaremos cuando podamos ofrecer este formato.'],
    add: 'Añadir a la cesta', order: 'Pedir con entrega', request:'Avisadme cuando esté disponible', pricePending:'Precio pendiente de confirmar', delivery: 'València · en stock, entrega hoy si pides antes de las 17:00 o mañana a partir de las 17:00. Con reposición, 2-3 días laborables · Península · 2-5 días laborables'
  },
  uk: {
    pending: ['Наявність уточнюється', 'Наявність цього формату уточнюємо. Поки його не можна замовити.'],
    unavailable: ['Недоступно', 'Залиште запит, і ми повідомимо, коли зможемо запропонувати цей варіант.'],
    add: 'Додати до кошика', order: 'Замовити з доставкою', request:'Повідомити про надходження', pricePending:'Ціна уточнюється', delivery: 'Валенсія · зі складу до 17:00 доставимо сьогодні, з 17:00 завтра. За звичайної закупівлі 2-3 робочі дні · Материк · 2-5 робочих днів'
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
    en: {ready:"Available for collection",missing:"Not available for collection",add:"Add to basket",
      note:"After the payment we will agree with you when to pick it up"},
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
  const optionMarkup = variants
    ? displayVariants.map(v => {
      const option = shopAvailability(product, v, language);
      const disabled = option.status === 'unavailable' || (pickupMode && !option.pickup);
      const kind = disabled ? 'disabled' : option.status === 'preorder' ? 'special' : option.pickup ? 'ready' : 'regular';
      const text = pickupMode && option.status !== 'unavailable'
        ? (option.pickup ? pickupText.ready : pickupText.missing)
        : kind === 'ready' ? ({ru:'На складе', uk:'На складі', en: "In stock", es:'En stock'})[language]
        : kind === 'regular' ? ({ru:'Обычная доставка', uk:'Звичайна доставка', en: "Standard delivery", es:'Entrega estándar'})[language]
        : option.label;
      const body = `<strong>${escape(translate(v.label))}${offerBadge(v)}</strong><small data-no-translate>${escape(text)}</small>`;
      const classes = `size availability-option sku-${kind}${v.id===p.id?' active':''}`;
      if (disabled) return `<span class="${classes} format-disabled" aria-disabled="true">${body}</span>`;
      return `<a href="${escape(variantHref(v.id))}" class="${classes}" data-variant="${escape(v.id)}" ${v.id===p.id?'aria-current="true"':''}>${body}</a>`;
    }).join('')
      : marketProduct && p.label ? `<span class="size active">${escape(translate(p.label))}</span>`
        : (p.sizes || []).map(s=>`<span class="size active">${escape(s)}</span>`).join('');
  const choices = optionMarkup
    ? `<span class="size-label">${escape(label)}</span><div class="size-options variant-options ${variants ? 'availability-options' : ''}" aria-label="${escape(label)}">${optionMarkup}</div>`
    : '';
  const options = atelierHasOptions(product.id)
    ? atelierOptionsMarkup(product.id, configuration, language, escape)
    : choices + (sizeNote ? `<p class="retail-note">${escape(sizeNote)}</p>` : '');
  const confirmationNote = {
    ru: 'Подтвердим наличие и сроки перед оплатой',
    en: "We will confirm availability and time before payment",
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
  const requestOrder = { ru: 'Запросить заказ', en: "Request", es: 'Solicitar pedido', uk: 'Запросити замовлення' };
  const action = pickupMode ? buyable ? pickupText.add : pickupText.missing
    : requestable ? (confirmOrder ? requestOrder[language] || requestOrder.ru : t.request) : !buyable && p.serverPriceConfirmed === false
    ? t.pricePending : specialAvailability ? (['on_hand','available'].includes(state) ? t.add : state === 'source_on_demand' ? t.order : t[state][0]) : (buyable ? 'Добавить в корзину' : 'Вариант недоступен');
  const weightUnit = language === 'en' ? 'kg' : language === 'es' ? 'kg' : 'кг';
  const priceNote = price === null || (!p.packageWeightKg && (specialAvailability || pickupMode)) ? '' : `<p class="retail-note">Цена товара${p.packageWeightKg ? ` · ${money(price / p.packageWeightKg)} / ${weightUnit}` : ''}${specialAvailability || pickupMode ? '' : `<br>${escape(buyable ? display.label : t[state][0])}`}</p>`;
  return productLayout(crumbs(product.name), productGallery(p, imageBlock, escape, language), `<span class="eyebrow">${escape(p.line || p.brand || '')}</span><h1>${escape(helpers.detailHeading || p.name || product.name)}</h1>${variants?`<p class="variant-current">${escape(label)}: ${escape(translate(p.label))}</p>`:''}<span class="detail-price-label">${variants?'Цена выбранного варианта':'Цена товара'}</span><div class="detail-price">${displayPrice}${oldPrice(p,money)}${offerBadge(p)}</div>${priceNote}${atelierDescriptionMarkup(product, language, escape) || `<p>${escape(translate(displayDescription || ''))}</p>`}${options}${selectedAvailability}<div class="buy-row">${buyable?`<div class="quantity"><button data-detail-qty="-1" aria-label="Уменьшить количество">${icon('minus')}</button><span id="detail-qty">${quantity}</span><button data-detail-qty="1" aria-label="Увеличить количество">${icon('plus')}</button></div>`:''}<button class="button" ${buyable?`data-buy="${escape(product.id)}"`:requestable?`data-request-availability="${escape(p.id)}"`:'disabled'}>${escape(action)} ${buyable?icon(state === 'source_on_demand' && specialAvailability ? 'arrow' : 'bag'):requestable?icon('arrow'):''}</button><button class="icon-button favorite-detail ${favorites.includes(product.id)?'selected':''}" data-favorite="${escape(product.id)}" aria-label="В избранное" aria-pressed="${favorites.includes(product.id)}">${icon('heart')}</button></div>${buyable?`<div class="detail-service">${icon('check')} ${pickupMode ? escape(pickupText.note) : `${timing ? escape(timing) + " · " : ""}<a class="text-link" href="#/info/delivery">${deliveryLinkLabel(language)}</a>`}</div>`:''}<p class="detail-import-note">${escape(importChargesNotice(language))}</p>${customerDetails(displayDetails, translate, escape, p.category)}`) + goodTogether(product);

}
