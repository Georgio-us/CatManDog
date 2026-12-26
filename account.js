import { storefrontHref } from './storefront-language-routes.js';
import { createAccountStore } from './account-store.js?v=delivery-status-4';
import { createAccountApi } from './account-api.js?v=localized-api-errors-20261121';
import { accountTools } from './useful.js?v=yagu-toys-20261116';
import { orderProgress, orderVariantId as resolveOrderVariantId } from './order-progress.js';
import { intlLocale, locale } from './locale.js?v=language-routes-3-20261120';
import { productHref } from './seo-products.js?v=yagu-toys-20261116';
import { canBuy, snapshots, storefrontPrice } from './variants.js?v=sale-price-policy-20261109';
import { recurringProductCard } from './recurring-product-ui.js?v=recurring-cards-20261117';
import { nextRecurringDate } from './recurring-cart.js?v=recurring-next-date-20261121';
const store = createAccountStore(localStorage);
const api = createAccountApi();
const announceAccountAnalytics = (event, method) => {
  if (typeof window !== 'undefined' && typeof CustomEvent === 'function')
    window.dispatchEvent(new CustomEvent('catmandog:account-analytics', { detail: { event, method } }));
};

const preferenceOptions = ['Сухой корм', 'Влажный корм', 'Без зерна', 'Стерилизован', 'Чувствительное пищеварение', 'Игрушки с кошачьей мятой'];
const sections = [['', 'Мой кабинет', 'paw'], ['orders', 'Мои заказы', 'bag'], ['recurring', 'Регулярные заказы', 'refresh'], ['promos', 'Промокоды', 'gift'], ['supplies', 'Мои запасы', 'calendar'], ['care', 'Мои инструменты', 'map'], ['profile', 'Мой профиль', 'cat'], ['human', 'Мой человек', 'heart']];
const statuses = { packing: 'Собираем коробку', received: 'Демозаказ сохранён', delivering: 'Везём к вам', delivered: 'Коробка доставлена' };
const dateLabel = value => new Intl.DateTimeFormat(intlLocale(), { day: 'numeric', month: 'long' }).format(new Date(value + 'T12:00:00'));
const petYears = birthdayValue => {
  if (!birthdayValue) return null;
  const birthday = new Date(birthdayValue + 'T12:00:00');
  if (Number.isNaN(birthday.getTime())) return null;
  const now = new Date();
  const months = (now.getFullYear() - birthday.getFullYear()) * 12 + now.getMonth() - birthday.getMonth() - (now.getDate() < birthday.getDate() ? 1 : 0);
  if (months < 0) return null;
  return { months, years: Math.floor(months / 12) };
};
const yearsLabel = years => {
  if (locale() === 'en') return `${years} ${years === 1 ? 'year' : 'years'}`;
  if (locale() === 'es') return `${years} ${years === 1 ? 'año' : 'años'}`;
  const ending = new Intl.PluralRules('ru').select(years);
  return `${years} ${ending === 'one' ? 'год' : ending === 'few' ? 'года' : 'лет'}`;
};
const catYearsLabel = years => {
  if (locale() === 'en') return `${years} ${years === 1 ? 'cat year' : 'cat years'}`;
  if (locale() === 'es') return `${years} ${years === 1 ? 'año felino' : 'años felinos'}`;
  const ending = new Intl.PluralRules('ru').select(years);
  return `${years} ${ending === 'one' ? 'кошачий год' : ending === 'few' ? 'кошачьих года' : 'кошачьих лет'}`;
};
// Approximate equivalence from International Cat Care's "How old is your cat?" chart.
const catHumanYears = years => years === 1 ? 15 : 24 + (years - 2) * 4;
const catAgePreview = birthday => {
  const age = petYears(birthday);
  return age?.years >= 1 ? locale() === 'en' ? `${catYearsLabel(age.years)} - about ${catHumanYears(age.years)} human years` : locale() === 'es' ? `${catYearsLabel(age.years)} - unos ${catHumanYears(age.years)} años humanos` : `${catYearsLabel(age.years)} - примерно ${catHumanYears(age.years)} по человеческим меркам` : '';
};
const ageLabel = pet => {
  if (!pet.birthday) return pet.age || (locale() === 'en' ? "Age not indicated" : locale() === 'es' ? 'Edad no indicada' : 'Возраст пока не указан');
  const age = petYears(pet.birthday);
  if (!age) return pet.age || (locale() === 'en' ? "Age not indicated" : locale() === 'es' ? 'Edad no indicada' : 'Возраст пока не указан');
  const { months, years } = age;
  if (months < 12) return locale() === 'en' ? `${months} ${months === 1 ? "month" : "months"}` : locale() === 'es' ? `${months} ${months === 1 ? 'mes' : 'meses'}` : `${months} мес`;
  return pet.species === 'cat' ? locale() === 'en' ? `${catYearsLabel(years)} • about ${catHumanYears(years)} human years` : locale() === 'es' ? `${catYearsLabel(years)} · unos ${catHumanYears(years)} años humanos` : `${catYearsLabel(years)} · примерно ${catHumanYears(years)} по человеческим меркам` : yearsLabel(years);
};
export function createAccountUI(helpers) {
  const { escape: e, icon, money, products, imageBlock, render, notify, getCart, repeatOrder, startRecurringBasket } = helpers;
  if (helpers.publicStore && store.mode() === 'demo') store.open('personal');
  let accountsEnabled = false;
  let authReady = false;
  let emailEnabled = false;
  let googleClientId = null;
  let googleScript = null;
  let customer = null;
  let pendingEmail = '';
  let pendingLinkKind = 'verify';
  let authStatus = '';
  let verifyingToken = null;
  let googleInitialized = false;
  let googleBusy = false;
  let guestCoupon = null;
  let couponError = '';
  let couponAttemptCode = '';
  let couponHelpResult = null;
  let remoteOrders = null;
  let remoteOrdersError = '';
  let recurringOrders = null;
  let recurringOrdersError = '';
  let builderQuery = '';
  let builderWeeks = 4;
  let builderNextDate = nextRecurringDate();
  const builderItems = new Map();
  const pendingPromoKey = 'catmandog-pending-promo';
  const petCardIntent = () => location.pathname === '/pet' || location.hash?.startsWith('#/pet') ||
    new URLSearchParams((location.hash || '').split('?')[1] || '').get('return') === 'pet';
  const checkoutIntent = () => new URLSearchParams((location.hash || '').split('?')[1] || '').get('return') === 'checkout';
  const ordersIntent = () => location.hash?.startsWith('#/account/orders') ||
    new URLSearchParams((location.hash || '').split('?')[1] || '').get('return') === 'orders';
  const cartIntent = () => new URLSearchParams((location.hash || '').split('?')[1] || '').get('return') === 'cart';
  const authReturn = () => petCardIntent() ? '?return=pet' : checkoutIntent() ? '?return=checkout' : cartIntent() ? '?return=cart' : ordersIntent() ? '?return=orders' : '';
  const afterSignIn = hadCoupon => petCardIntent() ? '/pet' : checkoutIntent() ? '/checkout' : cartIntent() ? '/cart' : ordersIntent() ? '/account/orders' : hadCoupon ? '/coupon' : '/account';
  function rememberPromo(code) {
    try { localStorage.setItem(pendingPromoKey, JSON.stringify({ code: String(code).trim().slice(0, 40), at: Date.now() })); }
    catch { /* Storage unavailable */ }
  }
  function pendingPromoCode() {
    try {
      const value = JSON.parse(localStorage.getItem(pendingPromoKey) || 'null');
      if (value?.code && Date.now() - value.at < 30 * 24 * 60 * 60 * 1000) return value.code;
      localStorage.removeItem(pendingPromoKey);
    } catch { /* Storage unavailable or stale */ }
    return '';
  }
  function capturePromoLink() {
    const url = new URL(location.href);
    const hashParams = new URLSearchParams(url.hash.split('?')[1] || '');
    const code = url.searchParams.get('promo') || hashParams.get('promo');
    if (!code) return '';
    rememberPromo(code);
    url.searchParams.delete('promo');
    hashParams.delete('promo');
    if (url.hash.includes('?')) url.hash = url.hash.split('?')[0] + (hashParams.size ? '?' + hashParams : '');
    history.replaceState(null, '', url);
    return code;
  }
  async function refreshPromo() {
    if (store.mode() === 'remote') {
      const result = await api.promo();
      store.setRemoteCoupon(result.coupon);
    } else if (pendingPromoCode()) {
      const result = await api.activateCoupon(pendingPromoCode());
      guestCoupon = result.coupon;
    }
  }
  async function claimPendingPromo() {
    if (store.mode() !== 'remote') return;
    const code = pendingPromoCode();
    if (!code) return;
    try {
      const result = await api.claimPromo(code);
      store.setRemoteCoupon(result.coupon);
      localStorage.removeItem(pendingPromoKey);
      if (result.coupon.status === 'ready') {
        notify('Купон сохранён в кабинете');
      }
    } catch (error) {
      if (error.status === 403) { couponError = error.message; return; }
      if (error.status && error.status < 500) localStorage.removeItem(pendingPromoKey);
      couponError = error.message;
      notify(error.message);
    }
  }
  function setCustomer(value) {
    if (customer?.id !== value?.id) { builderItems.clear(); builderQuery=''; builderWeeks=4; builderNextDate=nextRecurringDate(); }
    customer = value;
    const adminLink = typeof document === 'undefined' ? null : document.querySelector('#admin-link');
    if (adminLink) adminLink.hidden = value?.canManageStore !== true;
  }
  async function refreshCustomer() { setCustomer((await api.me()).customer); }
  function loadGoogleScript() {
    if (window.google?.accounts?.id) return Promise.resolve();
    if (!googleScript) googleScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://accounts.google.com/gsi/client?hl=${locale()}`;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Google-вход временно недоступен'));
      document.head.append(script);
    }).catch(error => { googleScript = null; throw error; });
    return googleScript;
  }
  async function googleCredential(response) {
    if (googleBusy || !response?.credential) return;
    googleBusy = true;
    const mode = document.querySelector('[data-google-mode]')?.dataset.googleMode;
    try {
      if (mode === 'link') {
        await api.linkGoogle(response.credential);
        await refreshCustomer();
        render();
        notify('Google подключён к кабинету');
      } else if (mode === 'signin') {
        const hasCoupon = !!pendingPromoCode();
        await api.googleSignIn(response.credential);
        announceAccountAnalytics('login', 'google');
        await refreshCustomer();
        await loadRemote();
        navigate(afterSignIn(hasCoupon));
      }
    } catch (error) {
      const message = document.querySelector('[data-google-error]');
      if (message) {
        message.textContent = error.message;
        if (error.status === 409 && mode === 'signin') {
          const link = document.createElement('a');
          link.href = '#/account/login' + authReturn();
          link.className = 'text-link';
          link.textContent = 'Войти по паролю';
          message.append(' ', link);
        }
      }
      else notify(error.message);
    } finally { googleBusy = false; }
  }
  async function afterRender() {
    const host = document.querySelector('[data-google-mode]');
    if (!host || !googleClientId) return;
    try {
      await loadGoogleScript();
      if (!host.isConnected) return;
      if (!googleInitialized) {
        window.google.accounts.id.initialize({ client_id: googleClientId, callback: googleCredential,
          auto_select: false, cancel_on_tap_outside: true });
        googleInitialized = true;
      }
      window.google.accounts.id.renderButton(host, { type: 'standard', theme: 'outline', size: 'large',
        shape: 'pill', text: 'continue_with', locale: locale(), width: Math.min(320, host.parentElement?.clientWidth || 300) });
    } catch (error) { if (host.isConnected) host.textContent = error.message; }
  }
  async function loadRemote() {
    const snapshot = await api.cabinet();
    store.connectRemote(snapshot.cabinet, snapshot.revision, api.saveCabinet);
    await refreshOrders(false);
    await refreshRecurring(false);
    await refreshPromo();
    await claimPendingPromo();
  }
  async function refreshOrders(updateView = true) {
    if (store.mode() !== 'remote') return;
    try {
      remoteOrders = (await api.orders()).orders;
      remoteOrdersError = '';
    } catch (error) { remoteOrdersError = error.message; }
    if (updateView && location.hash.startsWith('#/account/orders')) render();
  }
  async function refreshRecurring(updateView = true) {
    if (store.mode() !== 'remote') return;
    try { recurringOrders = (await api.recurringOrders()).orders; recurringOrdersError = ''; }
    catch (error) { recurringOrdersError = error.message; }
    if (updateView && (location.hash.startsWith('#/account/recurring') || location.hash.startsWith('#/account/orders'))) render();
  }
  async function initialize() {
    const arrivedWithCoupon = !!capturePromoLink();
    try {
      const config = await api.config();
      accountsEnabled = config.accountsEnabled === true;
      emailEnabled = config.emailEnabled === true;
      googleClientId = config.googleClientId || null;
      authReady = true;
      if (!accountsEnabled) {
        await refreshPromo().catch(error => { couponError = error.message; });
        if (arrivedWithCoupon && !petCardIntent()) navigate('/coupon'); else render();
        return;
      }
      if (location.hash.startsWith('#/account/verify?')) { await handleLink(); return; }
      await refreshCustomer();
      await loadRemote();
      if (arrivedWithCoupon && !petCardIntent()) navigate('/coupon'); else render();
    } catch (error) {
      authReady = true;
      setCustomer(null);
      if (error.status !== 401) console.warn('Cabinet initialization:', error.message);
      await refreshPromo().catch(error => { couponError = error.message; });
      if (arrivedWithCoupon && !petCardIntent()) navigate('/coupon'); else render();
    }
  }
  async function handleLink() {
    const scannedCoupon = capturePromoLink();
    if (pendingPromoCode()) {
      if (store.mode() === 'remote') await claimPendingPromo();
      else if (scannedCoupon || !guestCoupon)
        await refreshPromo().catch(error => { couponError = error.message; });
    }
    if (scannedCoupon && !petCardIntent() && !location.hash.startsWith('#/account') && !location.hash.startsWith('#/coupon')) {
      navigate('/coupon');
      return;
    }
    if (!accountsEnabled || !location.hash.startsWith('#/account/verify?')) return;
    const token = new URLSearchParams(location.hash.split('?')[1] || '').get('token');
    if (!token || verifyingToken === token) return;
    verifyingToken = token;
    authStatus = 'Проверяем ссылку из письма';
    render();
    try {
      const verified = await api.verify(token);
      announceAccountAnalytics('sign_up', 'email');
      if (verified.promoCodeProcessed && !verified.promoError) localStorage.removeItem(pendingPromoKey);
      await refreshCustomer();
      await loadRemote();
      if (verified.promoError) notify(verified.promoError);
      notify('Email подтверждён');
      navigate(afterSignIn(verified.promoCodeProcessed));
    } catch (error) { authStatus = error.message; render(); }
  }
  function navigate(path) { if (location.hash === '#' + path) render(); else location.hash = path; }
  const petIcon = pet => `<span class="pet-avatar pet-avatar-${pet?.color || 'sage'}">${icon(pet?.species === 'dog' ? 'paw' : 'cat')}</span>`;
  const orderVariantId = item => resolveOrderVariantId(products, item);
  const productFor = item => {
    const p = products.find(p => p.id === item.productId);
    const variantId = orderVariantId(item);
    return variantId ? p?.variants?.find(v => v.id === variantId) || p : p;
  };
  const formError = form => form.querySelector('[data-account-error]');
  const pageNote = () => store.mode() === 'remote' ? '' : `<p class="pet-local-note">${icon('shield')}Данные этого профиля хранятся на устройстве${accountsEnabled ? ' <a href="#/account/login">Войти или зарегистрироваться</a>' : ''}</p>`;
  function petCardPage(params) {
    if (store.mode() === 'remote') return store.activePet() ? page('/account/profile', params) : onboarding(params);
    if (!authReady) return '<div class="page pet-onboarding pet-auth-page"><div class="pet-auth-panel" role="status">Открываем профиль питомца</div></div>';
    return `<div class="page pet-onboarding pet-auth-page"><div class="pet-auth-panel"><span class="pet-eyebrow">Кабинет с хвостиком</span><h1>Расскажите о своём питомце</h1><p class="pet-intro-copy">Сохраните его привычки и любимый корм в аккаунте. К профилю можно вернуться с другого устройства.</p>${accountsEnabled ? `<div class="pet-empty-account-actions"><a class="button" href="/pet#/account/register?return=pet">Создать аккаунт ${icon('arrow')}</a><a class="button outline" href="/pet#/account/login?return=pet">Уже есть аккаунт? Войти</a></div>${googleClientId ? '<div class="pet-google-divider"><span>или</span></div><div class="pet-google-control" data-google-mode="signin"></div><p class="pet-form-error" data-google-error role="alert"></p>' : ''}` : '<p class="pet-form-error" role="status">Регистрация временно недоступна. Попробуйте позже.</p>'}</div></div>`;
  }
  function authPage(kind = 'login') {
    const registering = kind === 'register';
    const recovering = kind === 'recover';
    const resetting = kind === 'reset';
    const checking = kind === 'check-email';
    const verifying = kind === 'verify';
    const title = registering ? 'Создать аккаунт' : recovering ? 'Восстановить пароль' : resetting ? 'Новый пароль' : checking ? 'Проверьте почту' : verifying ? 'Подтверждаем email' : 'Войти в кабинет';
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const token = params.get('token') || '';
    const returnQuery = authReturn();
    const emailForm = `<form class="pet-panel pet-form" data-account-form="${checking && pendingLinkKind === 'verify' ? 'resend-verification' : 'recover'}"><label class="pet-field">${checking ? 'Проверить или исправить email' : 'Email'}<input type="email" name="email" required maxlength="160" autocomplete="email" value="${e(pendingEmail)}"></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit" ${accountsEnabled && emailEnabled ? '' : 'disabled'}>${checking ? 'Отправить ссылку ещё раз' : 'Получить ссылку'} ${icon('arrow')}</button></form>`;
    const passwordForm = `<form class="pet-panel pet-form" data-account-form="reset"><input type="hidden" name="token" value="${e(token)}"><label class="pet-field">Новый пароль<input type="password" name="password" required minlength="12" maxlength="200" autocomplete="new-password"></label><label class="pet-field">Повторите пароль<input type="password" name="passwordConfirm" required minlength="12" maxlength="200" autocomplete="new-password"></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit" ${token && accountsEnabled ? '' : 'disabled'}>Сохранить пароль ${icon('arrow')}</button></form>`;
    const authForm = `<form class="pet-panel pet-form" data-account-form="${registering ? 'register' : 'login'}">${registering ? '<label class="pet-field">Ваше имя<input name="name" maxlength="100" autocomplete="name"></label>' : ''}<label class="pet-field">Email<input type="email" name="email" required maxlength="160" autocomplete="email"></label><label class="pet-field">Пароль<input type="password" name="password" required minlength="12" maxlength="200" autocomplete="${registering ? 'new-password' : 'current-password'}"></label>${registering ? '<label class="pet-field">Повторите пароль<input type="password" name="passwordConfirm" required minlength="12" maxlength="200" autocomplete="new-password"></label>' : ''}<p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit" ${accountsEnabled && (!registering || emailEnabled) ? '' : 'disabled'}>${registering ? 'Зарегистрироваться' : 'Войти'} ${icon('arrow')}</button>${accountsEnabled && (!registering || emailEnabled) ? '' : '<p class="pet-form-hint">Регистрация и вход станут доступны после подключения почтовых писем</p>'}</form>`;
    const content = verifying ? `<p class="pet-intro-copy" role="status">${e(authStatus || 'Проверяем ссылку из письма')}</p><a class="text-link" href="#/account/check-email${returnQuery}">Запросить новую ссылку</a>`
      : resetting ? `<p class="pet-intro-copy">Введите новый пароль для вашего аккаунта</p>${passwordForm}`
      : checking ? `<p class="pet-intro-copy" role="status">${pendingEmail ? `Запрос принят для <strong class="pet-auth-address">${e(pendingEmail)}</strong>. ` : ''}Если указанный email связан с аккаунтом, письмо со ссылкой придёт на почту. Проверьте также папку «Спам».</p>${emailForm}<div class="pet-auth-links"><a class="text-link" href="#/account/login${returnQuery}">Вернуться ко входу</a><a class="text-link" href="#/account/register${returnQuery}">Создать аккаунт</a></div>`
      : recovering ? `<p class="pet-intro-copy">Укажите email, который использовали при регистрации. Мы отправим ссылку для создания нового пароля, если адрес связан с аккаунтом.</p>${emailForm}<div class="pet-auth-links"><a class="text-link" href="#/account/login${returnQuery}">Вернуться ко входу</a><a class="text-link" href="#/account/register${returnQuery}">Создать аккаунт</a></div>`
      : `<p class="pet-intro-copy">${checkoutIntent() ? registering ? 'Создайте аккаунт, чтобы сохранить адрес для следующих покупок' : 'Войдите, чтобы использовать сохранённый адрес' : registering ? 'Сохраните питомцев и планы в своём аккаунте' : 'Ваши питомцы и планы будут доступны на ваших устройствах'}</p>${authForm}${googleClientId ? '<div class="pet-google-divider"><span>или</span></div><div class="pet-google-control" data-google-mode="signin"></div><p class="pet-form-error" data-google-error role="alert"></p>' : ''}<div class="pet-auth-links"><a class="text-link" href="#/account/${registering ? 'login' : 'register'}${returnQuery}">${registering ? 'Уже есть аккаунт' : 'Создать аккаунт'}</a>${!registering ? `<a class="text-link" href="#/account/recover${returnQuery}">Забыли пароль?</a>` : ''}${checkoutIntent() ? '<a class="text-link" href="#/checkout">Продолжить без регистрации</a>' : ''}</div>`;
    return `<div class="page pet-onboarding pet-auth-page"><div class="pet-auth-panel"><span class="pet-eyebrow">Кабинет с хвостиком</span><h1>${title}</h1>${content}</div></div>`;
  }
  const emptyPanel = (title, text, action = 'Выбрать товары', href = '#/catalog?pet=cat') => `<div class="pet-empty">${icon('paw')}<h3>${title}</h3><p>${text}</p><a class="button outline" href="${href}">${action}</a></div>`;
  const petChoice = (name, title, options, selected, note = '') => {
    const current = options.find(([value]) => value === selected) || options[0];
    return `<div class="pet-field pet-choice-field"><span class="pet-field-title" id="pet-${name}-label">${title}</span>${note ? `<span class="pet-field-note">${note}</span>` : ''}<details class="pet-choice"><summary aria-labelledby="pet-${name}-label pet-${name}-value"><span id="pet-${name}-value" data-pet-choice-value>${e(current[1])}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="pet-choice-options" role="radiogroup" aria-labelledby="pet-${name}-label">${options.map(([value, label]) => `<label class="pet-choice-option"><input type="radio" name="${name}" value="${e(value)}" aria-label="${e(label)}" ${selected === value ? 'checked' : ''}><span>${e(label)}</span>${icon('check')}</label>`).join('')}</div></details></div>`;
  };
  function petFields(pet = {}) {
    const today = new Date().toISOString().slice(0, 10);
    const ageOptions = [['', 'Выбрать'], ...['До года', '1-3 года', '4-7 лет', '8 лет и старше'].map(value => [value, value])];
    return `<div class="pet-form-grid"><label class="pet-field">Имя питомца<input name="name" value="${e(pet.name || '')}" required maxlength="40" placeholder="Например, Барсик" autocomplete="off"></label>${petChoice('species', 'Кто живёт с вами', [['cat', 'Кошка или кот'], ['dog', 'Собака']], pet.species === 'dog' ? 'dog' : 'cat')}${petChoice('sex', 'Пол питомца', [['', 'Не указан'], ['male', 'Самец'], ['female', 'Самка']], pet.sex || '')}<label class="pet-field">День рождения <span>Если знаете</span><input type="date" name="birthday" max="${today}" value="${e(pet.birthday || '')}"><small class="pet-age-preview" data-pet-age-preview aria-live="polite">${pet.species === 'dog' ? '' : e(catAgePreview(pet.birthday))}</small></label>${petChoice('age', 'Примерный возраст', ageOptions, pet.age || '', 'Если дата неизвестна')}<label class="pet-field pet-field-wide">Порода <span>Необязательно</span><input name="breed" value="${e(pet.breed || '')}" maxlength="80" placeholder="Любимая домашняя кошка"></label></div><fieldset class="pet-preferences"><legend>Что подходит и нравится</legend><p>Сохраните привычки и предпочтения питомца</p><div>${preferenceOptions.map(v => `<label><input type="checkbox" name="preferences" value="${e(v)}" ${(pet.preferences || []).includes(v) ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset><label class="pet-field">Любимый корм или рацион <span>Необязательно</span><input name="food" value="${e(pet.food || '')}" maxlength="120" placeholder="Например, название корма"></label><label class="pet-field">Ещё кое-что обо мне <span>Необязательно</span><textarea name="notes" maxlength="400" rows="3" placeholder="Любимые игры, привычки и маленькие особенности">${e(pet.notes || '')}</textarea></label>`;
  }
  function onboarding(params) {
    const adding = params.get('add') === '1';
    return `<div class="page pet-onboarding">${pageNote()}<div class="pet-onboarding-grid"><div><span class="pet-eyebrow">У каждого хвоста - свой кабинет</span><h1>Давайте знакомиться<br>Как тебя зовут?</h1><p class="pet-intro-copy">Твои коробки, привычки и маленькие радости - в одном месте. А твой человек поможет всё заполнить.</p><form class="pet-panel pet-onboarding-form" data-account-form="join">${petFields()}${!adding ? '<label class="pet-field">Как зовут твоего человека <span>Необязательно</span><input name="humanName" maxlength="80" autocomplete="given-name" placeholder="Можно просто имя"></label>' : ''}<input type="hidden" name="ref" value="${e(params.get('ref') || '')}"><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">${adding ? 'Добавить питомца' : store.mode() === 'remote' ? 'Сохранить профиль питомца' : 'Создать мой кабинет'} ${icon('arrow')}</button><p class="pet-form-hint">${store.mode() === 'remote' ? 'Профиль сохранится в вашем аккаунте' : 'Профиль сохранится на этом устройстве'}</p></form>${!adding && store.mode() === 'personal' && store.activePet() ? '<a class="text-link pet-demo-link" href="#/account">Открыть мой кабинет</a><br>' : ''}${!adding && store.mode() !== 'remote' ? '<a class="text-link pet-demo-link" href="#/account/login">Войти в аккаунт</a>' : '<div class="pet-onboarding-links"><a class="text-link" href="#/account">Вернуться в кабинет</a><button class="text-link" data-account-exit>Выйти из аккаунта</button></div>'}</div><aside class="pet-onboarding-story"><img src="https://img.catmandog.es/assets/hero-happy.png" alt="Кот и собака отдыхают дома"><div><span class="pet-eyebrow">Хорошо быть собой</span><h2>Здесь всё<br>про тебя</h2><p>Когда заканчивается корм<br>Когда хочется новой игрушки<br>Когда у тебя день рождения</p></div></aside></div></div>`;
  }
  function emptyAccount() {
    return `<div class="page pet-account">${pageNote()}<section class="pet-panel pet-empty-account"><span class="pet-eyebrow">Кабинет с хвостиком</span><h1>Вы вошли в аккаунт</h1><p class="pet-empty-account-email">${e(customer?.email || store.get().human.email || '')}</p><p class="pet-muted">Питомца можно добавить позже</p><div class="pet-empty-account-actions"><a class="button" href="#/account/orders">Мои заказы ${icon('arrow')}</a><a class="button outline" href="#/join">Добавить питомца</a><a class="button outline" href="#/catalog">Перейти в каталог</a>${customer?.canManageStore ? '<a class="button outline" href="/admin">Управление магазином</a>' : ''}</div><button class="text-link" data-account-exit>Выйти из аккаунта</button></section>${promoPanel()}</div>`;
  }
  function couponPage() {
    const knownCoupon = store.mode() === 'remote' ? store.remoteCoupon() || guestCoupon : guestCoupon;
    const code = couponAttemptCode || pendingPromoCode() || knownCoupon?.code || '';
    const coupon = knownCoupon?.code === code ? knownCoupon : null;
    const label = coupon?.status === 'ready' ? coupon.freeShipping
      ? 'Промокод принят - скидка 10% и бесплатная доставка будут учтены при оформлении заказа'
      : 'Промокод принят - скидка 10% будет учтена при оформлении подходящего заказа'
      : coupon?.status === 'pending_payment' ? 'Купон зарезервирован до завершения оплаты'
      : coupon?.status === 'used' ? 'Вы уже использовали этот промокод'
      : coupon?.status === 'expired' ? 'Срок действия промокода истёк'
      : coupon?.status === 'limit_reached' ? 'Лимит купонов исчерпан - свяжитесь с нами, мы дадим вам новый промокод'
      : coupon?.status === 'invalid' ? 'Промокод недействителен' : '';
    const problem = coupon?.status && coupon.status !== 'ready' || !!couponError;
    const help = couponHelpResult
      ? `<section class="pet-panel pet-coupon-help" role="status"><h2>Обращение сохранено</h2><p>${couponHelpResult.notified ? 'Мы получили сообщение о промокоде и свяжемся с вами по указанному контакту' : 'Обращение сохранено. Если вопрос срочный, напишите нам на info@catmandog.es'}</p></section>`
      : `<details class="pet-coupon-support" ${problem ? 'open' : ''}><summary>Промокод не сработал? Сообщить нам</summary><form class="pet-panel pet-form pet-coupon-help" data-account-form="coupon-help"><h2>Не получается использовать промокод?</h2><p>Оставьте телефон или email. Проверим код вручную и свяжемся с вами</p><input type="hidden" name="code" value="${e(code)}"><input type="hidden" name="reason" value="${e(label || couponError || 'Промокод не применился при оформлении')}"><label class="pet-field">Телефон<input type="tel" name="phone" autocomplete="tel" maxlength="40" placeholder="+34 600 000 000"></label><label class="pet-field">Email <span>Если удобнее ответить письмом</span><input type="email" name="email" autocomplete="email" maxlength="160" placeholder="name@example.com"></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">Попросить помочь с промокодом</button><small>Используем контакт только для ответа на ваше обращение. <a href="/privacy.html">Конфиденциальность</a></small></form></details>`;
    return `<div class="page pet-onboarding pet-auth-page pet-coupon-page"><div class="pet-auth-panel"><span class="pet-eyebrow">Купон CatManDog</span><h1>10% на заказ</h1><p class="pet-intro-copy">Введите код или перейдите по ссылке. Можно купить как гость или войти в аккаунт, чтобы сохранить купон.</p>${label ? `<section class="pet-panel"><strong data-no-translate>${e(coupon.code)}</strong><p>${e(label)}</p>${coupon.status === 'ready' ? `<a class="button" href="${getCart?.().length ? '#/checkout' : '#/catalog'}">${getCart?.().length ? 'Продолжить как гость' : 'Выбрать товары'} ${icon('arrow')}</a>` : ''}</section>` : `<form class="pet-panel pet-form" data-account-form="coupon-activate"><label class="pet-field">Промокод<input name="code" required maxlength="40" value="${e(code)}" autocapitalize="characters" autocomplete="off" placeholder="Введите код"></label><p class="pet-form-error" data-account-error role="alert">${e(couponError)}</p><button class="button" type="submit">Применить купон</button></form>`}${help}<div class="pet-auth-links">${accountsEnabled ? '<a class="text-link" href="#/account/login">Войти или зарегистрироваться</a>' : ''}<a class="text-link" href="#/cart">Вернуться в корзину</a></div></div></div>`;
  }
  function promoPanel() {
    const coupon = store.remoteCoupon();
    const status = coupon?.status === 'ready' ? coupon.freeShipping
      ? 'Промокод принят - скидка 10% и бесплатная доставка будут учтены при оформлении заказа'
      : 'Промокод принят - скидка 10% будет учтена при оформлении подходящего заказа'
      : coupon?.status === 'used' ? 'Вы уже использовали этот промокод'
      : coupon?.status === 'pending_payment' ? 'Купон зарезервирован до завершения оплаты'
      : coupon?.status === 'expired' ? 'Срок действия промокода истёк'
      : coupon?.status === 'limit_reached' ? 'Лимит купонов исчерпан - свяжитесь с нами, мы дадим вам новый промокод'
      : coupon ? 'Промокод недействителен' : '';
    return `<section class="pet-panel pet-promo-panel"><h2>У вас есть промокод?</h2><p>Купон на 10% можно добавить сейчас или позже</p><form class="pet-form" data-account-form="promo"><label class="pet-field">Промокод<input name="code" required maxlength="40" autocomplete="off" autocapitalize="characters" placeholder="Введите код"></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">Сохранить промокод</button></form>${status ? `<p class="pet-caption" role="status">${coupon?.code ? `<strong>${e(coupon.code)}</strong> - ` : ''}${e(status)}</p>` : ''}${coupon?.status === 'limit_reached' ? '<a class="text-link" href="#/support">Связаться с поддержкой</a>' : ''}</section>`;
  }
  function orderCard(order, compact = false) {
    const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0) * (1 - (order.discount || 0) / 100);
    return `<article class="pet-order"><div class="pet-order-head"><div><strong>${e(order.number)}</strong><span>${dateLabel(order.date)}</span></div><span class="pet-status ${order.status === 'delivered' ? 'pet-status-delivered' : ''}">${statuses[order.status] || 'Демозаказ'}</span></div><div class="pet-order-products">${order.items.slice(0, compact ? 3 : order.items.length).map(item => { const p = productFor(item); const variantId = orderVariantId(item); return `<a href="${e(productHref(item.productId))}${variantId ? '?variant=' + encodeURIComponent(variantId) : ''}" aria-label="${e(p?.name || 'Товар')}">${p ? imageBlock(p.image) : icon('bag')}<span>${e(p?.name || item.name || 'Товар')}<small>${item.qty} шт${item.size && item.size !== '1 шт' ? ' · ' + e(item.size) : ''}</small></span></a>`; }).join('')}</div><div class="pet-order-bottom"><strong>${money(total)}</strong><div class="pet-order-actions"><a class="pet-small-button" href="#/account/orders/${encodeURIComponent(order.id)}">Детали заказа ${icon('arrow')}</a><button class="pet-small-button" data-account-repeat="${e(order.id)}">${icon('refresh')} Повторить заказ</button></div></div>${order.status !== 'delivered' ? '<p class="pet-caption">Статус показан для демонстрации - реальная отправка пока не подключена</p>' : ''}</article>`;
  }
  function reminderRow(reminder) {
    return `<div class="pet-reminder ${reminder.done ? 'pet-reminder-done' : ''}"><button class="pet-check" data-account-reminder="${e(reminder.id)}" aria-label="${reminder.done ? 'Вернуть в планы' : 'Отметить выполненным'}: ${e(reminder.title)}" aria-pressed="${reminder.done}">${icon(reminder.done ? 'check' : 'calendar')}</button><div><strong>${e(reminder.title)}</strong><span>${dateLabel(reminder.date)}</span></div>${reminder.productId ? `<a class="pet-round-link" href="${e(productHref(reminder.productId))}" aria-label="Посмотреть товар">${icon('arrow')}</a>` : ''}</div>`;
  }
  function dashboard(pet, data) {
    const reminders = data.reminders.filter(r => r.petId === pet.id && !r.done);
    const trips = (data.trips || []).filter(t => t.petId === pet.id);
    return `<div class="pet-welcome"><div><span class="pet-eyebrow">Мой маленький мир</span><h1>Привет, ${e(pet.name)}</h1><p>Всё для твоей хорошей жизни с хвостиком</p></div>${petIcon(pet)}</div>${store.mode() === 'remote' ? `<a class="pet-live-order-cta" href="#/account/orders"><span>Мои заказы</span><strong>${Array.isArray(remoteOrders) ? remoteOrders.length : '...'}</strong>${icon('arrow')}</a>` : ''}${store.mode() === 'remote' ? promoPanel() : ''}<div class="pet-stat-grid pet-stat-grid-two"><a href="#/account/supplies"><span>${icon('calendar')} Мои планы</span><strong>${reminders.length}</strong><small>Покупки, о которых стоит помнить</small></a><a href="#/account/care"><span>${icon('compass')} Мои поездки</span><strong>${trips.length}</strong><small>Сохранённые маршруты и чек-листы</small></a></div><div class="pet-dashboard-grid"><section class="pet-panel"><div class="pet-panel-head"><h2>Мои планы</h2><a class="text-link" href="#/account/supplies">Все планы</a></div>${reminders.length ? reminders.slice(0, 3).map(reminderRow).join('') : '<p class="pet-muted">Планов пока нет</p>'}<a class="pet-inline-link" href="#/account/supplies">${icon('plus')} Запланировать покупку</a></section><section class="pet-panel"><div class="pet-panel-head"><h2>Мои инструменты</h2><a class="text-link" href="#/account/care">Открыть</a></div><div class="pet-dashboard-tools"><a href="#/useful/clinics">${icon('map')} Найти ветеринарную клинику ${icon('arrow')}</a><a href="#/useful/travel">${icon('compass')} Собрать чек-лист поездки ${icon('arrow')}</a></div></section></div><section class="pet-profile-summary pet-panel">${petIcon(pet)}<div><span class="pet-eyebrow">Пара слов обо мне</span><h2 data-no-translate>${e(pet.name)}</h2><p>${e(pet.breed || (pet.species === 'dog' ? 'Любимая собака' : 'Любимая домашняя кошка'))} · ${e(ageLabel(pet))}</p><div class="pet-chips">${(pet.preferences || []).map(v => `<span>${e(v)}</span>`).join('')}</div></div><a class="text-link" href="#/account/profile">Мой профиль</a></section>`;
  }
  function orderDetailPage(pet, order) {
    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = subtotal * (order.discount || 0) / 100;
    const supportLink = `#/support?order=${encodeURIComponent(order.number)}`;
    const items = order.items.map(item => {
      const product = productFor(item);
      const variantId = orderVariantId(item);
      const name = product?.name || item.name || 'Товар';
      const label = `${name}${item.size ? ' · ' + item.size : ''}`;
      const key = `${item.productId}|${variantId || ''}`;
      const productLink = `${e(productHref(item.productId))}${variantId ? '?variant=' + encodeURIComponent(variantId) : ''}`;
      return `<li><a href="${productLink}">${product ? imageBlock(product.image) : icon('bag')}<span><strong>${e(name)}</strong><small>${e(item.size || '1 шт')} · ${item.qty} шт × ${money(item.price)}</small></span></a><strong>${money(item.price * item.qty)}</strong><a class="text-link" href="#/returns?order=${encodeURIComponent(order.number)}&amp;product=${encodeURIComponent(key)}" aria-label="Возврат товара: ${e(label)}">Запросить возврат</a></li>`;
    }).join('');
    return `<div class="pet-page-head"><a class="text-link" href="#/account/orders">${icon('arrow')} Все заказы</a><span class="pet-eyebrow">Демонстрационный заказ ${e(order.number)}</span><h1>Заказ ${e(order.number)}</h1><p>Сохранён ${dateLabel(order.date)} для ${e(pet.name)}. Статусы показаны для примера.</p></div><div class="pet-order-detail"><section class="pet-panel"><h2>Статус заказа</h2>${orderProgress(order.status, { icon, escape: e })}<p class="pet-caption">Реальная доставка и автоматическое обновление статуса пока не подключены</p></section><section class="pet-panel"><h2>Товары в заказе</h2><ul class="pet-order-detail-items">${items}</ul><div class="summary-line"><span>Товары</span><strong>${money(subtotal)}</strong></div>${discount ? `<div class="summary-line"><span>Скидка</span><strong>−${money(discount)}</strong></div>` : ''}<div class="summary-line total"><span>Сумма товаров</span><strong>${money(subtotal - discount)}</strong></div><p class="pet-caption">Доставка и оплата в этом демонстрационном заказе не записаны</p></section><div class="pet-order-detail-actions"><a class="button outline" href="${supportLink}">Задать вопрос по заказу ${icon('arrow')}</a><button class="pet-small-button" data-account-repeat="${e(order.id)}">${icon('refresh')} Повторить заказ</button></div></div>`;
  }
  function ordersPage(pet, data, orderId) {
    const list = data.orders.filter(o => o.petId === pet.id);
    if (orderId) {
      const order = list.find(item => item.id === orderId);
      return order ? orderDetailPage(pet, order) : emptyPanel('Заказ не найден', 'Откройте список заказов своего питомца', 'Мои заказы', '#/account/orders');
    }
    return `<div class="pet-page-head"><span class="pet-eyebrow">Коробки для ${e(pet.name)}</span><h1>Мои заказы</h1><p>Что уже приехало и что мы ещё собираем</p></div>${list.length ? `<div class="pet-order-grid">${list.map(o => orderCard(o)).join('')}</div>` : `<section class="pet-panel">${emptyPanel('Первая коробка ещё впереди', store.mode() === 'remote' ? 'После первого настоящего заказа он появится здесь' : 'Выбери товары и сохрани демозаказ в корзине')}</section>`}`;
  }
  function liveOrdersPage(orderId = '') {
    const heading = '<div class="pet-page-head"><span class="pet-eyebrow">Покупки CatManDog</span><h1>Мои заказы</h1><p>Здесь сохранены ваши заказы и их текущий статус</p><button class="pet-small-button" type="button" data-account-refresh-orders>Обновить заказы</button></div>';
    if (remoteOrdersError) return `${heading}<section class="pet-panel"><p role="alert">${e(remoteOrdersError)}</p><button class="button outline" type="button" data-account-refresh-orders>Повторить загрузку</button></section>`;
    if (!Array.isArray(remoteOrders)) return `${heading}<p class="pet-muted" role="status">Загружаем заказы</p>`;
    const formattedDate = value => {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(intlLocale(), { dateStyle: 'medium' }).format(date);
    };
    const status = order => order.payment_status === 'paid'
      ? ((order.delivery_preference?.mode === 'pickup'
        ? {received:'Самовывоз оформлен',packing:'Готов к выдаче',delivered:'Заказ выдан'}
        : { received: 'Заказ принят', packing: 'Собираем заказ', delivering: 'Заказ в пути', delivered: 'Заказ доставлен' })[order.status] || 'Оплата подтверждена')
      : order.payment_status === 'refunded' ? 'Оплата возвращена'
        : order.payment_status === 'failed' ? 'Оплата не прошла' : 'Ожидаем подтверждение оплаты';
    const itemRow = item => {
      const product = productFor(item);
      const image = product ? imageBlock(product.image) : icon('bag');
      const name = item.name || product?.name || 'Товар';
      const label = item.label || '';
      const href = item.productId ? productHref(item.productId) : '';
      const content = `${image}<span><strong>${e(name)}</strong><small>${e(label)} · ${Number(item.qty) || 0} шт × ${money(Number(item.unitPriceCents) / 100)}</small></span>`;
      return `<li><div class="pet-live-order-item">${href ? `<a href="${e(href)}">${content}</a>` : content}</div><strong>${money(Number(item.unitPriceCents) * Number(item.qty) / 100)}</strong></li>`;
    };
    if (orderId) {
      const order = remoteOrders.find(entry => entry.id === orderId);
      if (!order) return `${heading}<section class="pet-panel"><p>Заказ не найден в вашем аккаунте</p><a class="text-link" href="#/account/orders">Все заказы</a></section>`;
      const address = order.delivery_address || {};
      const delivery = order.delivery_preference || {};
      const destination = [address.street, address.building, address.apartment, address.postcode, address.city].filter(Boolean).join(', ');
      const preference = delivery.mode === 'pickup' ? 'Время получения согласуем после оплаты' : delivery.mode === 'slot' || delivery.mode === 'scheduled'
        ? [delivery.date, delivery.window || delivery.time].filter(Boolean).join(' · ')
        : delivery.mode === 'preorder' ? 'Срок доставки подтвердим' : delivery.mode === 'national' ? 'Доставка по Испании' : '';
      return `<div class="pet-page-head"><a class="text-link" href="#/account/orders">${icon('arrow')} Все заказы</a><span class="pet-eyebrow">${e(status(order))}</span><h1>Заказ ${e(order.number)}</h1><p>${e(formattedDate(order.created_at))}</p></div><div class="pet-order-detail"><section class="pet-panel"><h2>Товары в заказе</h2><ul class="pet-order-detail-items pet-live-order-items">${(order.items || []).map(itemRow).join('')}</ul><div class="summary-line"><span>Товары</span><strong>${money(Number(order.subtotal_cents) / 100)}</strong></div>${Number(order.discount_cents) ? `<div class="summary-line"><span>Скидка</span><strong>-${money(Number(order.discount_cents) / 100)}</strong></div>` : ''}<div class="summary-line"><span>Доставка</span><strong>${money(Number(order.delivery_cents) / 100)}</strong></div><div class="summary-line total"><span>Итого с IVA</span><strong>${money(Number(order.total_cents) / 100)}</strong></div></section><section class="pet-panel"><h2>${delivery.mode === 'pickup' ? 'Самовывоз' : 'Доставка'}</h2>${destination ? `<p>${e(destination)}</p>` : ''}${preference ? `<p>${e(preference)}</p>` : ''}<p class="pet-muted">${delivery.mode === 'pickup' ? 'Свяжемся с вами, чтобы согласовать выдачу' : delivery.reserved ? 'Время доставки согласовано' : 'Точное время доставки подтвердим по контактам из заказа'}</p></section>${order.payment_status === 'paid' && order.status !== 'cancelled' ? recurringOfferForOrder(order) : ''}<div class="pet-order-detail-actions"><a class="button outline" href="#/support?order=${encodeURIComponent(order.number)}">Помощь с заказом ${icon('arrow')}</a></div></div>`;
    }
    if (!remoteOrders.length) return `${heading}<section class="pet-panel"><p>Заказов пока нет</p><a class="text-link" href="#/catalog">Посмотреть товары</a></section>`;
    return `${heading}<div class="pet-order-grid">${remoteOrders.map(order => `<article class="pet-order"><div class="pet-order-head"><div><strong>${e(order.number)}</strong><span>${e(formattedDate(order.created_at))}</span></div><span class="pet-status">${e(status(order))}</span></div><ul class="pet-live-order-list">${(order.items || []).map(item => `<li>${e(item.name || 'Товар')}${item.label ? ` · ${e(item.label)}` : ''} × ${Number(item.qty) || 0}</li>`).join('')}</ul><div class="pet-order-bottom"><strong>${money(Number(order.total_cents) / 100)}</strong><a class="pet-small-button" href="#/account/orders/${encodeURIComponent(order.id)}">Детали заказа ${icon('arrow')}</a></div></article>`).join('')}</div>`;
  }
  const recurringCadenceOptions = selected => [2,4,6].map(weeks =>
    `<option value="${weeks}" ${Number(selected) === weeks ? 'selected' : ''}>Каждые ${weeks} ${weeks === 2 || weeks === 4 ? 'недели' : 'недель'}</option>`).join('');
  function recurringItemChoices(order, selected = null) {
    const chosen = new Map((selected || []).map(item => [`${item.productId}|${item.variantId}`, item.qty]));
    return `<fieldset class="recurring-account-items"><legend>Какие товары повторять</legend>${(order.items || []).map((item, index) => {
      const key = `${item.productId}|${item.variantId}`;
      const checked = selected ? chosen.has(key) : true;
      const product = products.find(entry => entry.id === item.productId);
      const sku = productFor(item);
      return recurringProductCard({ item: { ...item, displayPrice: storefrontPrice(sku) }, sku, product,
        imageBlock, escape: e, money, language: locale(), selected: checked,
        input: `<input type="checkbox" name="item" value="${index}" ${checked ? 'checked' : ''}>` });
    }).join('')}</fieldset>`;
  }
  function recurringReadOnlyItems(items) {
    return `<div class="recurring-account-items recurring-account-readonly">${items.map(item => {
      const product = products.find(entry => entry.id === item.productId);
      const sku = productFor(item);
      return recurringProductCard({ item: { ...item, displayPrice: storefrontPrice(sku) }, sku,
        product, imageBlock, escape: e, money, language: locale() });
    }).join('')}</div>`;
  }
  function recurringOfferForOrder(order) {
    if (recurringOrdersError) return `<section class="pet-panel"><h2>Регулярный заказ</h2><p role="alert">${e(recurringOrdersError)}</p></section>`;
    if (!Array.isArray(recurringOrders)) return '';
    const saved = recurringOrders.find(plan => plan.sourceOrderId === order.id);
    if (saved) return `<section class="pet-panel"><h2>Регулярный заказ сохранён</h2><p>Перед следующим заказом мы уточним наличие, цену и доставку. Автоматических списаний нет</p><a class="button outline" href="#/account/recurring">Управлять планом ${icon('arrow')}</a></section>`;
    return `<form class="pet-panel pet-form recurring-account-form" data-account-form="recurring-create" data-order-id="${e(order.id)}"><h2>Повторять покупку?</h2><p>Выберите нужные товары и период. Перед следующим заказом мы всё согласуем с вами. Оплата только после вашего подтверждения</p>${recurringItemChoices(order)}<label class="pet-field">${builderCopy().nextDate}<input type="date" name="nextDate" min="${nextRecurringDate()}" value="${nextRecurringDate()}" required></label><label class="pet-field">Период<select name="cadenceWeeks">${recurringCadenceOptions(4)}</select></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">Сохранить регулярный заказ ${icon('check')}</button></form>`;
  }
  function recurringPage() {
    const head = '<div class="pet-page-head"><h1>Регулярные заказы</h1><p>Планируйте повторные покупки. Каждый раз мы сначала уточним наличие, цену и доставку. Автоматических списаний нет</p></div>';
    const action={ru:['Новая регулярная корзина','Выберите товары и период. План сохранится после оплаты этой покупки','Собрать корзину'],en: ["New regular order","Choose products and frequency. We will save the plan after paying for this purchase","Build your basket"], es:['Nueva cesta periódica','Elige productos y frecuencia. Guardaremos el plan después de pagar esta compra','Preparar la cesta'],uk:['Новий регулярний кошик','Оберіть товари та період. План збережеться після оплати цієї покупки','Зібрати кошик']}[locale()];
    const build = `<section class="pet-panel recurring-builder-entry"><h2>${action[0]}</h2><p>${action[1]}</p><a class="button" href="#/account/recurring/build">${action[2]} ${icon('arrow')}</a></section>`;
    if (recurringOrdersError) return `${head}${build}<section class="pet-panel"><p role="alert">${e(recurringOrdersError)}</p><button class="button outline" type="button" data-account-refresh-recurring>Повторить загрузку</button></section>`;
    if (!Array.isArray(recurringOrders)) return `${head}${build}<p class="pet-muted" role="status">Загружаем планы</p>`;
    if (!recurringOrders.length) return `${head}${build}`;
    return `${head}${build}<div class="recurring-account-list">${recurringOrders.map(plan => {
      const order = remoteOrders?.find(entry => entry.id === plan.sourceOrderId);
      const date = new Date(`${String(plan.nextReviewOn).slice(0,10)}T12:00:00`);
      const next = Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(intlLocale(), { dateStyle: 'medium' }).format(date);
      const statusText = {active:'Активен',paused:'На паузе',cancelled:'Отменён'}[plan.status] || plan.status;
      return `<section class="pet-panel recurring-account-plan"><div class="recurring-account-head"><h2>${order ? `Покупка ${e(order.number)}` : 'Регулярная покупка'}</h2><span class="pet-status">${e(statusText)}</span></div><p class="pet-muted">${plan.status === 'active' ? `${builderCopy().nextDate}: ${e(next)}` : 'Новых проверок пока не будет'}. Это ориентир для связи, заказ и оплата автоматически не создаются</p>${order && plan.status !== 'cancelled' ? `<form class="pet-form recurring-account-form" data-account-form="recurring-update" data-plan-id="${e(plan.id)}" data-order-id="${e(order.id)}">${recurringItemChoices(order, plan.items)}<label class="pet-field">${builderCopy().nextDate}<input type="date" name="nextDate" min="${nextRecurringDate()}" value="${e(String(plan.nextReviewOn).slice(0,10))}" required></label><label class="pet-field">Период<select name="cadenceWeeks">${recurringCadenceOptions(plan.cadenceWeeks)}</select></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button outline" type="submit">Сохранить изменения</button></form>` : `${recurringReadOnlyItems(plan.items || [])}`}<div class="recurring-account-actions">${plan.status === 'active' ? `<button type="button" class="pet-small-button" data-recurring-status="paused" data-plan-id="${e(plan.id)}">Поставить на паузу</button>` : plan.status === 'paused' ? `<button type="button" class="pet-small-button" data-recurring-status="active" data-plan-id="${e(plan.id)}">Возобновить</button>` : ''}${plan.status !== 'cancelled' ? `<button type="button" class="pet-small-button" data-recurring-status="cancelled" data-plan-id="${e(plan.id)}">Отменить план</button>` : ''}</div></section>`;
    }).join('')}</div>`;
  }
  const builderCopy = () => ({
    ru: { title:'Собрать регулярную корзину', intro:'Выберите товары и период. После оплаты этой покупки мы сохраним план. Следующие заказы и их цену согласуем с вами отдельно', search:'Найти товар', placeholder:'Название или артикул', results:'Товары', selected:'Выбрано для повторения', empty:'Пока ничего не выбрано', none:'Товары не найдены', add:'Добавить', remove:'Убрать', quantity:'Количество', nextDate:'Когда нужен следующий заказ', frequency:'Как часто', continue:'Перейти в корзину', back:'Регулярные заказы', existing:'Товары из обычной корзины сохранятся', useCart:'Взять товары из моей корзины', weeks:n=>`Каждые ${n} ${n===6?'недель':'недели'}` },
    en: { title:"Build a regular order", intro:"Choose your products and how often you need them. We’ll save your plan after payment and confirm each future order and its price with you.", search:"Find a product", placeholder:"Name or SKU", results:"Products", selected:"Items to reorder", empty:"No items selected yet", none:"No products found", add:"Add", remove:"Remove", quantity:"Quantity", nextDate:"Next order date", frequency:"How often", continue:"Go to basket", back:"Regular orders", existing:"Your current basket items will stay in your basket", useCart:"Use items from my basket", weeks:n=>`Every ${n} weeks` },
    es: { title:'Preparar una cesta periódica', intro:'Elige productos y frecuencia. Guardaremos el plan después de pagar esta compra. Confirmaremos contigo cada próximo pedido y su precio', search:'Buscar un producto', placeholder:'Nombre o referencia', results:'Productos', selected:'Productos para repetir', empty:'Todavía no has elegido productos', none:'No encontramos productos', add:'Añadir', remove:'Quitar', quantity:'Cantidad', nextDate:'Cuándo necesitas el próximo pedido', frequency:'Frecuencia', continue:'Ir a la cesta', back:'Compras periódicas', existing:'Se conservarán los productos de tu cesta actual', useCart:'Usar los productos de mi cesta', weeks:n=>`Cada ${n} semanas` },
    uk: { title:'Зібрати регулярний кошик', intro:'Оберіть товари та період. Після оплати цієї покупки ми збережемо план. Наступні замовлення та їхню ціну узгодимо з вами окремо', search:'Знайти товар', placeholder:'Назва або артикул', results:'Товари', selected:'Обрано для повторення', empty:'Поки нічого не обрано', none:'Товарів не знайдено', add:'Додати', remove:'Прибрати', quantity:'Кількість', nextDate:'Коли потрібне наступне замовлення', frequency:'Як часто', continue:'Перейти до кошика', back:'Регулярні замовлення', existing:'Товари у звичайному кошику збережуться', useCart:'Взяти товари з мого кошика', weeks:n=>`Кожні ${n} ${n===6?'тижнів':'тижні'}` }
  }[locale()] || null);
  function builderOptions() {
    return products.flatMap(product => product.catalogHidden || product.gift ? [] : snapshots(product)
      .filter(sku => canBuy(sku) && !sku.configurationType)
      .map(sku => ({ product, sku, key:`${product.id}|${sku.id === product.id ? '' : sku.id}` })));
  }
  function builderMatches() {
    const copy=builderCopy();
    const query=builderQuery.trim().toLocaleLowerCase();
    if (!query) return '';
    const matches=builderOptions().filter(({product,sku}) => !query ||
      [product.name,sku.name,sku.label,sku.manufacturerSku,sku.article,sku.sku,sku.ean]
        .some(value => String(value||'').toLocaleLowerCase().includes(query))).slice(0,12);
    return matches.length ? `<h2>${copy.results}</h2>` + matches.map(({product,sku,key}) => `<div class="recurring-builder-result">${recurringProductCard({item:{name:product.name,qty:1,displayPrice:storefrontPrice(sku)},sku,product,imageBlock,escape:e,money,language:locale()})}<button type="button" class="pet-small-button" data-builder-add="${e(key)}">${icon('plus')} ${copy.add}</button></div>`).join('') : `<p class="pet-muted">${copy.none}</p>`;
  }
  function recurringBuilderPage() {
    const copy=builderCopy();
    const selected=[...builderItems].map(([key,qty])=>({option:builderOptions().find(entry=>entry.key===key),key,qty})).filter(entry=>entry.option && entry.qty>0);
    return `<div class="pet-page-head"><a class="text-link" href="#/account/recurring">${icon('arrow')} ${copy.back}</a><h1>${copy.title}</h1><p>${copy.intro}</p></div><section class="pet-panel recurring-builder-panel">${getCart?.()?.length ? `<button type="button" class="button outline" data-builder-use-cart>${copy.useCart}</button>` : ''}<label class="pet-field">${copy.search}<input data-builder-search type="search" value="${e(builderQuery)}" placeholder="${copy.placeholder}" autocomplete="off"></label><div class="recurring-builder-results" data-builder-results>${builderMatches()}</div></section><section class="pet-panel recurring-builder-panel"><h2>${copy.selected}</h2><div class="recurring-builder-selected">${selected.length ? selected.map(({option,key,qty})=>`<div class="recurring-builder-choice">${recurringProductCard({item:{name:option.product.name,qty,displayPrice:storefrontPrice(option.sku)},sku:option.sku,product:option.product,imageBlock,escape:e,money,language:locale()})}<div class="recurring-builder-controls"><span>${copy.quantity}</span><button type="button" data-builder-qty="${e(key)}" data-delta="-1" aria-label="${copy.remove}">${icon('minus')}</button><strong>${qty}</strong><button type="button" data-builder-qty="${e(key)}" data-delta="1" aria-label="${copy.add}">${icon('plus')}</button><button type="button" class="pet-small-button" data-builder-remove="${e(key)}">${copy.remove}</button></div></div>`).join('') : `<p class="pet-muted">${copy.empty}</p>`}</div><label class="pet-field recurring-builder-frequency">${copy.nextDate}<input type="date" data-builder-next-date min="${nextRecurringDate()}" value="${e(builderNextDate)}"></label><label class="pet-field recurring-builder-frequency">${copy.frequency}<select data-builder-weeks>${[2,4,6].map(weeks=>`<option value="${weeks}" ${builderWeeks===weeks?'selected':''}>${copy.weeks(weeks)}</option>`).join('')}</select></label><p class="pet-muted">${copy.existing}</p><button type="button" class="button" data-builder-continue ${selected.length?'':'disabled'}>${copy.continue} ${icon('arrow')}</button></section>`;
  }
  function suppliesPage(pet, data) {
    const list = data.reminders.filter(r => r.petId === pet.id);
    return `<div class="pet-page-head"><span class="pet-eyebrow">Чтобы всё нужное было под лапой</span><h1>Мои запасы</h1><p>Запланированные покупки для ${e(pet.name)} - без автоматических заказов и списаний</p></div><div class="pet-dashboard-grid"><section class="pet-panel"><h2>Мои планы</h2>${list.length ? list.map(reminderRow).join('') : '<p class="pet-muted">Пока ничего не запланировано</p>'}</section><form class="pet-panel pet-form" data-account-form="reminder"><h2>Добавить в планы</h2><label class="pet-field">Что понадобится<input name="title" required maxlength="120" placeholder="Например, наполнитель"></label><label class="pet-field">Когда понадобится<input name="date" type="date" required min="${new Date().toISOString().slice(0, 10)}"></label><label class="pet-field">Товар <span>Необязательно</span><select name="productId"><option value="">Выберу позже</option>${products.filter(p => !p.catalogHidden && p.pet !== 'dog').map(p => `<option value="${e(p.id)}">${e(p.name)}</option>`).join('')}</select></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">Сохранить план ${icon('plus')}</button></form></div>`;
  }
  function perksPage(pet, data) {
    const link = location.href.split('#')[0] + '#/join?ref=' + encodeURIComponent(data.referral);
    return `<div class="pet-page-head"><span class="pet-eyebrow">Поводы порадовать ${e(pet.name)}</span><h1>Подарки и бонусы</h1><p>Маленькие приятности для тебя и твоих друзей</p></div><div class="pet-dashboard-grid"><section class="pet-panel pet-perk"><span class="pet-perk-icon">${icon('gift')}</span><h2>Первый подарок</h2><p>10% на демонстрационный заказ<br>Код <strong>WELCOME10</strong></p><form class="pet-form" data-account-form="promo"><label class="pet-field">Мой промокод<input name="code" required maxlength="40" value="${e(data.promo || '')}" placeholder="WELCOME10" autocapitalize="characters"></label><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">Применить промокод</button></form>${data.promo ? `<p class="pet-success">${icon('check')} ${e(data.promo)} активен - скидка 10% в демокорзине</p>` : ''}</section><section class="pet-panel pet-perk"><span class="pet-perk-icon">${icon('paw')}</span><h2>Позови друга</h2><p>Пусть у его хвостика тоже появится свой кабинет</p><label class="pet-field">Моя ссылка<input value="${e(link)}" readonly data-account-referral aria-label="Реферальная ссылка"></label><button class="pet-small-button" data-account-copy>${icon('copy')} Скопировать ссылку</button><p class="pet-caption">Ссылка ведёт к регистрации питомца Учёт приглашений и начисление бонусов пока не подключены</p></section></div><a class="pet-gift-banner" href="${storefrontHref(pet.species==='dog'?'/regalos/perros':'/regalos/gatos',locale())}" ><div><span class="pet-eyebrow">Подарочные наборы</span><h2>У тебя есть повод</h2><p>Гостинцы, день рождения и подарки просто так</p></div>${icon('arrow')}</a>`;
  }
  function profilePage(pet) { return `<div class="pet-page-head"><span class="pet-eyebrow">Знакомимся ближе</span><h1>Я - ${e(pet.name)}</h1><p>Мои привычки и предпочтения могут меняться</p></div><form class="pet-panel pet-form" data-account-form="profile">${petFields(pet)}<p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">Сохранить мой профиль ${icon('check')}</button></form>`; }
  function humanPage(data) {
    return `<div class="pet-page-head"><span class="pet-eyebrow">Кто помогает мне с покупками</span><h1>Мой человек</h1><p>Имя и контакты в кабинете</p></div><form class="pet-panel pet-form" data-account-form="human"><div class="pet-form-grid"><label class="pet-field">Имя моего человека<input name="name" maxlength="80" autocomplete="given-name" value="${e(data.human.name)}"></label><label class="pet-field">Email<input type="email" name="email" autocomplete="email" value="${e(data.human.email)}" placeholder="name@example.com"></label><label class="pet-field pet-field-wide">Telegram <span>Необязательно</span><input name="telegram" maxlength="33" pattern="@?[A-Za-z0-9_]{5,32}" value="${e(data.human.telegram)}" placeholder="@username"></label></div><p class="pet-form-error" data-account-error role="alert"></p><button class="button" type="submit">Сохранить контакты ${icon('check')}</button></form>${store.mode() === 'remote' && googleClientId ? `<section class="pet-panel pet-google-link"><h2>Вход через Google</h2>${customer?.googleLinked ? '<p class="pet-muted">Google подключён к этому кабинету</p>' : '<p class="pet-muted">Подключите Google с тем же email, чтобы входить без пароля</p><div class="pet-google-control" data-google-mode="link"></div><p class="pet-form-error" data-google-error role="alert"></p>'}</section>` : ''}`;
  }
  function page(path, params) {
    if (path === '/pet') return petCardPage(params);
    if (path === '/coupon') return couponPage();
    if (['login','register','recover','reset','verify','check-email'].includes(path.split('/')[2]) && path.startsWith('/account/')) return authPage(path.split('/')[2]);
    if (path === '/join' || path === '/account/welcome') return onboarding(params);
    if ((path.startsWith('/account/orders') || path.startsWith('/account/recurring')) && store.mode() !== 'remote' && accountsEnabled) return authPage('login');
    const pet = store.activePet();
    if (!pet) return store.mode() === 'remote'
      ? path.startsWith('/account/orders') || path.startsWith('/account/recurring') ? `<div class="page pet-account"><a class="text-link" href="#/account">${icon('arrow')} Мой кабинет</a>${path === '/account/recurring/build' ? recurringBuilderPage() : path.startsWith('/account/recurring') ? recurringPage() : liveOrdersPage(path.split('/')[3])}</div>` : emptyAccount()
      : accountsEnabled ? authPage('login') : onboarding(params);
    const data = store.get();
    const section = path.split('/')[2] || '';
    const content = section === 'care' ? accountTools({ pet, data, escape: e, icon }) : section === 'promos' && store.mode() === 'remote' ? promoPanel() : section === 'supplies' ? suppliesPage(pet, data) : section === 'recurring' && store.mode() === 'remote' ? path === '/account/recurring/build' ? recurringBuilderPage() : recurringPage() : section === 'profile' ? profilePage(pet) : section === 'human' ? humanPage(data) : section === 'orders' ? store.mode() === 'remote' ? liveOrdersPage(path.split('/')[3]) : ordersPage(pet, data, path.split('/')[3]) : dashboard(pet, data);
    return `<div class="page pet-account">${pageNote()}<div class="pet-account-layout"><aside class="pet-sidebar"><a class="pet-account-brand" href="#/account">${icon('paw')} Кабинет с хвостиком</a><div class="pet-switcher" role="group" aria-label="Мои питомцы">${data.pets.map(p => `<button data-account-pet="${e(p.id)}" aria-pressed="${p.id === pet.id}" class="${p.id === pet.id ? 'active' : ''}">${petIcon(p)}<span data-no-translate>${e(p.name)}</span>${p.id === pet.id ? icon('check') : ''}</button>`).join('')}</div><a class="pet-add" href="#/join?add=1">${icon('plus')} Добавить питомца</a><nav class="pet-navigation" aria-label="Разделы кабинета">${sections.filter(([key]) => (key !== 'promos' && key !== 'recurring' || store.mode() === 'remote') && (key !== 'orders' || store.mode() !== 'personal')).map(([key, label, glyph]) => `<a href="#/account${key ? '/' + key : ''}" ${section === key ? 'aria-current="page"' : ''}>${icon(glyph)} ${label}</a>`).join('')}</nav>${customer?.canManageStore ? `<a class="pet-admin-entry" href="/admin">${icon('shield')} Управление магазином ${icon('arrow')}</a>` : ''}<button class="pet-exit" data-account-exit>${icon('arrow')} ${store.mode() === 'demo' ? 'Создать свой кабинет' : store.mode() === 'remote' ? 'Выйти из аккаунта' : 'Закрыть кабинет'}</button><p class="pet-sidebar-note">Каждому хвостику<br>немного больше заботы</p></aside><div class="pet-account-content">${content}</div></div></div>`;
  }
  async function click(button) {
    if (button.hasAttribute('data-builder-use-cart')) {
      const options=new Map(builderOptions().map(entry=>[entry.key,entry]));
      for(const item of getCart?.() || []) { const key=`${item.productId||item.id}|${item.variantId||''}`; if(options.has(key)) builderItems.set(key,Math.min(99,Number(item.qty)||1)); }
      render();return;
    }
    if (button.hasAttribute('data-builder-add')) { const key=button.dataset.builderAdd; if(builderOptions().some(entry=>entry.key===key)) { builderItems.set(key,Math.min(99,(builderItems.get(key)||0)+1)); render(); } return; }
    if (button.hasAttribute('data-builder-remove')) { builderItems.delete(button.dataset.builderRemove); render(); return; }
    if (button.hasAttribute('data-builder-qty')) { const key=button.dataset.builderQty; const qty=Math.min(99,(builderItems.get(key)||0)+Number(button.dataset.delta)); if(qty<1) builderItems.delete(key); else builderItems.set(key,qty); render(); return; }
    if (button.hasAttribute('data-builder-continue')) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(builderNextDate) || builderNextDate < nextRecurringDate()) {
        notify(({ru:'Выберите будущую дату следующего заказа',en: "Choose a future date for the next order", es:'Elige una fecha futura para el próximo pedido',uk:'Оберіть майбутню дату наступного замовлення'})[locale()]);
        return;
      }
      const options=builderOptions();
      const items=[...builderItems].map(([key,qty])=>({option:options.find(entry=>entry.key===key),qty})).filter(entry=>entry.option && entry.qty>0);
      if(items.length && startRecurringBasket(items.map(({option,qty})=>({productId:option.product.id,variantId:option.sku.id===option.product.id?null:option.sku.id,size:option.sku.label||option.sku.sizes?.[0]||'',qty})),builderWeeks,builderNextDate)) navigate('/cart');
      return;
    }
    if (button.hasAttribute('data-account-pet')) { store.switchPet(button.dataset.accountPet); render(); await syncChanges().catch(() => {}); }
    if (button.hasAttribute('data-account-exit')) { if (store.mode() === 'remote') { try { await api.logout(); setCustomer(null); store.disconnectRemote(); remoteOrders = null; remoteOrdersError = ''; recurringOrders = null; recurringOrdersError = ''; navigate('/account/login'); } catch (error) { notify(error.message); } } else { store.open('personal'); navigate('/account/welcome'); } }
    if (button.hasAttribute('data-account-refresh-orders')) { await refreshOrders(); await refreshRecurring(); }
    if (button.hasAttribute('data-account-refresh-recurring')) await refreshRecurring();
    if (button.hasAttribute('data-recurring-status')) {
      if (button.dataset.recurringStatus === 'cancelled' &&
          !window.confirm(({ ru: 'Отменить регулярный заказ? Этот план нельзя будет возобновить',
            en: "Cancel this regular order? You won't be able to reactivate this plan",
            es: '¿Cancelar la compra periódica? No podrás reactivar este plan',
            uk: 'Скасувати регулярне замовлення? Цей план не можна буде відновити' })[locale()])) return;
      try { await api.updateRecurringOrder(button.dataset.planId, { status: button.dataset.recurringStatus });
        await refreshRecurring(); notify('План обновлён'); } catch (error) { notify(error.message); }
    }
    if (button.hasAttribute('data-account-reminder')) { store.toggleReminder(button.dataset.accountReminder); render(); await syncChanges().catch(() => {}); }
    if (button.hasAttribute('data-account-repeat')) {
      const order = store.get().orders.find(o => o.id === button.dataset.accountRepeat && o.petId === store.activePet()?.id);
      if (order) { repeatOrder(order.items); navigate('/cart'); }
    }
    if (button.hasAttribute('data-account-copy')) {
      try { await navigator.clipboard.writeText(document.querySelector('[data-account-referral]').value); notify('Ссылка скопирована'); } catch { document.querySelector('[data-account-referral]').select(); notify('Выделили ссылку - её можно скопировать'); }
    }
    if (button.hasAttribute('data-account-save-order')) {
      if (!store.activePet()) { navigate('/join'); return; }
      try { store.recordOrder(getCart()); navigate('/account/orders'); } catch (error) { notify(error.message); }
    }
  }
  function change(target) {
    if (target.hasAttribute('data-builder-weeks')) { builderWeeks=[2,4,6].includes(Number(target.value))?Number(target.value):4; return; }
    if (target.hasAttribute('data-builder-next-date')) { builderNextDate=target.value; return; }
    const form = target.closest('[data-account-form="join"], [data-account-form="profile"]');
    if (!form || !['species', 'age', 'birthday'].includes(target.name)) return;
    if (target.matches('.pet-choice-option input')) {
      const choice = target.closest('.pet-choice');
      choice.querySelector('[data-pet-choice-value]').textContent = target.parentElement.querySelector('span').textContent;
      choice.open = false;
      choice.querySelector('summary').focus();
    }
    const preview = form.querySelector('[data-pet-age-preview]');
    preview.textContent = form.elements.species.value === 'cat' ? catAgePreview(form.elements.birthday.value) : '';
  }
  function input(target) {
    if (!target.hasAttribute('data-builder-search')) return;
    builderQuery=target.value.slice(0,100);
    const results=target.closest('.recurring-builder-panel')?.querySelector('[data-builder-results]');
    if(results) results.innerHTML=builderMatches();
  }
  function dismissChoices(target) {
    document.querySelectorAll('.pet-choice[open]').forEach(choice => {
      if (!choice.contains(target)) choice.open = false;
    });
  }
  function escapeChoices() {
    const open = document.querySelector('.pet-choice[open]');
    if (!open) return;
    open.open = false;
    open.querySelector('summary').focus();
  }
  async function syncChanges() {
    if (store.mode() !== 'remote') return;
    try { await store.sync(); }
    catch (error) { notify(error.message); throw error; }
  }
  async function submit(form) {
    const values = new FormData(form);
    try {
      const kind = form.dataset.accountForm;
      if (kind === 'recurring-create' || kind === 'recurring-update') {
        const order = remoteOrders?.find(entry => entry.id === form.dataset.orderId);
        if (!order) throw new Error('Исходный заказ не найден');
        const items = values.getAll('item').map(index => order.items[Number(index)]).filter(Boolean).map(item =>
          ({ productId: item.productId, variantId: item.variantId, qty: Number(item.qty) }));
        if (!items.length) throw new Error('Выберите хотя бы один товар');
        const choice = { items, cadenceWeeks: Number(values.get('cadenceWeeks')), nextDate:values.get('nextDate') };
        if (kind === 'recurring-create') await api.createRecurringOrder({ orderId: order.id, ...choice });
        else await api.updateRecurringOrder(form.dataset.planId, choice);
        await refreshRecurring(); notify(kind === 'recurring-create' ? 'Регулярный заказ сохранён' : 'План обновлён');
        return;
      }
      if (kind === 'coupon-activate') {
        couponAttemptCode = String(values.get('code') || '').trim().toUpperCase();
        couponError = '';
        couponHelpResult = null;
        try { await applyPromo(couponAttemptCode); }
        catch (error) { couponError = error.message; }
        render();
        return;
      }
      if (kind === 'coupon-help') {
        const phone = String(values.get('phone') || '').trim();
        const email = String(values.get('email') || '').trim();
        if (!phone && !email) throw new Error('Укажите телефон или email');
        const button = form.querySelector('button[type=submit]');
        button.disabled = true;
        try {
          couponHelpResult = await api.couponHelp({ code:values.get('code'),
            reason:values.get('reason'), phone, email });
          render();
        } finally { if (button.isConnected) button.disabled = false; }
        return;
      }
      if (kind === 'register' || kind === 'login') {
        if (kind === 'register' && values.get('password') !== values.get('passwordConfirm')) throw new Error('Пароли не совпадают');
        const button = form.querySelector('button[type=submit]'); button.disabled = true;
        try {
          const result = await api[kind]({ email: values.get('email'), password: values.get('password'),
            name: values.get('name'), ...(kind === 'register' ?
              { promoCode: pendingPromoCode(), returnTo: petCardIntent() ? 'pet' : checkoutIntent() ? 'checkout' : cartIntent() ? 'cart' : ordersIntent() ? 'orders' : '' } : {}) });
          if (kind === 'register') { pendingEmail = result.email; pendingLinkKind = 'verify'; navigate('/account/check-email' + authReturn()); }
          else {
            announceAccountAnalytics('login', 'email');
            const hasCoupon = !!pendingPromoCode();
            await refreshCustomer(); await loadRemote(); navigate(afterSignIn(hasCoupon));
          }
        } catch (error) {
          if (kind === 'login' && error.status === 403) {
            pendingEmail = String(values.get('email') || '');
            pendingLinkKind = 'verify';
            navigate('/account/check-email' + authReturn());
          }
          throw error;
        } finally { button.disabled = false; }
        return;
      }
      if (kind === 'recover' || kind === 'resend-verification') {
        pendingEmail = String(values.get('email') || '');
        pendingLinkKind = kind === 'recover' ? 'reset' : 'verify';
        const returnTo = petCardIntent() ? 'pet' : checkoutIntent() ? 'checkout' : cartIntent() ? 'cart' : ordersIntent() ? 'orders' : '';
        if (kind === 'recover') await api.recover(pendingEmail, returnTo);
        else await api.resendVerification(pendingEmail, returnTo);
        navigate('/account/check-email' + authReturn());
        notify('Проверьте адрес и почту');
        return;
      }
      if (kind === 'reset') {
        if (values.get('password') !== values.get('passwordConfirm')) throw new Error('Пароли не совпадают');
        await api.reset(values.get('token'), values.get('password'));
        navigate('/account/login' + authReturn());
        notify('Пароль обновлён. Войдите с новым паролем');
        return;
      }
      if (kind === 'join' || kind === 'profile') {
        const fields = { name: values.get('name'), species: values.get('species'), sex: values.get('sex'), birthday: values.get('birthday'), age: values.get('age'), breed: values.get('breed'), food: values.get('food'), notes: values.get('notes'), preferences: values.getAll('preferences') };
        if (kind === 'join') {
          if (routeAdding() === false && store.mode() !== 'remote') store.open('personal');
          store.savePet(fields);
          if (values.has('humanName')) store.saveHuman({ name: values.get('humanName') });
          if (values.get('ref')) store.setReferral(values.get('ref'));
          await syncChanges();
          const next = new URLSearchParams(location.hash.split('?')[1]).get('return');
          if (next === 'trip' && store.tripDraft()) { store.saveTrip(store.tripDraft()); await syncChanges(); navigate('/account/care'); }
          else if (next === 'clinics') navigate('/useful/clinics');
          else navigate(petCardIntent() ? '/account/profile' : '/account');
        } else { store.savePet(fields, store.activePet().id); await syncChanges(); render(); notify('Профиль сохранён'); }
      }
      if (kind === 'human') { store.saveHuman({ name: values.get('name'), email: values.get('email'), telegram: values.get('telegram') }); await syncChanges(); notify('Настройки сохранены'); }
      if (kind === 'reminder') { store.addReminder({ title: values.get('title'), date: values.get('date'), productId: values.get('productId') }); await syncChanges(); render(); notify('Покупка добавлена в планы'); }
      if (kind === 'promo') {
        if (store.mode() === 'remote') {
          await applyPromo(values.get('code'));
          if (location.hash !== '#/coupon') render();
        } else { store.applyPromo(values.get('code')); render(); notify('Демопромокод активирован'); }
      }
    } catch (error) { if (form.isConnected) formError(form).textContent = error.message; else notify(error.message); }
  }
  const routeAdding = () => new URLSearchParams(location.hash.split('?')[1]).get('add') === '1';
  async function applyPromo(code) {
    if (store.mode() === 'remote') {
      const result = await api.claimPromo(code);
      store.setRemoteCoupon(result.coupon);
      if (result.coupon.status === 'ready') notify('Купон сохранён в кабинете');
      return result.coupon;
    }
    guestCoupon = (await api.activateCoupon(code)).coupon;
    rememberPromo(code);
    couponError = '';
    navigate('/coupon');
    return guestCoupon;
  }
  const promo = () => store.mode() === 'remote' ? store.promo()
    : guestCoupon?.status === 'ready' ? { code: guestCoupon.code, percent: guestCoupon.percent,
      freeShipping: guestCoupon.freeShipping === true } : null;
  function couponPaid() {
    guestCoupon = null;
    try { localStorage.removeItem(pendingPromoKey); } catch { /* Storage unavailable */ }
  }
  function checkoutProfile() {
    if (store.mode() !== 'remote' || !customer) return null;
    const human = store.get().human || {};
    return { accountId: customer.id, ...(human.checkout || {}),
      name: human.checkout?.name || human.name || customer.name || '',
      email: human.checkout?.email || customer.email || '',
      phone: human.checkout?.phone || customer.phone || '' };
  }
  async function saveCheckoutProfile(values) {
    if (store.mode() !== 'remote' || !customer) return;
    store.saveHuman({ checkout: {
      name: values.name, email: values.email, phone: values.phone,
      whatsapp: values.whatsapp === true,
      deliveryRegion: values.deliveryRegion, city: values.city,
      postcode: values.postcode, street: values.street,
      building: values.building, apartment: values.apartment
    } });
    await syncChanges();
  }
  return { page, click, change, input, dismissChoices, escapeChoices, submit, store, initialize, syncChanges,
    handleLink, afterRender, applyPromo, refreshPromo, promo, couponPaid,
    checkoutProfile, saveCheckoutProfile, refreshOrders, refreshRecurring,
    isSignedIn: () => store.mode() === 'remote' && !!customer,
    recurringAvailable: () => accountsEnabled, customerEmail: () => customer?.email || '' };
}
