import { couponNote } from './sku-offers.js';
import { checkoutPhoneError, checkoutRequiredLabel, checkoutRequiredMark } from './checkout-field-validation.js?v=classic-checkout-20261201';
import { isCheckoutPhone } from './checkout-phone.js';
import { readCheckoutSession, writeCheckoutSession } from './checkout-draft.js';
import { showCheckoutReview } from './google-customer-reviews.js';
import { checkoutTotals, availableDeliverySlots, FREE_DELIVERY_FROM, DELIVERY_FEE, validateCheckout } from './checkout-model.js?v=classic-checkout-20261201';
import { isFreeLocalDeliveryAddress } from './shipping-policy.js?v=free-local-suissa-20261119';
import { locale, intlLocale, translate } from './locale.js?v=all-spain-final-20261128';
import { cartDeliveryKind, deliveryTiming, importChargesNotice } from './delivery-timing.js?v=all-spain-20261128';

const LEGACY_PREORDER_CHECKOUT_ENABLED = false;
const checkoutCopy = {
  ru: { addressSource: 'Как проверяется адрес', guest: 'Можно оформить без регистрации',
    deliverySlot: 'Выбранный интервал доставки', deliveryTime: 'Точное время доставки подтвердим отдельно',
    order: 'Посмотреть заказ', localArea: 'Валенсия и Xirivella', closed: 'Приём заказов пока закрыт',
    unpriced: 'Оплата пока недоступна: уточняется цена товара' },
  es: { addressSource: 'Cómo comprobamos la dirección', guest: 'Puedes comprar sin registrarte',
    deliverySlot: 'Franja de entrega elegida', deliveryTime: 'Te confirmaremos la hora exacta de entrega',
    order: 'Ver pedido', localArea: 'València y Xirivella', closed: 'En este momento no aceptamos pedidos',
    unpriced: 'Pago no disponible mientras confirmamos el precio de un producto' },
  uk: { addressSource: 'Як перевіряємо адресу', guest: 'Можна оформити без реєстрації',
    deliverySlot: 'Вибраний інтервал доставки', deliveryTime: 'Точний час доставки підтвердимо окремо',
    order: 'Переглянути замовлення', localArea: 'Валенсія та Ширівелья', closed: 'Приймання замовлень поки призупинено',
    unpriced: 'Оплата поки недоступна: уточнюємо ціну товару' }
};
const copy = key => checkoutCopy[locale()][key];

export function createCheckoutUI({ escape: e, icon, money, imageBlock, getItems, isReady, getPromo, applyPromo,
  refreshPromo = async () => {}, findOrder, productLabel, getCheckoutContext = () => ({}),
  getCheckoutProfile = () => null, saveCheckoutProfile = async () => {}, render, onPaid,
  onPaymentStart = () => {}, getCartActivityId = () => null,
  getRecurringChoice = () => null, recurringAccountEmail = () => '', isSignedIn = () => false }) {
  let formValues = { deliveryRegion: 'local' };
  let profileAccountId;
  let draftTouched = false;
  let promoError = '';
  let promoSkipped = false;
  let preview = null;
  let servicePreview = null;
  let supportEnabled = false;
  let accountsEnabled = false;
  let paymentsEnabled = false;
  let paymentError = '';
  let paymentReturn = null;
  let serviceError = '';
  let remainingAfterPayment = false;
  let shippingQuote = null;
  let urgentSent = null;
  let addressCheckId = 0;

  const draftKey = (accountId = profileAccountId) => accountId
    ? `catmandog-checkout-draft:${accountId}` : 'catmandog-checkout-draft';
  const currentPreview = () => preview && preview.signature === cartSignature(getItems()) &&
    JSON.stringify(preview.values) === JSON.stringify(formValues);
  function saveDraft() {
    writeCheckoutSession(draftKey(), { values: formValues, promoSkipped,
      review: currentPreview() ? { signature: preview.signature, promo: preview.promo, shippingQuote, urgentSent } : null });
  }
  function setPreview(values, items) {
    preview = { values, promo: selectedPromo(), signature: cartSignature(items) };
    saveDraft();
    location.hash = '/checkout/preview';
  }

  async function initialize() {
    try {
      const response = await fetch('/api/config', { credentials: 'same-origin' });
      if (!response.ok) return;
      const config = await response.json();
      const stagingBanner = globalThis.document?.querySelector?.('#staging-banner');
      if (stagingBanner && config.testEnvironment === true) {
        stagingBanner.textContent = locale() === 'es'
          ? 'ENTORNO DE PRUEBAS - pagos simulados, pedidos sin entrega'
          : locale() === 'uk'
            ? 'ТЕСТОВЕ СЕРЕДОВИЩЕ - тестові платежі, замовлення без доставки'
            : 'ТЕСТОВАЯ СРЕДА - тестовая оплата, заказы без доставки';
        stagingBanner.hidden = false;
      }
      supportEnabled = config.supportEnabled === true;
      accountsEnabled = config.accountsEnabled === true;
      paymentsEnabled = config.paymentsEnabled === true && config.ordersEnabled === true;
      if (/^#\/(support|returns|checkout)/.test(location.hash)) render();
    } catch { /* The local file preview has no API */ }
  }

  const cartSignature = items => JSON.stringify(items.map(item => [item.productId, item.variantId, item.qty, item.price, item.offerPercent || 0, item.configuration || null]));
  const orderKind = () => cartDeliveryKind(getItems());
  const orderTiming = (region = 'all') => {
    const kind = orderKind();
    return deliveryTiming(kind === 'standard' && getItems().some(item => item.saleStatus === 'preorder')
      ? 'supplier' : kind, locale(), region);
  };
  const field = (name, fallback = '') => e(formValues[name] ?? fallback);
  const checked = name => formValues[name] ? 'checked' : '';
  const selectedPromo = () => promoSkipped ? null : getPromo();
  function syncProfile() {
    const profile = getCheckoutProfile();
    const accountId = profile?.accountId || null;
    if (accountId !== profileAccountId) {
      const transferGuestDraft = profileAccountId === null && accountId && draftTouched;
      const draft = readCheckoutSession(draftKey(accountId));
      profileAccountId = accountId;
      const { accountId: ignored, ...saved } = profile || {};
      formValues = transferGuestDraft
        ? { ...saved, ...formValues }
        : draft?.values || { deliveryRegion: 'local', ...saved };
      draftTouched = Boolean(transferGuestDraft || draft?.values);
      promoSkipped = (transferGuestDraft ? promoSkipped : draft?.promoSkipped) === true;
      const review = transferGuestDraft ? null : draft?.review;
      preview = review ? { signature: review.signature, promo: review.promo, values: formValues } : null;
      shippingQuote = review?.shippingQuote ?? null;
      urgentSent = review?.urgentSent ?? null;
      if (transferGuestDraft) {
        saveDraft();
        writeCheckoutSession(draftKey(null), null);
      }
    }
    return Boolean(profile);
  }
  const nationalLabel = () => ({ ru: 'Доставка по всей Испании',
    es: 'Envío a toda España', uk: 'Доставка всією Іспанією' })[locale()] || 'Доставка по всей Испании';
  const nationalChoice = () => ({ ru: 'Остальная Испания, включая острова, Сеуту и Мелилью',
    es: 'Resto de España, incluidas las islas, Ceuta y Melilla',
    uk: 'Решта Іспанії, включно з островами, Сеутою й Мелільєю' })[locale()] || 'Остальная Испания';
  const nationalCaption = () => ({
    ru: 'Доставка по Испании: до 49 € - 9,99 €, от 49 € - 3,99 €, от 99 € - бесплатно. Проверьте адрес и стоимость доставки перед оплатой.',
    es: 'Envío a España: 9,99 € hasta 49 €, 3,99 € desde 49 €, gratis desde 99 €. Comprueba la dirección y el coste de envío antes de pagar.',
    uk: 'Доставка Іспанією: до 49 € - 9,99 €, від 49 € - 3,99 €, від 99 € - безплатно. Перевірте адресу й вартість доставки перед оплатою.'
  })[locale()];
  const purchaseTermsNote = () => locale() === 'es'
    ? '<p class="checkout-terms">Antes de pagar, consulta las <a class="text-link" href="/purchase-terms-es.html">condiciones de compra y devoluciones</a></p>'
    : locale() === 'uk'
      ? '<p class="checkout-terms">Перед оплатою ознайомтеся з <a class="text-link" href="/purchase-terms-uk.html">умовами купівлі та повернення</a></p>'
      : '<p class="checkout-terms">Перед оплатой ознакомьтесь с <a class="text-link" href="/purchase-terms.html">условиями покупки и возврата</a></p>';
  const addressSourceNote = () => `<p class="checkout-address-source">${locale() === 'es'
    ? 'Comprobamos la dirección con los datos de' : locale() === 'uk'
      ? 'Перевіряємо адресу за даними' : 'Проверяем адрес по справочнику'} <a href="https://www.cartociudad.es/" target="_blank" rel="noopener noreferrer">CartoCiudad (CNIG)</a>${locale() === 'es'
      ? ' y los distritos con los datos del' : locale() === 'uk'
        ? ', а райони - за даними' : ', а районы - по данным'} <a href="https://opendata.vlci.valencia.es/es/dataset/districtes-distritos" target="_blank" rel="noopener noreferrer">Ajuntament de València</a></p>`;
  const localZoneHelp = () => `<p class="checkout-help">${locale() === 'es'
    ? '¿Tu dirección de Valencia o Xirivella no aparece en la zona local?'
    : locale() === 'uk' ? 'Вашу адресу у Валенсії чи Ширівельї не визначено як місцеву?'
      : 'Ваш адрес в Валенсии или Xirivella не определяется как местный?'} <a class="text-link" href="${supportEnabled ? '#/support' : 'mailto:support@catmandog.es?subject=Local%20delivery%20address'}">${locale() === 'es'
    ? 'Escríbenos' : locale() === 'uk' ? 'Напишіть нам' : 'Напишите нам'}</a>${locale() === 'es'
    ? ' y comprobaremos la entrega personalmente' : locale() === 'uk'
      ? ' - перевіримо можливість доставки вручну' : ' - проверим возможность доставки вручную'}</p>`;
  const progress = (step, urgent = false) => `<ol class="rc-flow-progress" aria-label="Этапы заказа">${['Корзина','Доставка',urgent ? 'Заявка' : 'Оплата','Готово'].map((label, index) => `<li class="${index === step ? 'current' : index < step ? 'done' : ''}"><span>${index + 1}</span>${label}</li>`).join('')}</ol>`;
  function deliveryStep(context) {
    if (formValues.deliveryRegion !== 'national' && orderKind() !== 'standard') return `<section class="checkout-section"><div class="checkout-section-head"><span>03</span><div><h2>Товар под заказ</h2><p>${orderTiming()}. Точный день согласуем после проверки заказа</p></div></div><input type="hidden" name="deliveryMode" value="preorder"></section>`;
    if (formValues.deliveryRegion === 'national') return `<input type="hidden" name="deliveryMode" value="national">${orderKind() !== 'standard' ? `<p class="checkout-help">${orderTiming()}</p>` : ''}`;
    if (formValues.urgent === 'yes') return `<section class="checkout-section"><div class="checkout-section-head"><span>03</span><div><h2>Срочная доставка</h2><p>Укажите, когда вам нужен заказ. Мы проверим возможность и позвоним до оплаты</p></div></div><input type="hidden" name="deliveryMode" value="urgent"><div class="checkout-fields"><label class="checkout-wide">${checkoutRequiredLabel('Когда нужен заказ')}<input name="deadline" required maxlength="160" value="${field('deadline')}" placeholder="Например, сегодня до 20:00"></label></div><p class="checkout-help">Сумму и время согласуем по телефону. Затем пришлём персональную ссылку на оплату</p></section>`;
    if (LEGACY_PREORDER_CHECKOUT_ENABLED && context.hasSupplier) return `<section class="checkout-section"><div class="checkout-section-head"><span>03</span><div><h2>Доставка товара под заказ</h2><p>Доставка за 24-48 часов. Точное время подтвердим после оформления</p></div></div><input type="hidden" name="deliveryMode" value="preorder"><p class="checkout-help">${context.group === 'all' ? 'Если в заказе есть обычные товары, привезём всё вместе после поступления товара под заказ' : 'Эту доставку оформляем отдельно'}</p></section>`;
    const slots = availableDeliverySlots(new Date(), 7);
    const days = [...new Set(slots.map(slot => slot.date))];
    const day = days.includes(formValues.deliveryDay) ? formValues.deliveryDay
      : days.includes(formValues.deliverySlot?.split('|')[0]) ? formValues.deliverySlot.split('|')[0] : days[0];
    const daySlots = slots.filter(slot => slot.date === day);
    const selected = daySlots.some(slot => `${slot.date}|${slot.window}` === formValues.deliverySlot)
      ? formValues.deliverySlot : '';
    const dayLabel = date => {
      const slot = slots.find(option => option.date === date);
      const prefix = slot.day === 1 ? ({ ru: 'Завтра', es: 'Mañana', uk: 'Завтра' })[locale()]
        : new Intl.DateTimeFormat(intlLocale(), { weekday: 'long' }).format(new Date(`${date}T12:00:00Z`));
      const calendarDate = new Intl.DateTimeFormat(intlLocale(), { day: 'numeric', month: 'long' }).format(new Date(`${date}T12:00:00Z`));
      return `${prefix}, ${calendarDate}`;
    };
    const selectArrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    return `<section class="checkout-section"><div class="checkout-section-head"><span>03</span><div><h2>Желаемое время доставки</h2></div></div><input type="hidden" name="deliveryMode" value="slot"><div class="checkout-slot-picker"><label class="checkout-day-label">Желаемый день<span class="checkout-day-select"><select name="deliveryDay">${days.map(date => `<option value="${date}" ${day === date ? 'selected' : ''}>${e(dayLabel(date))}</option>`).join('')}</select>${selectArrow}</span></label><fieldset class="checkout-window-options"><legend>Желаемый интервал ${checkoutRequiredMark}</legend>${daySlots.map(slot => `<label class="checkout-choice"><input type="radio" name="deliverySlot" value="${slot.date}|${slot.window}" ${selected === `${slot.date}|${slot.window}` ? 'checked' : ''} required><span><strong>${slot.label}</strong></span></label>`).join('')}</fieldset></div></section>`;
  }
  const itemsList = items => `<div class="checkout-items rc-flow-summary-list">${items.map(item => `<div class="checkout-item rc-flow-summary-item">${imageBlock(item.image)}<div><strong>${e(item.name)}</strong><small>${e(item.variant || '1 шт')} · ${item.qty} шт × ${money(item.price)}${item.offerPercent ? ` (-${item.offerPercent}%)` : ''}</small></div><strong>${money(item.price * item.qty)}</strong></div>`).join('')}</div>`;
  const summary = (items, promo, national = null, address = formValues, reviewed = false) => {
    if (formValues.urgent === 'yes' && formValues.deliveryRegion !== 'national') {
      const totals = checkoutTotals(items, promo);
      return `<aside class="checkout-summary rc-flow-summary"><h2>Ваша заявка</h2>${itemsList(items)}${couponNote(items, promo, locale())}<div class="summary-line rc-flow-total-line"><span>Товары</span><strong>${money(totals.products)}</strong></div><div class="summary-line rc-flow-total-line"><span>Срочная доставка</span><strong>Уточним по телефону</strong></div><p class="checkout-caption">Итоговую сумму согласуем до отправки ссылки на оплату</p></aside>`;
    }
    const pendingNational = formValues.deliveryRegion === 'national' && !national;
    const totals = checkoutTotals(items, promo, national?.deliveryCents ?? null,
      address.deliveryRegion === 'national' ? null : address);
    const localCaption = promo?.freeShipping && items.some(item => !item.offerPercent) ? 'Бесплатная доставка по промокоду' : isFreeLocalDeliveryAddress(address)
      ? ({ es: 'Entrega gratuita para esta dirección', uk: 'Безкоштовна доставка за вказаною адресою',
        ru: 'Бесплатная доставка по указанному адресу' })[locale()]
      : `Бесплатная доставка от ${money(FREE_DELIVERY_FROM)} после скидки или по купону на доставку. Ниже порога - ${money(DELIVERY_FEE)}.`;
    return `<aside class="checkout-summary rc-flow-summary"><h2>Ваш заказ</h2>${itemsList(items)}${couponNote(items, promo, locale())}<div class="summary-line rc-flow-total-line"><span>Товары</span><strong>${money(totals.subtotal)}</strong></div>${totals.discount ? `<div class="summary-line rc-flow-total-line"><span>Промокод ${e(promo.code || '')}</span><strong>−${money(totals.discount)}</strong></div>` : ''}<div class="summary-line rc-flow-total-line"><span>${pendingNational || national ? nationalLabel() : 'Доставка по Валенсии и рядом'}</span><strong>${pendingNational && !promo?.freeShipping ? 'После проверки' : totals.freeDelivery || promo?.freeShipping ? 'Бесплатно' : money(totals.delivery)}</strong></div><div class="summary-line total rc-flow-total-line rc-flow-total"><span>${pendingNational || national ? 'Итого к оплате' : 'Итого с IVA'}</span><strong>${pendingNational ? 'После проверки' : money(totals.total)}</strong></div>${reviewed ? '' : `<p class="checkout-caption">${promo?.freeShipping ? 'Бесплатная доставка по промокоду' : pendingNational ? nationalCaption() : localCaption}</p>`}${(pendingNational || national) && /^(35|38|51|52)/.test(String(address.postcode || formValues.postcode || "")) ? `<p class="checkout-caption">${e(importChargesNotice(locale()))}</p>` : ""}</aside>`;
  };

  function page() {
    const signedIn = syncProfile();
    const items = getItems();
    if (orderKind() !== 'standard') formValues.urgent = 'no';
    if (!items.length) return `<div class="page checkout-page"><h1>Оформление заказа</h1><p>Корзина пуста</p><a class="button" href="#/catalog">Выбрать товары ${icon('arrow')}</a></div>`;
    if (!isReady()) return `<div class="page checkout-page"><h1>Проверьте варианты в корзине</h1><p>Для оформления каждому товару нужна конкретная фасовка и цена</p><a class="button" href="#/cart">Вернуться в корзину ${icon('arrow')}</a></div>`;
    const context = getCheckoutContext();
    const promo = selectedPromo();
    const saveControls = signedIn
      ? `<label class="checkout-check checkout-save-details"><input type="checkbox" name="saveDetails" ${checked('saveDetails')}><span>Сохранить контакты и адрес в аккаунте для следующего заказа</span></label>`
      : accountsEnabled ? `<p class="checkout-account-note">${copy('guest')}. <a class="text-link" href="#/account/login?return=checkout">Войти</a> или <a class="text-link" href="#/account/register?return=checkout">Создать аккаунт</a></p>` : '';
    return `<div class="page checkout-page rc-flow-page live-order-page"><div class="checkout-head"><a class="text-link" href="#/cart">${icon('arrow')} Вернуться в корзину</a><span>${formValues.deliveryRegion === 'national' ? nationalLabel() : 'Местная доставка по Валенсии и рядом'}</span></div>${progress(1, formValues.urgent === 'yes')}<div class="rc-flow-heading"><h1>${context.group === 'stock' ? 'Доставка доступных товаров' : 'Оформление заказа'}</h1>${context.group === 'stock' ? '<p>Товары под заказ останутся в корзине для отдельного оформления</p>' : ''}</div><div class="checkout-layout rc-flow-layout"><form id="checkout-form" class="checkout-form" data-checkout-form novalidate><section class="checkout-section"><div class="checkout-section-head"><span>01</span><div><h2>Как с вами связаться</h2></div></div><div class="checkout-fields"><label>${checkoutRequiredLabel('Имя и фамилия')}<input name="name" required autocomplete="name" maxlength="100" value="${field('name')}" placeholder="Как к вам обращаться"></label><label>${checkoutRequiredLabel('Email')}<input type="email" name="email" required autocomplete="email" maxlength="160" value="${field('email')}" placeholder="name@example.com"></label><label>${checkoutRequiredLabel('Телефон')}<input type="tel" name="phone" required autocomplete="tel" minlength="6" maxlength="24" value="${field('phone')}" placeholder="+34 600 000 000"></label><label class="checkout-check"><input type="checkbox" name="whatsapp" ${checked('whatsapp')}><span>Можно связаться со мной в WhatsApp по этому номеру</span></label></div></section><section class="checkout-section"><div class="checkout-section-head"><span>02</span><div><h2>Куда доставить</h2></div></div><div class="checkout-delivery-options"><label class="checkout-choice"><input type="radio" name="deliveryRegion" value="local" ${formValues.deliveryRegion === 'local' ? 'checked' : ''}><span><strong>${copy('localArea')}</strong><small>${selectedPromo()?.freeShipping ? 'Удобный интервал · бесплатно по промокоду' : 'Удобный интервал · 3,99 €, бесплатно от 49 €'}</small></span></label><label class="checkout-choice"><input type="radio" name="deliveryRegion" value="national" ${formValues.deliveryRegion === 'national' ? 'checked' : ''}><span><strong>${nationalChoice()}</strong><small>${orderTiming('national')}</small></span></label></div><div class="checkout-fields"><label>${checkoutRequiredLabel('Город')}${formValues.deliveryRegion === 'national' ? `<input name="city" value="${field('city')}" required autocomplete="address-level2" placeholder="Например, Madrid">` : `<input name="city" value="${field('city', 'València')}" required autocomplete="address-level2" placeholder="València">`}</label><label>${checkoutRequiredLabel('Почтовый индекс')}<input name="postcode" required inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" value="${field('postcode')}" placeholder="${formValues.deliveryRegion === 'national' ? '28001' : '46001'}"></label><label class="checkout-wide">${checkoutRequiredLabel('Улица')}<input name="street" required autocomplete="address-line1" maxlength="120" value="${field('street')}" placeholder="Название улицы"></label><p class="checkout-error checkout-wide" role="alert" tabindex="-1" data-checkout-address-error></p><label>${checkoutRequiredLabel('Номер дома')}<input name="building" required maxlength="16" value="${field('building')}" placeholder="12"></label><label>Квартира, этаж, дверь <small>Если есть</small><input name="apartment" autocomplete="address-line2" maxlength="80" value="${field('apartment')}" placeholder="2 этаж, дверь 4"></label><label class="checkout-wide">Комментарий для доставки <small>Необязательно</small><textarea name="note" rows="2" maxlength="300" placeholder="Код домофона или удобный вход">${field('note')}</textarea></label></div>${paymentsEnabled || formValues.deliveryRegion === 'local' ? `<details class="checkout-address-details"><summary>${copy('addressSource')}</summary>${paymentsEnabled ? addressSourceNote() : ''}${formValues.deliveryRegion === 'local' ? localZoneHelp() : ''}</details>` : ''}${saveControls}</section>${formValues.deliveryRegion === 'national' ? '' : `<section class="checkout-section"><h2>Как оформить доставку</h2><div class="checkout-delivery-options"><label class="checkout-choice"><input type="radio" name="urgent" value="no" ${formValues.urgent === 'yes' ? '' : 'checked'}><span><strong>Обычная доставка</strong><small>${orderKind() !== 'standard' ? orderTiming() : 'Доставка за 24-48 часов. Выберите удобный интервал'}</small></span></label><label class="checkout-choice"><input type="radio" name="urgent" value="yes" ${formValues.urgent === 'yes' ? 'checked' : ''}><span><strong>Нужно срочно</strong><small>Сначала заявка и звонок, оплата после согласования</small></span></label></div></section>`}${deliveryStep(context)}<section class="checkout-section"><div class="checkout-section-head"><span>04</span><div><h2>${translate('Промокод')}</h2></div></div><div class="checkout-promo"><label><span class="visually-hidden">Промокод</span><input name="promoCode" value="${field('promoCode', promo?.code || '')}" maxlength="40" placeholder="Введите код"></label><button type="button" class="button outline" data-checkout-promo>Применить</button>${promo ? '<button type="button" class="button outline" data-checkout-promo-remove>Без промокода</button>' : ''}</div>${promoError ? `<p class="checkout-error" role="alert">${e(promoError)}</p>` : ''}<a class="checkout-coupon-help" href="#/coupon">Промокод не сработал? Сообщить нам</a></section><p class="checkout-error" data-checkout-error role="alert"></p><button class="button checkout-next" type="submit">Проверить данные ${icon('arrow')}</button></form>${summary(items, promo)}</div><div class="checkout-after"><a href="#/support">Нужна помощь с заказом ${icon('arrow')}</a></div></div>`;
  }

  function slotText(day, window) {
    const date = new Date(`${day}T12:00:00Z`);
    const time = { '10-14': '10:00-14:00', '14-20': '14:00-20:00' }[window];
    if (!time || !Number.isFinite(date.getTime())) return '';
    const calendarDate = new Intl.DateTimeFormat(intlLocale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
    return `${calendarDate}, ${time} ${({ ru: 'по Валенсии', es: '(hora de Valencia)', uk: 'за часом Валенсії' })[locale()]}`;
  }

  function previewPage() {
    syncProfile();
    const items = getItems();
    if (!isReady() || !currentPreview()) return `<div class="page checkout-page"><h1>Проверьте корзину ещё раз</h1><p>Состав заказа изменился или данные оформления не сохранились после обновления страницы</p><a class="button" href="#/checkout">К оформлению ${icon('arrow')}</a></div>`;
    const { values, promo } = preview;
    const context = getCheckoutContext();
    if (!isCheckoutPhone(values.phone))
      return `<div class="page checkout-page"><h1>${checkoutPhoneError(locale())}</h1><a class="button" href="#/checkout">Изменить данные ${icon('arrow')}</a></div>`;
    if (values.deliveryMode === 'slot' && validateCheckout(values))
      return `<div class="page checkout-page"><h1>Интервал больше недоступен</h1><p>Выберите другой день и время доставки</p><a class="button" href="#/checkout">Изменить доставку ${icon('arrow')}</a></div>`;
    const paymentAvailable = paymentsEnabled && context.pricesConfirmed !== false;
    const recurring = getRecurringChoice();
    const recurringPreview = recurring && values.deliveryMode !== 'urgent'
      ? `<section class="checkout-section recurring-review"><h2>Регулярный заказ</h2><p>${recurring.items.length ? `После оплаты сохраним ${recurring.items.length} ${recurring.items.length === 1 ? 'товар' : 'товара'} для проверки каждые ${recurring.cadenceWeeks} недели. Будущие покупки оплачиваются только после вашего подтверждения` : 'Выберите товары для повторения в корзине'}</p><a class="text-link" href="#/cart">Изменить выбор ${icon('arrow')}</a></section>` : '';
    const address = `${values.street}, ${values.building}${values.apartment ? ', ' + values.apartment : ''}, ${values.postcode} ${values.city}`;
    const [day, window] = values.deliverySlot?.split('|') || [];
    const when = values.deliveryMode === 'urgent' ? `${({ ru: 'Срочно', es: 'Urgente', uk: 'Терміново' })[locale()]}: ${values.deadline}` : values.deliveryMode === 'national' ? orderTiming('national') : values.deliveryMode === 'preorder' ? orderTiming() : values.deliveryMode === 'slot' ? slotText(day, window) : values.deliveryMode === 'soon' ? 'Сегодня, как можно скорее' : `${values.deliveryDate}, ${values.deliveryTime}`;
    const states = values.deliveryMode === 'urgent' ? `<section class="checkout-state-examples"><h2>${urgentSent ? 'Заявка отправлена' : 'Срочная заявка'}</h2><p>${urgentSent ? 'Мы проверим товары и доставку, затем позвоним вам. Оплата пока не требуется' : paymentAvailable ? 'Мы проверим возможность срочной доставки и позвоним. После согласования отправим персональную ссылку на оплату' : 'Приём заявок пока закрыт'}</p>${paymentError ? `<p class="checkout-error" role="alert">${e(paymentError)}</p>` : ''}${!urgentSent && paymentAvailable ? `<button type="button" class="button" data-urgent-send>Отправить заявку ${icon('arrow')}</button>` : ''}</section>` : paymentAvailable ? `<section class="checkout-state-examples checkout-payment-actions">${paymentError ? `<p class="checkout-error" role="alert">${e(paymentError)}</p>${/адрес|зоны местной доставки/i.test(paymentError) ? localZoneHelp() : ''}` : ''}${purchaseTermsNote()}<button type="button" class="button" data-checkout-pay>Перейти к оплате ${icon('arrow')}</button></section>` : `<section class="checkout-state-examples"><h2>Оплата картой</h2><p>${copy(context.pricesConfirmed === false ? 'unpriced' : 'closed')}</p><button type="button" class="button" disabled>Перейти к оплате ${icon('arrow')}</button></section>`;
    return `<div class="page checkout-page rc-flow-page live-order-page">${progress(2, values.deliveryMode === 'urgent')}<div class="rc-flow-heading"><h1>Всё верно?</h1><p>${values.deliveryMode === 'urgent' ? 'Проверьте данные перед отправкой заявки' : 'Проверьте данные и итоговую сумму перед оплатой'}</p></div><div class="checkout-layout rc-flow-layout"><div class="checkout-preview"><section class="checkout-section"><h2>Доставка</h2><dl><div><dt>Получатель</dt><dd>${e(values.name)}</dd></div><div><dt>Адрес</dt><dd>${e(address)}</dd></div><div><dt>Когда удобно</dt><dd>${e(when)}</dd></div><div><dt>Телефон</dt><dd>${e(values.phone)}${values.whatsapp ? ' · WhatsApp' : ''}</dd></div><div><dt>Email</dt><dd>${e(values.email)}</dd></div>${values.note ? `<div><dt>Комментарий</dt><dd>${e(values.note)}</dd></div>` : ''}</dl></section>${recurringPreview}<a class="text-link" href="#/checkout">Изменить данные</a>${values.deliveryMode === 'urgent' ? states : ''}</div>${values.deliveryMode === 'urgent' ? summary(items, promo, null, values) : `<div class="checkout-review-payment">${summary(items, promo, values.deliveryMode === 'national' ? shippingQuote : null, values, true)}${states}</div>`}</div></div>`;
  }

  function resultPage(kind, params = new URLSearchParams()) {
    if (kind === 'failed' || params.has('session_id'))
      return liveResultPage(kind, params);
    return `<div class="page checkout-page"><h1>Заказ не найден</h1><p>Вернитесь к оформлению, чтобы проверить товары и данные доставки</p><a class="button" href="#/cart">В корзину ${icon('arrow')}</a></div>`;
  }

  function servicePage(kind, params = new URLSearchParams()) {
    const returning = kind === 'return';
    const title = returning ? 'Запрос на возврат' : 'Помощь с заказом';
    const orderNumber = params.get('order') || '';
    const accountOrder = findOrder?.(orderNumber) || null;
    const linkedOrder = accountOrder;
    const selectedProduct = params.get('product') || '';
    const saved = servicePreview?.kind === kind && servicePreview.routeOrderNumber === orderNumber;
    const draftValues = saved ? servicePreview.values : {};
    const emailPrefill = draftValues.email || '';
    const back = accountOrder ? `#/account/orders/${encodeURIComponent(accountOrder.id)}` : '#/info/delivery';
    const choices = linkedOrder?.items.map(item => {
      const key = `${item.productId}|${item.variantId || ''}`;
      const label = productLabel?.(item) || item.name || 'Товар';
      return `<option value="${e(label)}" data-product-id="${e(item.productId)}" data-variant-id="${e(item.variantId || '')}" data-qty="${item.qty}" ${selectedProduct === key || (!selectedProduct && draftValues.product === label) ? 'selected' : ''}>${e(label)}</option>`;
    }).join('') || '';
    const selectArrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    const productField = linkedOrder
      ? `<label class="checkout-wide">${returning ? 'Товар (при наличии)' : 'Товар (если вопрос о товаре)'}<span class="service-select"><select name="product"><option value="">${returning ? 'Выберите товар из заказа (при наличии)' : 'Весь заказ'}</option>${choices}</select>${selectArrow}</span></label>`
      : `<label class="checkout-wide">${returning ? 'Товар (при наличии)' : 'Товар (если вопрос о товаре)'}<input name="product" maxlength="120" value="${e(draftValues.product || '')}" placeholder="Название товара и фасовка"></label>`;
    const selectedQuantity = linkedOrder?.items.find(item => `${item.productId}|${item.variantId || ''}` === selectedProduct ||
      (draftValues.product && productLabel?.(item) === draftValues.product))?.qty || 99;
    const quantityField = returning ? `<label>Количество<input type="number" name="quantity" min="1" max="${selectedQuantity}" value="${e(Math.min(Number(draftValues.quantity) || 1, selectedQuantity))}" required></label>` : '';
    const topicField = returning ? '' : `<label class="checkout-wide">Тема<span class="service-select"><select name="topic">${['Вопрос о заказе', 'Доставка', 'Товар', 'Другое'].map(value => `<option value="${e(value)}" ${draftValues.topic === value ? 'selected' : ''}>${value}</option>`).join('')}</select>${selectArrow}</span></label>`;
    const sent = saved && servicePreview.sent === true;
    const demoNumber = saved && /^DEMO-/.test(servicePreview.values.orderNumber || '');
    const draft = saved ? `<div class="checkout-preview-notice service-draft" id="service-preview" role="status">${icon(sent ? 'check' : 'shield')} <div><strong>${sent ? 'Обращение отправлено' : 'Проверьте обращение'}</strong><p>${sent ? 'Мы сохранили обращение и ответим на указанный email' : supportEnabled ? demoNumber ? 'Демозаказ служит примером. Для настоящего обращения откройте форму без демонстрационного номера.' : 'Проверьте данные и отправьте обращение.' : 'Это черновик. Сообщение не отправлено.'}</p>${supportEnabled && demoNumber ? `<a class="text-link" href="#/${returning ? 'returns' : 'support'}">Открыть новую форму</a>` : ''}<dl><div><dt>Заказ</dt><dd>${e(servicePreview.values.orderNumber || 'Не указан')}</dd></div><div><dt>Email</dt><dd>${e(servicePreview.values.email)}</dd></div><div><dt>Товар</dt><dd>${e(servicePreview.values.product || 'Весь заказ')}</dd></div>${returning ? `<div><dt>Количество</dt><dd>${e(servicePreview.values.quantity)}</dd></div>` : ''}${!returning ? `<div><dt>Тема</dt><dd>${e(servicePreview.values.topic)}</dd></div>` : ''}<div><dt>Сообщение</dt><dd>${e(servicePreview.values.message)}</dd></div></dl>${serviceError ? `<p class="checkout-error" role="alert">${e(serviceError)}</p>` : ''}${supportEnabled && !sent && !demoNumber ? `<button type="button" class="button" data-service-send>Отправить обращение ${icon('arrow')}</button>` : ''}</div></div>` : '';
    const formNote = supportEnabled
      ? 'Сначала проверьте обращение, затем отправьте его.'
      : 'Это предварительный просмотр. Сообщение не отправляется и не сохраняется.';
    return `<div class="page checkout-page service-page">
      <a class="text-link" href="${back}">${icon('arrow')} ${linkedOrder ? 'К заказу' : 'Доставка и возврат'}</a>
      <span class="checkout-eyebrow">Мы рядом</span><h1>${title}</h1>
      <p class="checkout-lead">${returning ? 'Сообщите, от какого товара вы отказываетесь. Объяснять причину не нужно' : 'Опишите вопрос, чтобы мы могли найти ваш заказ и помочь'}</p>
      <div class="service-layout"><form class="checkout-form checkout-section" data-service-form="${kind}">
        <div class="checkout-fields">
          <label>Номер заказа (при наличии)<input name="orderNumber" ${linkedOrder ? 'readonly' : ''} maxlength="40" value="${e(orderNumber || draftValues.orderNumber || '')}" placeholder="CMD-0000"></label>
          <label>Email для ответа<input type="email" name="email" required autocomplete="email" maxlength="160" value="${e(emailPrefill)}" placeholder="name@example.com"></label>
          ${productField}${quantityField}${topicField}
          <label class="checkout-wide">${returning ? 'Сообщение о возврате' : 'Ваш вопрос'}<textarea name="message" required minlength="10" maxlength="1200" rows="5" placeholder="Расскажите подробнее">${e(draftValues.message || (returning ? (locale() === 'es' ? 'Comunico mi decisión de desistir de la compra a distancia' : 'Сообщаю об отказе от дистанционной покупки') : ''))}</textarea></label>
        </div>
        <div class="service-form-footer"><p>${formNote}</p><button class="button" type="submit">Проверить обращение ${icon('arrow')}</button></div>
      </form><aside class="checkout-summary"><h2>Что будет дальше</h2><p>${supportEnabled ? 'После отправки обращение попадёт к команде. Для ответа используем указанный email.' : 'После подключения поддержки обращения будут привязаны к заказу. Мы покажем статус и способ связи с командой.'}</p><a class="text-link" href="${back}">${linkedOrder ? 'Вернуться к заказу' : 'Доставка и возврат'}</a></aside></div>${draft}</div>`;
  }

  function remember(form) {
    syncProfile();
    const formData = new FormData(form);
    const values = Object.fromEntries(formData.entries());
    values.whatsapp = formData.has('whatsapp');
    values.saveDetails = formData.has('saveDetails');
    if (['city', 'postcode', 'street', 'building', 'deliveryRegion'].some(name => values[name] !== formValues[name])) {
      const addressError = form.querySelector?.('[data-checkout-address-error]');
      if (addressError) addressError.textContent = '';
    }
    formValues = values;
    draftTouched = true;
    saveDraft();
    return values;
  }

  function capture(form) { if (form) remember(form); }

  async function startPayment(button) {
    if (!paymentsEnabled || getCheckoutContext().pricesConfirmed === false ||
        !currentPreview()) return;
    button.disabled = true;
    paymentError = '';
    const items = getItems();
    const { values, promo } = preview;
    try {
      const recurring = getRecurringChoice();
      if (recurring && !recurring.items.length) throw new Error('Выберите товары для регулярного заказа в корзине');
      if (recurring && recurringAccountEmail().toLowerCase() !== String(values.email).toLowerCase())
        throw new Error('Для регулярного заказа укажите email вашего кабинета');
      const deliveryError = validateCheckout(values);
      if (deliveryError) throw new Error(deliveryError);
      const request = (path, body) => fetch(path, { method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const lines = items.map(item => ({ productId: item.productId, variantId: item.variantId, qty: item.qty, ...(item.configuration ? { configuration:item.configuration } : {}) }));
      const quoteResponse = await request('/api/checkout/quote', { items: lines,
        promoCode: promo?.code || '', skipSavedPromo: promoSkipped, email: values.email, phone: values.phone,
        address: { city: values.city, postcode: values.postcode,
          street: values.street, building: values.building }, delivery: { mode: values.deliveryMode } });
      const quote = await quoteResponse.json().catch(() => ({}));
      if (!quoteResponse.ok || !quote.orderable) throw new Error(quote.error || 'Проверьте цену и наличие товаров');
      const shownTotal = Math.round(checkoutTotals(items, promo,
        values.deliveryMode === 'national' ? shippingQuote?.deliveryCents : null,
        values.deliveryMode === 'national' ? null : values).total * 100);
      if (quote.totalCents !== shownTotal) {
        await refreshPromo().catch(() => {});
        preview.promo = selectedPromo();
        if (quote.totalCents === Math.round(checkoutTotals(items, preview.promo,
          values.deliveryMode === 'national' ? shippingQuote?.deliveryCents : null,
          values.deliveryMode === 'national' ? null : values).total * 100))
          throw new Error('Скидка обновлена. Проверьте итог и нажмите оплату ещё раз');
        throw new Error(`Итоговая цена изменилась: ${money(quote.totalCents / 100)}. Обновите корзину перед оплатой`);
      }
      const signature = JSON.stringify([preview.signature, values, promo?.code || '', recurring]);
      const saved = readCheckoutSession('catmandog-payment-attempt');
      const key = saved?.signature === signature ? saved.key : crypto.randomUUID();
      writeCheckoutSession('catmandog-payment-attempt', { key, signature, cartSignature: preview.signature });
      saveDraft();
      const payload = { items: lines, expectedTotalCents: quote.totalCents, promoCode: promo?.code || '', skipSavedPromo: promoSkipped,
        idempotencyKey: key, locale: locale(), cartId: getCartActivityId(), recurring,
        name: values.name, email: values.email, phone: values.phone, whatsapp: values.whatsapp,
        address: { city: values.city, postcode: values.postcode, street: values.street,
          building: values.building, apartment: values.apartment, note: values.note },
        delivery: values.deliveryMode === 'national' ? { mode: 'national' }
          : values.deliveryMode === 'preorder' ? { mode: 'preorder' }
          : values.deliveryMode === 'slot' ? { mode: 'slot', date: values.deliverySlot.split('|')[0], window: values.deliverySlot.split('|')[1] }
          : values.deliveryMode === 'soon' ? { mode: 'soon' }
          : { mode: 'scheduled', date: values.deliveryDate, time: values.deliveryTime } };
      const response = await request('/api/checkout/start', payload);
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !/^https:\/\/checkout\.stripe\.com\//.test(result.url || ''))
        throw new Error(result.error || 'Не удалось открыть безопасную оплату');
      onPaymentStart();
      location.assign(result.url);
    } catch (error) {
      await refreshPromo().catch(() => {});
      if (preview) { preview.promo = selectedPromo(); saveDraft(); }
      paymentError = error.message;
      button.disabled = false;
      render();
    }
  }

  async function sendUrgent(button) {
    if (!preview || preview.values.deliveryMode !== 'urgent' || urgentSent ||
        preview.signature !== cartSignature(getItems())) return;
    button.disabled = true;
    paymentError = '';
    const values = preview.values;
    try {
      const response = await fetch('/api/urgent-requests', { method: 'POST',
        credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: values.name, email: values.email, phone: values.phone,
          promoCode: preview.promo?.code || '', skipSavedPromo: promoSkipped,
          whatsapp: values.whatsapp, deadline: values.deadline, locale: locale(),
          address: { city: values.city, postcode: values.postcode, street: values.street,
            building: values.building, apartment: values.apartment, note: values.note },
          items: getItems().map(item => ({ productId: item.productId,
            variantId: item.variantId, qty: item.qty, ...(item.configuration ? { configuration:item.configuration } : {}) })) }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.accepted) throw new Error(result.error || 'Не удалось отправить заявку');
      urgentSent = result.id;
      saveDraft();
    } catch (error) { paymentError = error.message; button.disabled = false; }
    render();
  }

  async function loadPaymentReturn(sessionId) {
    try {
      const response = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`,
        { credentials: 'same-origin' });
      const result = await response.json().catch(() => ({}));
      paymentReturn = { sessionId, ...(response.ok ? result : { error: result.error || 'Заказ пока не найден' }) };
      if (result.paymentStatus === 'paid') {
        try {
          const clearedKey = `catmandog-paid-session:${sessionId}`;
          if (!localStorage.getItem(clearedKey) && Array.isArray(result.items)) {
            remainingAfterPayment = onPaid?.(result.items, result.promoApplied === true,
              { ...result, sessionId }) === true;
            localStorage.setItem(clearedKey, '1');
            syncProfile();
            writeCheckoutSession(draftKey(), null);
            formValues = { deliveryRegion: 'local' };
            draftTouched = false;
            preview = null;
            promoSkipped = false;
            shippingQuote = null;
            profileAccountId = undefined;
          }
          writeCheckoutSession('catmandog-payment-attempt', null);
        } catch { /* Local storage can be unavailable */ }
      }
    } catch { paymentReturn = { sessionId, error: 'Не удалось проверить оплату' }; }
    render();
    if (paymentReturn?.paymentStatus === 'paid') void showCheckoutReview(sessionId, locale());
  }

  function liveResultPage(kind, params) {
    if (kind === 'failed') {
      syncProfile();
      const hasItems = getItems().length > 0;
      const reviewAvailable = isReady() && currentPreview() && !validateCheckout(preview.values);
      const message = hasItems
        ? 'Платёж не подтверждён. Товары остались в корзине. Вы можете вернуться к оформлению'
        : 'Не удалось определить платёж';
      return `<div class="page checkout-page checkout-result"><h1>Вы вернулись с оплаты</h1><p class="checkout-lead">${message}</p>${hasItems ? `<a class="button" href="#/checkout${reviewAvailable ? '/preview' : ''}">Вернуться к оформлению ${icon('arrow')}</a>` : `<a class="button" href="#/support">Связаться с нами ${icon('arrow')}</a>`}</div>`;
    }
    const sessionId = params.get('session_id') || '';
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId))
      return `<div class="page checkout-page"><h1>Статус оплаты</h1><p>Не удалось определить платёж</p><a class="button" href="#/support">Связаться с нами ${icon('arrow')}</a></div>`;
    if (paymentReturn?.sessionId !== sessionId) {
      void loadPaymentReturn(sessionId);
      return `<div class="page checkout-page"><h1>Проверяем оплату</h1><p>Подождите, пока банк подтвердит платёж</p></div>`;
    }
    const state = paymentReturn;
    const paid = state.paymentStatus === 'paid';
    const delivery = state.delivery || {};
    const slot = delivery.mode === 'slot' ? slotText(delivery.date, delivery.window) : '';
    const timing = delivery.mode === 'national' ? deliveryTiming('standard', locale(), 'national') : '';
    const supportHref = `#/support${state.number ? `?order=${encodeURIComponent(state.number)}` : ''}`;
    const orderHref = isSignedIn() && state.orderId ? `#/account/orders/${encodeURIComponent(state.orderId)}` : '';
    const continueLink = remainingAfterPayment
      ? '<a class="button" href="#/cart">Оформить оставшиеся товары</a>'
      : '<a class="button" href="#/catalog">Продолжить покупки</a>';
    return `<div class="page checkout-page checkout-result"><h1>${paid ? 'Оплата подтверждена' : 'Проверяем оплату'}</h1>
      ${paid ? '' : `<p class="checkout-lead">${e(state.error || 'Подтверждение от платёжной системы ещё не поступило')}</p>`}
      ${state.number ? `<div class="checkout-preview-notice">${icon('shield')}<div><strong>Заказ ${e(state.number)}</strong><p>Сумма ${money(state.totalCents / 100)}</p>${paid && (slot || timing) ? `<p>${slot ? `${copy('deliverySlot')} · ${e(slot)}` : e(timing)}</p>` : ''}${paid && slot ? `<p>${copy('deliveryTime')}</p>` : ''}</div></div>` : ''}
      <div class="checkout-result-actions">${paid ? orderHref ? `<a class="button" href="${orderHref}">${copy('order')} ${icon('arrow')}</a>` : continueLink : '<button type="button" class="button" data-payment-refresh>Проверить ещё раз</button>'}
      ${paid && orderHref && remainingAfterPayment ? continueLink : ''}${paid ? `<a class="text-link" href="${supportHref}">Нужна помощь с заказом</a>` : ''}</div>
      ${paid && state.recurringSaved ? `<section class="checkout-section recurring-after-payment"><h2>Регулярный заказ сохранён</h2><p>Следующие покупки сначала проверим с вами. Автоматических списаний нет</p>${orderHref ? `<a class="text-link" href="${orderHref}">Управлять регулярным заказом</a>` : ''}</section>` : ''}</div>`;
  }

  async function sendService(button) {
    if (!supportEnabled || !servicePreview || servicePreview.sent || /^DEMO-/.test(servicePreview.values.orderNumber || '')) return;
    button.disabled = true;
    serviceError = '';
    try {
      const response = await fetch('/api/service-requests', { method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(servicePreview.payload) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.accepted) throw new Error(result.error || 'Не удалось отправить обращение');
      servicePreview.sent = true;
      servicePreview.id = result.id;
    } catch (error) { serviceError = error.message; }
    render();
    document.getElementById('service-preview')?.scrollIntoView({ block: 'start' });
  }

  async function click(button) {
    if (button.hasAttribute('data-urgent-send')) { void sendUrgent(button); return; }
    if (button.hasAttribute('data-checkout-pay')) { void startPayment(button); return; }
    if (button.hasAttribute('data-payment-refresh')) {
      const sessionId = new URLSearchParams((location.hash || '').split('?')[1] || '').get('session_id');
      if (sessionId) void loadPaymentReturn(sessionId);
      return;
    }
    if (button.hasAttribute('data-service-send')) { void sendService(button); return; }
    if (button.hasAttribute('data-checkout-promo-remove')) {
      remember(button.closest('form'));
      promoSkipped = true;
      formValues.promoCode = '';
      promoError = '';
      preview = null;
      shippingQuote = null;
      saveDraft();
      render();
      return;
    }
    if (!button.hasAttribute('data-checkout-promo')) return;
    const form = button.closest('form');
    const values = remember(form);
    try { await applyPromo(String(values.promoCode || '')); promoSkipped = false; formValues.promoCode = selectedPromo()?.code || ''; promoError = ''; }
    catch (error) { promoError = error.message; }
    saveDraft();
    render();
  }

  function change(target) {
    if (target.name === 'product' && target.closest('[data-service-form="return"]')) {
      const quantity = target.form.elements.quantity;
      quantity.max = target.selectedOptions[0]?.dataset.qty || 99;
      if (Number(quantity.value) > Number(quantity.max)) quantity.value = quantity.max;
      return;
    }
    if (target.name === 'urgent') { remember(target.form); urgentSent = null; saveDraft(); render(); return; }
    if (target.name === 'deliveryRegion') {
      remember(target.form);
      formValues.city = target.value === 'national' ? '' : 'València';
      if (target.value === 'national') formValues.urgent = 'no';
      shippingQuote = null;
      saveDraft();
      render();
      return;
    }
    if (target.name === 'deliveryDay') {
      remember(target.form);
      formValues.deliverySlot = '';
      saveDraft();
      render();
      return;
    }
    if (target.form?.matches?.('[data-checkout-form]')) remember(target.form);
    if (target.name !== 'deliveryMode') return;
    const form = target.closest('form');
    const scheduled = target.value === 'scheduled';
    const fields = form.querySelector('.checkout-schedule');
    fields.hidden = !scheduled;
    fields.querySelectorAll('input').forEach(input => { input.required = scheduled; });
  }

  function submit(form) {
    if (form.matches('[data-checkout-form]')) {
      const previousPreview = preview;
      const values = remember(form);
      if (previousPreview && (previousPreview.signature !== cartSignature(getItems()) ||
          JSON.stringify(previousPreview.values) !== JSON.stringify(values))) urgentSent = null;
      const error = values.deliveryMode === 'urgent' ? (!values.name || !values.email || !values.phone || !values.city || !/^46\d{3}$/.test(values.postcode || '') || !values.street || !values.building || !String(values.deadline || '').trim() ? 'Укажите контакты, адрес и желаемое время' : null) : validateCheckout(values);
      if (error) { form.querySelector('[data-checkout-error]').textContent = error; return; }
      const items = getItems();
      if (!items.length || !isReady()) { form.querySelector('[data-checkout-error]').textContent = 'Проверьте товары и варианты в корзине'; return; }
      const checkoutLocation = location.hash;
      const stillEditing = () => formValues === values && location.hash === checkoutLocation;
      const continueToPreview = () => {
        if (!stillEditing()) return;
        if (values.saveDetails) void saveCheckoutProfile(values).catch(() => {});
        if (values.deliveryMode === 'national') {
          form.querySelector('[data-checkout-error]').textContent = 'Рассчитываем доставку по Испании';
          const lines = items.map(item => ({ productId: item.productId, variantId: item.variantId, qty: item.qty, ...(item.configuration ? { configuration:item.configuration } : {}) }));
          void fetch('/api/checkout/shipping-quote', { method: 'POST', credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: lines, postcode: values.postcode,
              promoCode: selectedPromo()?.code || '', skipSavedPromo: promoSkipped,
              email: values.email, phone: values.phone }) })
            .then(async response => {
              if (!response.ok) throw new Error('Не удалось рассчитать доставку');
              const result = await response.json();
              if (!result.available) throw new Error('Для этой корзины доставка по Испании пока недоступна');
              if (!stillEditing()) return;
              shippingQuote = result;
              setPreview(values, items);
            }).catch(error => { form.querySelector('[data-checkout-error]').textContent = error.message; });
          return;
        }
        shippingQuote = null;
        setPreview(values, items);
      };
      if (!paymentsEnabled) { continueToPreview(); return; }
      const checkId = ++addressCheckId;
      const addressError = form.querySelector('[data-checkout-address-error]');
      const formError = form.querySelector('[data-checkout-error]');
      addressError.textContent = '';
      formError.textContent = 'Проверяем адрес доставки';
      void fetch('/api/checkout/address-check', { method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: { city: values.city, postcode: values.postcode,
          street: values.street, building: values.building }, deliveryRegion: values.deliveryRegion }) })
        .then(async response => {
          const result = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(translate(result.error || 'Не удалось проверить адрес'));
          if (checkId !== addressCheckId || form.isConnected === false) return;
          formError.textContent = '';
          if (!stillEditing()) return;
          values.city = result.city;
          formValues.city = result.city;
          continueToPreview();
        }).catch(error => {
          if (checkId !== addressCheckId || form.isConnected === false) return;
          formError.textContent = '';
          if (!stillEditing()) return;
          addressError.textContent = error instanceof TypeError
            ? translate('Не удалось проверить адрес. Попробуйте ещё раз через минуту') : error.message;
          addressError.focus({ preventScroll: true });
          addressError.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
      return;
    }
    if (form.matches('[data-service-form]')) {
      const values = Object.fromEntries(new FormData(form).entries());
      const selected = form.elements.product?.selectedOptions?.[0];
      const quantity = form.dataset.serviceForm === 'return' ? Number(values.quantity) : null;
      const context = [values.topic, values.product && `Товар: ${values.product}`].filter(Boolean).join(' | ');
      const message = `${context ? context + '\n' : ''}${values.message}`.slice(0, 1200);
      serviceError = '';
      servicePreview = { kind: form.dataset.serviceForm,
        routeOrderNumber: new URLSearchParams((globalThis.location?.hash || '').split('?')[1] || '').get('order') || '',
        values, sent: false,
        payload: { kind: form.dataset.serviceForm, locale: locale(), orderNumber: values.orderNumber,
          email: values.email, productId: selected?.dataset.productId || null,
          variantId: selected?.dataset.variantId || null, quantity, message } };
      render();
      document.getElementById('service-preview')?.scrollIntoView({ block: 'start' });
    }
  }

  function invalidateService() {
    if (!servicePreview) return;
    servicePreview = null;
    document.getElementById('service-preview')?.remove();
  }

  return { page, previewPage, resultPage, servicePage, click, change, submit, capture,
    initialize, invalidateService, isSupportEnabled: () => supportEnabled };
}
