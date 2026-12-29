import { mountSupport } from './support-chat.js';
import { mountDeals } from './home-deals.js';
import { giftSection } from './gift-collection.js';
import { createBasketController } from './basket-controller.js';
import { catalogHeading } from './catalog-heading.js';
import { deliveryBadge, deliveryDetail, refreshDelivery, afterLocalCutoff } from './delivery-display.js';
import { catalogControls, priceFilter, discountFilter, selectedLabel } from './catalog-controls.js';
import { activateHome, activateListing } from './listing-layout.js';
import { enhanceProduct } from './product-layout.js';
import { validCatalogResponse } from './catalog-response.js';
import { listingAvailability, shopAvailability, stockedListingVariant } from './storefront-availability.js';
import { offerLimitText, offerSeo, offersPage, hasOffer, offerBadge, oldPrice } from './sku-offers.js';
import { detailVariantId } from './product-default.js?v=middle-size-20261214';
import { catalogCollection } from './catalog-collections.js';
import { productBreadcrumbs, productTrail } from './product-navigation.js';
import { mountJournalArticleTools } from './journal-article-client.js';
import { mountJournalFeedback, trackJournalAction } from './journal-feedback-client.js';
import { mountJournalCalendar } from './journal-calendar-client.js';
import { homeSeoCopy } from './home-seo-copy.js';
import { validateCheckoutFields, refreshCheckoutFieldError } from './checkout-field-validation.js?v=classic-checkout-20261201';
import { readCheckoutSession, writeCheckoutSession } from './checkout-draft.js';
import { showCheckoutReview } from './google-customer-reviews.js';
import { loadProductReviews } from './product-reviews.js';
import { orderedVariants } from './product-content.js?v=pack-weight-20261128';
import { createUsefulUI } from './useful.js?v=yagu-toys-20261116';
import { createAccountUI } from './account.js?v=delivery-regions-20261122';
import { hasVariants, snapshots, resolveVariant, storefrontPrice, canBuy, catalogPrice, normalizeCart, cartSku, sameCartSku } from './variants.js?v=giftbox-sale-20261128';
import { accessoryDetail, customerDetails } from './accessory-ui.js?v=delivery-display-1';
import { atelierDescriptionMarkup } from './atelier-description.js';
import { deliveryPage, litterDeliveryNotice } from './delivery-page.js?v=all-spain-20261128';
import { deliveryLinkLabel, productDeliveryKind, deliveryTiming, importChargesNotice } from './delivery-timing.js?v=all-spain-20261128';
import { atelierHasOptions, atelierDefaults, atelierSelection, atelierOptionsMarkup } from './atelier-configuration.js?v=atelier-click-colors-20261121';
import { installPhotoViewer, photoLabel } from './photo-viewer.js';
import { productGallery } from './product-gallery.js?v=atelier-hidden-studio-20261128';
import { basketGroups, fulfillmentState, renderLiveBasket } from './live-basket-ui.js?v=all-spain-final-20261128';
import { recommendForProduct } from './recommendations.js?v=atelier-related-20261121';
import { appendHomeBatch, homeGroups, homeGroupsForPet, homeGroupForProduct, homeFeatureOptions, homePriceVariant, matchesHomeFeature, matchesHomePrice, homePriceOptions, matchesPet, homeCatOrder, homeDogOrder, homeFeaturedVariant, prioritizeHomeShelf } from './home-catalog.js?v=append-1';
import { categories, products as initialProducts } from './data.js?v=rc-energy-4300-20261210';
import { churuGiftCartLabel, giftBoxDetail, giftBoxLanding, normalizeGiftBoxState, replaceGiftBoxFlavor } from './gift-box-ui.js?v=giftbox-sale-20261128';
import { giftBoxSelection, sameCartConfiguration } from './gift-box-configuration.js';
import { createCheckoutUI } from './checkout-ui.js?v=sessions-1';
import { quickBasketMatches } from './quick-basket-search.js';
import { draftAfterQuickAdd, normalizeRecurringDraft, recurringChoiceFromCart, renderRecurringCart, recurringKey } from './recurring-cart.js?v=quick-basket-20261127';
import { availabilityRequestPage } from './availability-request-ui.js?v=yagu-toys-20261116';
import { orderVariantId } from './order-progress.js';
import { applyServerCatalog } from './server-prices.js?v=delivery-display-1';
import { basketModel, pickupBasketPage, pickupCheckoutPage, pickupConfirmationPage, pickupCopy } from './pickup-flow.js?v=pickup-shared-ui-20261121';

import { activeHomeLanding } from './collections.js?v=yagu-toys-20261116';
import { homePromotions, homeShortcutLanding } from './home-shortcuts.js?v=gift-box-preview-20261128-v2';
import { handleCatPickClick } from './cat-picks.js?v=picks-seo-20261112';
import { productCardLabel, productImageAlt } from './product-card-labels.js';
import { installLocale, intlLocale, locale, translate } from './locale.js?v=rc-energy-4300-20261210';
import { journalArticles, journalCard, journalCopy, renderJournalArticle, renderJournalList } from './journal-ui.js';
import { journalPath, journalRoute, legacyJournalId } from './journal-routes.js';
import { seoCategoryForPath, seoCategoryPath } from './seo-categories.js';
import { productHref as canonicalProductHref, productDetailHeading, seoProductForId, seoProductForPath } from './seo-products.js?v=rc-energy-4300-20261210';
import { catFoodAssortment, catFoodPage, renderCatFoodPage } from './cat-food-storefront.js';
import { commercialFoodAssortment, commercialFoodPage, renderCommercialFoodPage } from './commercial-food-storefronts.js';
import { accessoryPage, renderAccessoryPage } from './accessory-storefronts.js';
import { catFountainsPath, isCatFountainRequest } from './cat-fountain-storefront.js';
import { seoPickForPath } from './seo-picks.js';
import { storefrontNavigationHref, storefrontRoute } from './storefront-language-routes.js';
import { storefrontPageCopy } from './storefront-language-copy.js';
import { analyticsItem, announceCommerce } from './analytics-events.js?v=delivery-status-3';
import { installAnalytics } from './analytics-consent.js?v=sessions-1';
import { createCartActivity } from './cart-activity.js?v=internal-browser-20261117';
import { completions, giftSearch } from './search-completions.js';
import { foodCategoryForQuery } from './catalog-search.js?v=brand-alias-20261127';
import { catalogBatchSize, catalogBrandFilterValue, catalogCategories, catalogShownCount, categoryKey, categoryLabel, filterCatalog, offerProducts, storeSearch, findStoreProducts as findCatalogProducts, normalizeCatalogParams } from './catalog-listing.js';
import { keepUnavailableLast } from './catalog-stock-sort.js?v=heybo-stock-order3-20261125';
import { rememberProductOrigin, claimOrigin, sourceTrail, anchorScroll, browserProductReturn, requestProductReturn,
  takeProductReturnScroll } from './product-return.js';
import { saveQuantity, transferQuantity, restoreQuantity, quantityLimitMessage } from './product-quantity.js';
import { variantHref } from './variant-url.js';

// Use the public catalog to select the published HeyboPet models.
const products = initialProducts.filter(p => !p.id.startsWith('heybopet-'));
const catalogProducts = products.filter(p => !p.catalogHidden);
const app = document.querySelector('#app');
installPhotoViewer(app, () => locale());
// The localized server heading is specific to the family, not the current pack.
const initialTitle = app.hasAttribute('data-server-content') ? document.title : null;
const initialHeading = app.querySelector('h1')?.textContent;
const analyticsConsent = document.querySelector('#analytics-consent');
const toastElement = document.querySelector('#toast');
const pathname = storefrontRoute(location.pathname).pathname;
const localizedHref = href => storefrontNavigationHref(href, locale());
const productHref = id => localizedHref(canonicalProductHref(id));
installLocale();
mountSupport(locale());
const analytics = installAnalytics(locale());
const displayArticles = journalArticles(locale());
const paths = {map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5 5-3Z"/>',phone:'<path d="m7 3 3 5-3 2a15 15 0 0 0 7 7l2-3 5 3-2 4C9 21 3 15 3 5l4-2Z"/>',cat:'<path d="M5 8 4 3l6 4h4l6-4-1 5c2 2 3 4 3 6 0 5-4 8-10 8S2 19 2 14c0-2 1-4 3-6Z"/><path d="M8 13h.01M16 13h.01M11 17h2m-9-1H1m19 0h3"/>',paw:'<ellipse cx="12" cy="16" rx="6" ry="5"/><ellipse cx="5" cy="8" rx="2" ry="3"/><ellipse cx="10" cy="5" rx="2" ry="3"/><ellipse cx="15" cy="5" rx="2" ry="3"/><ellipse cx="20" cy="8" rx="2" ry="3"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-14 4h3m4 0h3"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z"/>',shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-2l2 3M4 16l2 3a7 7 0 0 0 12-2"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',heart:'<path d="M20.8 4.8a5.4 5.4 0 0 0-7.6 0L12 6l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.6a5.4 5.4 0 0 0 0-7.6Z"/>',bag:'<path d="M5 7h14l1 14H4L5 7Z"/><path d="M9 9V5a3 3 0 0 1 6 0v4"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',leaf:'<path d="M20 3C8 2 3 8 5 15s13 7 15-12Z"/><path d="M3 21 16 8"/>',truck:'<path d="M2 4h12v13H2zM14 9h4l4 5v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',check:'<path d="m5 12 4 4L19 6"/>'};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.heart}</svg>`;
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const itemCount = n => locale() === 'en' ? `${n} ${n === 1 ? "product" : "products"}` : locale() === 'es' ? `${n} ${n === 1 ? 'producto' : 'productos'}` : `${n} ${({one:'товар',few:'товара',many:'товаров',other:'товара'})[new Intl.PluralRules('ru-RU').select(n)]}`;
const variantCount = n => {
  if (locale() === 'es') return `${n} ${n === 1 ? 'formato' : 'formatos'}`;
  const language = locale() === 'uk' ? 'uk' : 'ru';
  const forms = language === 'uk'
    ? { one: 'варіант', few: 'варіанти', many: 'варіантів', other: 'варіанта' }
    : { one: 'вариант', few: 'варианта', many: 'вариантов', other: 'варианта' };
  return `${n} ${forms[new Intl.PluralRules(language).select(n)]}`;
};
const money = value => Number.isFinite(value) ? new Intl.NumberFormat(intlLocale(),{style:'currency',currency:'EUR',currencyDisplay:'narrowSymbol'}).format(value) : locale() === 'en' ? "Unavailable" : locale() === 'es' ? 'No disponible' : 'Недоступно';
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}}
let cart = normalizeCart(read('catmandog-cart',[]), products);
let pickupCart = normalizeCart(read('catmandog-pickup-cart',[]), products);
const pickupDraftKey = 'catmandog-pickup-draft';
let pickupContact = readCheckoutSession(pickupDraftKey) || read('catmandog-pickup-contact', {});
let pickupError = '';
let pickupBusy = false;
let pickupPayment = null;
function rememberPickup(form) {
  const values = new FormData(form);
  pickupContact = Object.fromEntries(['name', 'email', 'phone', 'promoCode']
    .map(name => [name, String(values.get(name) || '')]));
  writeCheckoutSession(pickupDraftKey, pickupContact);
}
function savePickupCart() { try { localStorage.setItem('catmandog-pickup-cart', JSON.stringify(pickupCart)); } catch {} }
function pickupItems() { return pickupCart.map(item => ({ productId:item.productId, variantId:item.variantId, qty:item.qty })); }
function pickupCount() { return pickupCart.reduce((total,item) => total + item.qty, 0); }
function exceedsOffer(sku, qty) {
  if (!sku?.offerLimit || qty <= sku.offerLimit) return false;
  notify(offerLimitText(sku.offerLimit, locale()));
  return true;
}
function addPickup(productId, variantId, qty = 1) {
  const product = products.find(item => item.id === productId);
  const sku = product && resolveVariant(product, variantId);
  if (!sku?.pickupAvailable || !canBuy(sku)) return false;
  const next = { id:product.id, productId:product.id, variantId:hasVariants(product) ? sku.id : null,
    variantLabel:sku.label || '', size:sku.label || '', qty };
  const line = pickupCart.find(item => sameCartSku(item,next));
  if (exceedsOffer(sku,(line?.qty || 0)+qty)) return false;
  if (line) line.qty = Math.min(99,line.qty + qty); else pickupCart.push(next);
  analytics.track?.('add_to_cart',{sku:sku.id,qty});
  pickupError = '';
  savePickupCart();
  return true;
}
function pickupBar() {
  const count = pickupCount();
  if (!count) return '';
  const copy = pickupCopy[locale()] || pickupCopy.es;
  return `<a class="pickup-basket-bar" href="#/pickup-cart">${icon('bag')}<span>${escape(copy.cart)} · ${escape(copy.count(count))}</span>${icon('arrow')}</a>`;
}
let recurringDraft = (() => { try { return JSON.parse(sessionStorage.getItem('catmandog-recurring-draft') || 'null'); }
  catch { return null; } })();
function saveRecurringDraft() {
  recurringDraft = normalizeRecurringDraft(recurringDraft, cart);
  try { sessionStorage.setItem('catmandog-recurring-draft', JSON.stringify(recurringDraft)); } catch {}
}
const CUSTOMER_SPLIT_CHECKOUT_ENABLED = false;
let basketGrouping = read('catmandog-delivery-grouping','together') === 'separate' ? 'separate' : 'together';
let checkoutGroup = (() => { try { return sessionStorage.getItem('catmandog-checkout-group') === 'stock' ? 'stock' : 'all'; } catch { return 'all'; } })();
function checkoutCart() {
  const groups = basketGroups(cart, products);
  return CUSTOMER_SPLIT_CHECKOUT_ENABLED && checkoutGroup === 'stock' && basketGrouping === 'separate' && groups.stock.length && groups.supplier.length
    ? groups.stock.map(entry => entry.item) : cart;
}
function cartUnitPrice(item){return storefrontPrice(cartSku(item,products));}
let favorites = read('catmandog-favorites',[]); if(!Array.isArray(favorites))favorites=[];favorites=favorites.filter(x=>products.some(p=>p.id===x));
let catalogPriceMax = Math.max(100, Math.ceil(Math.max(...catalogProducts.map(p => catalogPrice(p).max ?? 0)) / 10) * 10);
let catalogUnavailable = false;
let catalogLoading = ['http:', 'https:'].includes(location.protocol);
const cartActivity = createCartActivity(() => catalogLoading ? [] : cart, () => activityStage());
const browsingPetKey = 'catmandog-browsing-pet';
let browsingPet = (() => {
  try {
    const pet = sessionStorage.getItem(browsingPetKey);
    return ['cat','dog'].includes(pet) ? pet : '';
  } catch { return ''; }
})();
let homeOffers=false, homePet=browsingPet || 'cat', homeGroup='', homeBrand='', homePrice='', homeFeature='', homeVisible=homePageSize(), selectedSize='', detailQuantity=1, detailOptions={}, priceLimit=catalogPriceMax, journalCategory='';
const navigationType = performance.getEntriesByType('navigation')[0]?.type;
const position = history.state?.storefrontPosition;
const browserReturn = navigationType === 'back_forward' && position?.url === location.pathname + location.search + location.hash
  ? position : browserProductReturn(location.pathname + location.search + location.hash, navigationType);
let browserReturnPending = Boolean(browserReturn);
const pageUrl = () => location.pathname + location.search + location.hash;
const referringUrl = document.referrer && new URL(document.referrer);
const referrerPath = referringUrl?.origin === location.origin ? referringUrl.pathname + referringUrl.search : '';
const entryId = seoProductForPath(pathname)?.id || pathname;
const returnParents = browserReturn?.parents;
const incoming = returnParents?.length
  ? {...returnParents.at(-1), productId:entryId, parents:returnParents.slice(0,-1)}
  : claimOrigin(entryId, history.state?.storefrontSource, referrerPath);
if (incoming) history.replaceState({...history.state, storefrontSource:incoming}, '');
if (browserReturn?.path === '/catalog' && Number.isFinite(browserReturn.priceLimit))
  priceLimit = browserReturn.priceLimit;
if (browserReturn?.path === '/') {
  const home = browserReturn.home;
  if (home && (home.pet === 'cat' || home.pet === 'dog')) {
    homePet = home.pet;
    homeGroup = home.group || '';
    homeOffers = home.offers === true;
    homeBrand = home.brand || '';
    homePrice = home.price || '';
    homeFeature = home.feature || '';
    homeVisible = Math.max(homePageSize(), Math.min(catalogProducts.length, Number(home.visible) || homePageSize()));
  }
}
let selectedVariantId=null;
let availabilityRequestState = null;
let giftBoxState=null;
function redirectLegacyGifts() {
  const match = /^#\/(?:gifts|gift-boxes(-dog)?)(\?.*)?$/u.exec(location.hash);
  if (match) location.replace(localizedHref(match[1] ? '/regalos/perros' : '/regalos/gatos') + (match[2] || location.search));
}
redirectLegacyGifts();
window.addEventListener('hashchange', redirectLegacyGifts);

const giftTransferKey = 'cmd.gift.language';
document.addEventListener('click', event => {
  const language = event.target.closest('[data-locale]')?.dataset.locale;
  if (language && language !== locale() && app.querySelector('#detail-qty')) transferQuantity(language);
  const id = document.querySelector('main [data-giftbox-id]')?.dataset.giftboxId;
  if (!id || !giftBoxState || !language || language === locale()) return;
  try {
    sessionStorage.setItem(giftTransferKey, JSON.stringify({id, language, state: giftBoxState, time: Date.now()}));
  } catch { /* Storage is optional */ }
}, true);

function initialGiftSelection(product) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(giftTransferKey));
    sessionStorage.removeItem(giftTransferKey);
    if (saved?.id === product.id && saved.language === locale() && Date.now() - saved.time < 60000) {
      return normalizeGiftBoxState(product.giftBoxType, {...saved.state, editField: '', photoIndex: 0});
    }
  } catch { /* Fall back to the preset */ }
  return normalizeGiftBoxState(product.giftBoxType);
}
const giftHelpers={money,imageBlock,icon,escape,crumbs,card};
let toastTimer;
let lastCartAddition = null;
// Account initialization can finish after the catalog. Only the header
// depends on it here. A full render would reset the selected pack and quantity.
function refreshAccountView() {
  const description = app.querySelector('#quick-basket-description');
  if (description) description.innerHTML = quickBasketIntro().description;
  const path = route().path;
  if (path.startsWith('/product/') || path === '/journal' || path.startsWith('/journal/') ||
      (!hasRouteHash() && (path === '/' || path === '/catalog' || path.startsWith('/picks/') ||
        path === '/commercial-storefront' || path === '/ofertas'))) {
    updateHeader();
    account.afterRender();
    return;
  }
  render();
}
const account = createAccountUI({ escape, icon, money, products, imageBlock, render: refreshAccountView, notify, publicStore: true,
  getCart: () => cart.map(item => ({ ...item, productId: item.productId || item.id, price: cartUnitPrice(item), name: cartSku(item, products)?.name })),
  startRecurringBasket: (items, cadenceWeeks, nextDate) => {
    const selected=[];
    for(const item of items){
      const product=products.find(entry=>entry.id===item.productId);
      const sku=product && resolveVariant(product,item.variantId);
      if(!sku || !canBuy(sku)) continue;
      const next={id:product.id,productId:product.id,variantId:hasVariants(product)?sku.id:null,
        variantLabel:sku.label||'',size:sku.label||item.size||'',qty:Math.min(99,item.qty)};
      const existing=cart.find(entry=>sameCartSku(entry,next));
      if(existing) existing.qty=Math.max(existing.qty,next.qty);
      else cart.push(next);
      selected.push(recurringKey(next));
    }
    if(!selected.length) return false;
    recurringDraft={enabled:true,cadenceWeeks,nextDate,items:[...new Set(selected)]};
    persist();saveRecurringDraft();
    return true;
  },
  repeatOrder: items => items.forEach(item => add(item.productId, item.size, item.qty, item.giftConfig, item.variantId))
});
const checkoutPromo = () => account.promo();
const useful = createUsefulUI({ escape, icon, store: account.store, render, notify, syncChanges: account.syncChanges });
const checkout = createCheckoutUI({
  escape, icon, money, imageBlock, render,
  getRecurringChoice: () => account.isSignedIn() ? recurringChoiceFromCart(recurringDraft, checkoutCart()) : null,
  recurringAccountEmail: () => account.customerEmail(),
  isSignedIn: () => account.isSignedIn(),
  getCartActivityId: () => cartActivity.id(), getVisitId: () => analytics.visitId?.(),
  onPaymentStart: () => {
    cartActivity.sync('payment');
    announceCommerce('add_payment_info', cartCommerceItems(checkoutCart()));
  },
  getCheckoutProfile: () => account.checkoutProfile(),
  saveCheckoutProfile: values => account.saveCheckoutProfile(values),
  onPaid: (paidItems, promoApplied, payment) => {
    if (payment.sessionId?.startsWith('cs_live_') && payment.number) {
      announceCommerce('purchase', paidItems.map(item => {
        const product = products.find(candidate => candidate.id === item.productId);
        const variant = product?.variants?.find(candidate => candidate.id === item.variantId);
        const analytics = analyticsItem(product, variant, item.qty);
        return analytics && { ...analytics,
          ...(Number.isInteger(item.unitPriceCents) ? { price: item.unitPriceCents / 100 } : {}) };
      }), { transaction_id: payment.number,
        value: Math.max(0, (payment.subtotalCents - payment.discountCents) / 100),
        shipping: payment.deliveryCents / 100 });
    }
    if (promoApplied) account.couponPaid();
    void account.refreshPromo().then(render).catch(() => {});
    void account.refreshOrders();
    void account.refreshRecurring();
    for (const item of paidItems) {
      const line = cart.find(entry => (entry.productId || entry.id) === item.productId &&
        (entry.variantId || entry.productId || entry.id) === (item.variantId || item.productId) &&
        (item.configuration
          ? sameCartConfiguration(item.productId, entry.configuration, item.configuration)
          : !entry.configuration || String(item.variantLabel || item.label || '').endsWith(entry.size)));
      if (line) line.qty -= Math.max(0, Number(item.qty) || 0);
    }
    cart = cart.filter(item => item.qty > 0);
    recurringDraft = null;
    try { sessionStorage.removeItem('catmandog-recurring-draft'); } catch {}
    checkoutGroup = 'all';
    try { sessionStorage.removeItem('catmandog-checkout-group'); } catch {}
    persist();
    return cart.length > 0;
  },
  getItems: () => checkoutCart().map(item => {
    const parent = products.find(product => product.id === (item.productId || item.id));
    const sku = cartSku(item, products);
    const copy = parent?.localized?.[locale()];
    const image = sku?.image || parent?.image;
    return { productId: parent?.id, variantId: item.variantId || sku?.id, name: copy?.name || sku?.name || parent?.name || '',
      variant: churuGiftCartLabel(parent, item.configuration, locale()) ||
        (item.configuration && copy?.cartLabel) || item.variantLabel || item.size,
      image: copy?.name && image && typeof image === 'object' ? { ...image, alt: copy.name } : image,
      deliverySku: {id:sku?.id,label:sku?.label,packageWeightKg:sku?.packageWeightKg,declaredWeight:sku?.declaredWeight,
        orderConfirmationRequired:sku?.orderConfirmationRequired},
      qty: item.qty, price: cartUnitPrice(item), offerPercent: sku?.offerPercent, fulfillment: fulfillmentState(sku), saleStatus: sku?.saleStatus,
      serverSourcingAvailability: sku?.serverSourcingAvailability, pickupAvailable: sku?.pickupAvailable,
      serverAvailabilityStatus: sku?.serverAvailabilityStatus, configuration:item.configuration || null };
  }),
  isReady: () => checkoutCart().length > 0 && checkoutCart().every(item => {
    const sku = cartSku(item, products);
    return cartUnitPrice(item) !== null && sku?.serverPriceConfirmed !== false && canBuy(sku);
  }),
  getCheckoutContext: () => ({ group: checkoutGroup === 'stock' && checkoutCart().length < cart.length ? 'stock' : 'all',
    hasSupplier: checkoutCart().some(item => fulfillmentState(cartSku(item, products)) === 'supplier'),
    hasRemaining: checkoutGroup === 'stock' && basketGroups(cart, products).supplier.length > 0,
    pricesConfirmed: checkoutCart().every(item => cartSku(item, products)?.serverPriceConfirmed === true) }),
  getPromo: checkoutPromo,
  refreshPromo: () => account.refreshPromo(),
  applyPromo: applyTrackedPromo,
  findOrder: number => {
    const pet = account.store.activePet();
    const order = account.store.get().orders.find(item => item.number === number && item.petId === pet?.id);
    if (!order) return null;
    return { ...order, items: order.items.map(item => {
      return { ...item, variantId: orderVariantId(products, item) };
    }) };
  },
  productLabel: item => {
    const parent = products.find(product => product.id === item.productId);
    const variant = item.variantId && parent ? resolveVariant(parent, item.variantId) : parent;
    return `${variant?.name || parent?.name || item.name || 'Товар'}${item.size ? ' · ' + item.size : ''}`;
  }
});
function persist(){refreshQuickBasketSummary();try{localStorage.setItem('catmandog-cart',JSON.stringify(cart));localStorage.setItem('catmandog-favorites',JSON.stringify(favorites));}catch{}updateHeader();cartActivity.sync(activityStage());}
function activityStage(){const path=route().path;return path==='/checkout/preview'?'review':path==='/checkout'?'checkout':path==='/cart'?'cart_opened':'cart';}
function hideToast(){document.querySelector('#toast').classList.remove('visible');lastCartAddition=null;}
function notify(text,{cartAction=false}={}){
  const el=document.querySelector('#toast');
  el.classList.toggle('toast-cart',cartAction);
  if(cartAction){
    el.innerHTML=`<span class="toast-check">${icon('check')}</span><span class="toast-message">${escape(text)}</span><button class="toast-undo" type="button">Отменить</button><a class="toast-link" href="${localizedHref('#/cart')}">В корзину</a><button class="toast-close" type="button" aria-label="Закрыть уведомление">${icon('close')}</button>`;
  }else el.textContent=text;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(hideToast,cartAction?5500:2800);
}
function updateHeader(){
  const favoriteLink=document.querySelector('#favorites-link');
  const favoriteCount=new Set(favorites).size;
  favoriteLink.classList.toggle('has-favorites',favoriteCount>0);
  favoriteLink.innerHTML=icon('heart')+(favoriteCount?`<span class="cart-count" aria-hidden="true">${favoriteCount}</span>`:'');
  favoriteLink.setAttribute('aria-label',`${translate('Избранное')} (${favoriteCount})`);
  const count=cart.reduce((n,x)=>n+x.qty,0);document.querySelector('#cart-link').innerHTML=icon('bag')+(count?`<span class="cart-count">${count}</span>`:'');document.querySelector('#cart-link').setAttribute('aria-label',locale()==='en' ? `Basket: ${count} ${count===1?"item":"items"}` : locale()==='es'?`Cesta: ${count} ${count===1?'producto':'productos'}`:`Корзина: ${itemCount(count)}`);}
let storefrontRows = [];
document.addEventListener('click', event => {
  const menu = document.querySelector('.nav-picks[open]');
  if (menu && !event.target.closest('.nav-picks summary')) menu.open = false;
});
document.addEventListener('keydown', event => {
  const menu = document.querySelector('.nav-picks[open]');
  if (event.key === 'Escape' && menu) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
// Only #/… is an application route. Ordinary fragments belong to the document.
function hasRouteHash(hash = location.hash) {
  return hash.startsWith('#/');
}

function route(){
  if (!hasRouteHash() && (catFoodPage(pathname, locale()) || commercialFoodPage(pathname, locale()) || accessoryPage(pathname, locale())))
    return { path: '/commercial-storefront', params: new URLSearchParams(location.search) };
  const journal=journalRoute(location.pathname);const category=seoCategoryForPath(pathname);const product=seoProductForPath(pathname);const pick=seoPickForPath(pathname);const cleanPath=product?`/product/${product.id}`:pick?`/picks/${pick.pet}`:(category||pathname==='/catalogo')?'/catalog':pathname==='/pet'?'/pet':pathname==='/regalos'?'/gifts':pathname==='/regalos/gatos'?'/gift-boxes':pathname==='/regalos/perros'?'/gift-boxes-dog':pathname==='/ofertas'?'/ofertas':pathname==='/recogida'?'/pickup':journal?(journal.id?`/journal/${journal.id}`:'/journal'):'/';const raw=hasRouteHash()?location.hash.slice(1):`${cleanPath}${location.search}`;const [path,query]=raw.split('?');const params=new URLSearchParams(query);if(category&&!hasRouteHash()){params.set('pet',category.pet);params.set('group',category.group);}return {path,params:normalizeCatalogParams(params)};}
document.addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const returnLink = event.target.closest('[data-product-return]');
  if (returnLink && incoming) {
    const sources = [...(incoming.parents || []),incoming];
    const index = returnLink.dataset.productReturn === '' ? sources.length-1 : Number(returnLink.dataset.productReturn);
    const source = sources[index];
    if (source && returnLink.getAttribute('href') === source.url)
      requestProductReturn({...source,parents:sources.slice(0,index)});
    return;
  }
  const target = event.target.closest('a[href], button[data-configure]');
  if (!target || target.target === '_blank') return;
  const href = target.getAttribute('href') || '';
  const destination = new URL(href,location.href);
  if (destination.origin !== location.origin) return;
  const destPath = storefrontRoute(destination.pathname).pathname;
  const sourcePath = route().path;
  const id = target.dataset.configure || seoProductForPath(destPath)?.id ||
    (href.startsWith('#/product/') ? href.slice('#/product/'.length).split('?')[0] : null);
  const collection = ['/regalos','/regalos/perros','/regalos/gatos','/ofertas','/recogida','/catalogo','/selecciones/gatos','/selecciones/perros'].includes(destPath)
    && destination.pathname !== location.pathname && !destination.hash;
  if ((!id && !collection) || sourcePath === '/product/'+id) return;
  if (!['/', '/catalog', '/commercial-storefront', '/ofertas', '/pickup', '/favorites', '/picks/cat', '/picks/dog', '/gifts', '/gift-boxes-dog', '/gift-boxes'].includes(sourcePath) &&
      !sourcePath.startsWith('/product/') && !sourcePath.startsWith('/journal')) return;
  const key = href || target.dataset.configure;
  const matches = [...app.querySelectorAll('a[href],button[data-configure]')]
    .filter(node => (node.getAttribute('href') || node.dataset.configure) === key);
  const index = matches.indexOf(target);
  const anchor = index < 0 ? null : {key,index,top:target.getBoundingClientRect().top};
  const parents = incoming && !hasRouteHash() ? [...(incoming.parents || []),incoming].map(({parents,...item})=>item) : [];
  const repeated = parents.findIndex(item => item.productId === (id || destPath));
  const label = app.querySelector('h1')?.textContent.trim() || document.title.split('|')[0].trim();
  const source = {url:pageUrl(), path:sourcePath, label, anchor, priceLimit, scrollY:window.scrollY,
    parents: repeated < 0 ? parents : parents.slice(0,repeated),
    home: sourcePath === '/' ? { pet:homePet, group:homeGroup, brand:homeBrand,
      offers:homeOffers, price:homePrice, feature:homeFeature, visible:homeVisible } : null };
  rememberProductOrigin(id || destPath, source);
  history.replaceState({...history.state, storefrontPosition:source}, '');
}, true);
const journalHref = id => journalPath(locale(), id);
let lastCommerceView = '';
window.addEventListener('catmandog:analytics-consent',({detail})=>{
  if(detail?.accepted) { lastCommerceView=''; announceView(); }
});
function announceShelf(start=0) {
  const order=homeShelfOrder();
  const items=homeCatalogProducts().slice(start,Math.min(homeVisible,start+200)).map(product=>
    analyticsItem(product, homeShelfVariant(product, order)));
  announceCommerce('view_item_list',items,{item_list_id:'home'});
}
const cartCommerceItems = lines => lines.map(item => {
  const product = products.find(candidate => candidate.id === (item.productId || item.id));
  return analyticsItem(product, cartSku(item, products), item.qty);
});
function announceView() {
  const { path, params } = route();
  const key = `${location.pathname}${location.search}${location.hash}`;
  if (key === lastCommerceView) return;
  cartActivity.sync(activityStage(), true);
  lastCommerceView = key;
  if(path==='/' && document.querySelector('#home-catalog')) announceShelf();
  else if (path === '/catalog') {
    const results = filteredProducts(params);
    if(params.get('q')) analytics.track?.('search',{qty:results.length});
    const list = results.slice(0, 20).map(product => analyticsItem(product));
    announceCommerce('view_item_list', list, { item_list_id: params.get('group') || params.get('pet') || 'all' });
  } else if (path.startsWith('/product/')) {
    const id = path.split('/')[2];
    const product = products.find(item => item.id === id || item.variants?.some(variant => variant.id === id));
    if (product) announceCommerce('view_item', [analyticsItem(product, resolveVariant(product, selectedVariantId || (product.id !== id ? id : null)))]);
  } else if (path === '/cart') {
    announceCommerce('view_cart', cartCommerceItems(cart));
  } else if (path === '/checkout/preview') {
    announceCommerce('add_shipping_info', cartCommerceItems(checkoutCart()));
  }
}
function imageStyle(index){if(typeof index==='string')return `background-image:url('${index}');background-size:cover;background-position:center`; const tile=index%8;return `--px:${(tile%4)*100/3}%;--py:${Math.floor(tile/4)*100}%;--product-sheet:url('https://img.catmandog.es/assets/products-cats-${Math.floor(index/8)+1}.png')`;}
function categoryImageStyle(name){
  if (name === 'Лакомства' && browsingPet === 'dog') {
    return "--category-sheet:url('/media/dog/royal-canin-training-treats-110g-studio-v1.webp');--category-size:contain;--category-radius:12px;--px:center;--py:center";
  }
  if(name==='Лакомства')return "--category-sheet:url('https://img.catmandog.es/assets/category-treats-v2.webp');--category-size:cover;--category-radius:0;--px:center;--py:center";const tile=({Корм:0,Наполнитель:1,'Игрушки и аксессуары':2,'Миски и поилки':4,Переноски:5,'Окна и балконы':6,Уход:7})[name]??0;return `--px:${(tile%4)*100/3}%;--py:${Math.floor(tile/4)*100}%`;}
function imageBlock(index,extra='',decorative=false){
  if(index?.placeholder) return `<div class="product-image product-image-placeholder ${extra}" aria-hidden="true"><span>CatManDog</span></div>`;
  if(index && typeof index==='object'){
    const supplier=index.presentation==='supplier';
    const studio=!supplier&&(index.presentation==='editorial'||
      /(?:\/assets\/(?:launch-studio-[^/]+|cats-atelier|merchant\/ai-origin-v1|[^/]+\/editorial)\/|\/media\/(?:launch-studio|churu-formats|confirmed-demand)-[^/]+\/|\/media\/yagu\/[^/]+-studio-v\d+\.webp)/u.test(index.src));
    const alt=productImageAlt(index,locale());
    const zoom = extra.split(' ').includes('detail-image') ? ` data-open-photo role="button" tabindex="0" aria-label="${photoLabel(locale())}"` : '';
    return `<div${zoom} class="product-image real-product-image ${supplier?'supplier-product-image ':studio?'editorial-product-image ':''}${extra}"><img src="${escape(index.src)}" alt="${decorative ? '' : escape(alt)}" loading="lazy" decoding="async"></div>`;
  }
  return `<div class="product-image ${extra}" style="${imageStyle(index)}"></div>`;
}
function crumbs(title){
  const path = route().path;
  if (!path.startsWith('/product/'))
    return `<div class="breadcrumbs"><a href="/">Главная</a><span>/</span><span>${escape(title)}</span></div>`;
  const id = path.split('/')[2];
  const product = products.find(item => item.id === id || item.variants?.some(variant => variant.id === id));
  const origin = incoming?.productId === product?.id ? incoming : null;
  const giftBox = Boolean(product?.giftBoxType);
  const destination = origin?.url || (giftBox ? localizedHref('/regalos#'+giftSection(product.pet)) : `/#/catalog?pet=${product?.pet === 'dog' ? 'dog' : 'cat'}`);
  const previousProduct = origin?.path?.startsWith('/product/')
    ? products.find(item => item.id === origin.path.split('/')[2]) : null;
  const source = ['/gifts','/gift-boxes','/gift-boxes-dog'].includes(origin?.path) || (giftBox && !origin) ? 'Подарочные наборы' :
    origin?.path === '/picks/cat' ? 'Подборка для кошек' :
    origin?.path === '/picks/dog' ? 'Подборка для собак' :
      origin?.path === '/favorites' ? 'Избранное' : origin?.path === '/' ? 'Главная' :
        previousProduct?.name || 'Каталог';
  const back = origin && (origin.path === '/commercial-storefront' || origin.path.startsWith('/journal'))
    ? ({en: "Back", es:'Volver',ru:'Назад',uk:'Назад'}[locale()]) : origin?.path === '/ofertas' ? {en: "Back to offers", es:'Volver a las ofertas',uk:'Назад до акцій',ru:'Назад к акциям'}[locale()] :
    origin?.path === '/pickup' ? {en: "Back to collection", es:'Volver a recogida',uk:'Назад до самовивозу',ru:'Назад к самовывозу'}[locale()] :
    source === 'Подарочные наборы'
    ? ({ en: "Back to gift sets", es: 'Volver a los sets', uk: 'Назад до наборів', ru: 'Назад к наборам' }[locale()] || 'Назад к наборам')
    : locale() === 'en' ? `Back ${source === 'Главная' ? "to home" : source === 'Каталог' ? "to the catalogue" : source === 'Избранное' ? "to favourites" : previousProduct ? "to the product" : "to the collection"}` : locale() === 'es' ? `Volver ${source === 'Главная' ? 'al inicio' : source === 'Каталог' ? 'al catálogo' : source === 'Избранное' ? 'a favoritos' : previousProduct ? 'al producto' : 'a la selección'}` :
      locale() === 'uk' ? `Назад ${source === 'Главная' ? 'на головну' : source === 'Каталог' ? 'до каталогу' : source === 'Избранное' ? 'до обраного' : previousProduct ? 'до товару' : 'до добірки'}` :
        `Назад ${source === 'Главная' ? 'на главную' : source === 'Каталог' ? 'в каталог' : source === 'Избранное' ? 'в избранное' : previousProduct ? 'к товару' : 'к подборке'}`;
  const entry = seoProductForId(product?.id);
  const trail = entry ? productTrail(entry, product, locale(), (!hasRouteHash() && initialTitle && initialHeading) || product.localized?.[locale()]?.name || translate(title)) : null;
  const visibleTrail = origin && trail && !giftBox ? sourceTrail(origin,trail[0],trail.at(-1)) : trail;
  const breadcrumbs = visibleTrail ? productBreadcrumbs(visibleTrail, escape)
    : `<div class="breadcrumbs"><a href="/">Главная</a><span>/</span><span>${escape(title)}</span></div>`;
  const navigationLabel = { ru: 'Путь по каталогу', en: "Breadcrumbs", es: 'Ruta del catálogo', uk: 'Шлях каталогом' }[locale()] || 'Путь по каталогу';
  return `<nav class="product-navigation" aria-label="${navigationLabel}">${breadcrumbs}<a class="product-back-link" href="${escape(destination)}" data-product-return>${icon('arrow')}<span>${escape(back)}</span></a></nav>`;
}
function card(p,pickupSku=null,featuredSku=null,addIcon='bag',variantSelect='',statusOverride=null,commercial=false){
  // Array.map passes its index as the second argument; only a real SKU enables pickup mode.
  const heading = catalogHeading(p.id,locale(),p.name);
  const pickup=Boolean(pickupSku && typeof pickupSku === 'object' && pickupSku.id);
  if (!pickup) pickupSku = null;
  if (!featuredSku?.id) featuredSku = null;
  const stocked = !pickupSku && !featuredSku && p.variants?.length>1 && stockedListingVariant(p);
  const promoted = !pickupSku && !featuredSku && (stocked ? hasOffer(stocked) && stocked : snapshots(p).find(hasOffer));
  const exactSku=pickupSku||featuredSku||promoted;
  const family=(!exactSku||Boolean(promoted))&&hasVariants(p)&&p.variants.length>1;
  const exactPrice=exactSku?storefrontPrice(exactSku):null;
  const pricing=exactSku?{amount:exactPrice,min:exactPrice,max:exactPrice}:catalogPrice(p);
  const sku=exactSku||stocked||resolveVariant(p);
  const image=exactSku||stocked||p.brand==='Royal Canin' ? sku.image||p.image : p.image;
  const display = listingAvailability(p, exactSku || stocked ? [sku] : snapshots(p), locale());
  const availabilityTag = pickup ? '' : deliveryBadge(display, locale(), escape);
  const configure=family||p.gift||Boolean(p.configurationType)||!canBuy(sku);
  const actionLabel=pickup ? (configure ? {en: "Choose an option", es:'Elegir formato',ru:'Выбрать вариант',uk:'Вибрати варіант'}[locale()] : {en: "Add to basket", es:'Añadir a la cesta',ru:'Добавить в корзину',uk:'Додати до кошика'}[locale()]) : family ? 'Выбрать вариант' : p.gift ? 'Выбрать набор' : !canBuy(sku) ? 'К товару' : 'В корзину';
  const buttonLabel=actionLabel==='В корзину'?'Добавить в корзину':actionLabel;
  const caption=pricing.amount===null?'':family&&pricing.min!==pricing.max
    ? ({ Фасовка:'Цена зависит от фасовки', Упаковка:'Цена зависит от упаковки', Размер:'Цена зависит от размера', Цвет:'Цена зависит от цвета' }[p.optionLabel] || 'Цена зависит от варианта')
    : 'Цена с IVA';
  const displayPrice=pricing.amount===null?'Цена уточняется':pricing.min!==pricing.max?`${money(pricing.min)} - ${money(pricing.max)}`:`${p.gift==='personal'?'от ':''}${money(pricing.amount)}`;
  const linkFamily=commercial&&snapshots(p).length===1;
  const href=(stocked || (exactSku && (!linkFamily||hasOffer(sku))))?`${productHref(p.id)}?variant=${encodeURIComponent(sku.id)}${pickup?'&pickup=1':''}`:productHref(p.id);
  const cardLabel = (label, option = exactSku ? sku.label : '') =>
    escape(productCardLabel(label, heading, option, locale()));
  const action=(exactSku||stocked)&&configure
    ? `<a class="product-card-action" href="${escape(href)}" aria-label="${cardLabel(buttonLabel,sku.label)}">${actionLabel}${icon('arrow')}</a>`
    : `<button class="product-card-action" ${pickup?`data-pickup-add="${escape(sku.id)}" data-product-id="${escape(p.id)}"`:featuredSku?`data-add-variant="${escape(sku.id)}" data-product-id="${escape(p.id)}"`: `${configure?'data-configure':'data-add'}="${escape(p.id)}"`} aria-label="${cardLabel(buttonLabel)}">${buttonLabel}${icon(configure?'arrow':addIcon)}</button>`;
  return `<article class="product-card ${p.isReal||pickup?'real-product-card':''}"><a class="product-card-open" href="${escape(href)}" data-product-id="${escape(p.id)}" aria-label="${cardLabel('Открыть товар')}"></a><div class="product-media">${imageBlock(image)}${hasOffer(sku)?offerBadge(sku):''}${availabilityTag}<button class="icon-button favorite ${favorites.includes(p.id)?'selected':''}" data-favorite="${escape(p.id)}" aria-label="${cardLabel(favorites.includes(p.id)?'Убрать из избранного':'В избранное','')}" aria-pressed="${favorites.includes(p.id)}">${icon('heart')}</button></div><div class="product-info"><small>${escape(p.brand||'CatManDog')}${exactSku&&sku.label?` · ${escape(sku.label)}`:p.weight?` · ${escape(p.weight)}`:''}${family?` · ${variantCount(p.variants.length)}`:''}</small><div class="product-title"><h3>${escape(heading)} <span class="product-open-cue">${icon('arrow')}</span></h3></div><span class="retail-label" ${caption?'':'aria-hidden="true"'}>${caption}</span>${variantSelect}<div class="product-price"><div class="product-price-values"><span>${displayPrice}</span>${oldPrice(sku,money)}${!exactSku&&!pricing.demo&&!family&&p.old?`<span class="old-price">${money(p.old)}</span>`:''}</div>${action}</div></div></article>`;
}
// Hand-curated pickup shelf. Keep exact SKU IDs here; filters retain this order.
// New stock that has not been placed by the owner follows the curated cards.
const pickupMerchandisingOrder = new Map([
  'royalcanin-93e8aeca-85g',
  'acana-first-feast-1800g',
  'tc-4e50c58957-reference-pack',
  'cmd-source-sku-056ca5c0a341fff1',
  'yagu-7570678-studio',

  'yagu-7514697-studio',
  'leonardo-light-1800g',
  'dog-orijen-original-6-',
  'acana-puppy-small-breed-6kg',

  'heybopet-hb-pwfs-s30s-white',
  'orijen-kitten-340g',
  'yagu-7517019-catalog-pack',
  'acana-classics-wild-coast-9-7kg',
  'yagu-7516254-studio',

  'acana-indoor-1800g',
  'cat-litter-sanicat-clumping-unscented-8l-pack',
  'dog-orijen-puppy-6-',
  'cmd-source-sku-a381b318c9f10c8d',

  'leonardo-wet-pure-chicken-85g',
  'orijen-original-1800g',
  'tc-0707caf730-reference-pack',
  'yagu-7570675-studio',
  'acana-light-fit-6kg',

  'yagu-7514626-catalog-pack',
  'acana-pacifica-1800g',
  'royal-canin-chihuahua-adult-3kg',
  'acana-adult-dog-11-4kg',

  'cat-litter-uniko-tofu-6l-pack',
  'rc-kitten-regular-4000g',
  'heybopet-pwf-filters-3-box',
  'yagu-7515987-studio',
  'dog-orijen-six-fish-6-',

  'orijen-six-fish-340g',
  'yagu-7515817-catalog-pack',
  'acana-grass-fed-lamb-11-4kg',
  'cmd-source-sku-e8da119abc72f104',

  'acana-bountiful-1800g',
  'tc-dc3d6d94c2-reference-pack',
  'yagu-7514696-studio',
  'yagu-7516214-studio',
  'orijen-regional-red-6kg',

  'leonardo-fresh-salmon-1500g',
  'yagu-7515988-catalog-pack',
  'cmd-source-sku-b055f90a65e86239',
  'yagu-7510074-studio',

  'orijen-original-340g',
  'cat-litter-yommy-tofu-verde-6l-pack',
  'acana-homestead-1800g',
  'cmd-source-sku-86be6181dcb9b00a',
  'dog-orijen-small-breed-4-5-',

  'yagu-1127352',
  'rc-wet-85g',
  'cmd-source-sku-f5abb44131a44a05',
  'dog-orijen-original-11-4kg',

  'tc-768abf17c2-reference-pack',
  'cat-litter-uniko-tofu-18l-pack',
  'orijen-six-fish-1800g',
  'cmd-source-sku-c1f3fa4057017ebb',
  'acana-classics-red-meat-9-7kg',

  'yagu-7514629-catalog-pack',
  'acana-bountiful-4500g',
  'yagu-7516245-studio',
  'acana-senior-6kg',

  'yagu-1127842',
  'yagu-M0295-studio',
  'orijen-original-5400g',
  'acana-puppy-11-4kg',
  'acana-wild-prairie-6kg',

  'orijen-kitten-1800g',
  'cat-litter-yommy-tofu-lavanda-6l-pack',
  'yagu-1128082',
  'cmd-source-sku-d31c7ed51af2e7fc',

  'yagu-1128036',
  'yagu-1127893',
  'acana-dog-red-meat-11-4kg',
  'cmd-source-sku-eca654eedc2e3e73',
  'yagu-7510082-studio'
].map((id, index) => [id, index]));

const dogPickupHighlights = new Map([
  'cmd-source-sku-056ca5c0a341fff1',
  'yagu-7570678-studio',
  'yagu-7515987-studio',
  'yagu-1128082',
  'dog-orijen-original-6-',
  'yagu-7516214-studio',
  'yagu-7516254-studio',
  'yagu-7510074-studio'
].map((id, index) => [id, index]));

function pickupPage(){
  const copy={
    en: {title:"Available for collection",intro:"These items are in stock in Valencia. Pay without entering a delivery address. We’ll contact you to arrange collection.",all:"All",cat:"For cats",dog:"For dogs",categories:"Categories",allProducts:"All products",empty:"There are no products confirmed for collection yet",unavailable:"We can't check availability now.",contact:"Consult collection",view:"View product",price:"Prices with VAT",unknown:"Price to be confirmed"},
    es:{title:'Disponible para recogida',intro:'Productos que tenemos físicamente en València. Añádelos a la cesta y paga sin indicar dirección. Te contactaremos para acordar la recogida',all:'Todos',cat:'Para gatos',dog:'Para perros',categories:'Categorías',allProducts:'Todos los productos',empty:'Todavía no hay productos confirmados para recogida',unavailable:'No podemos comprobar la disponibilidad ahora',contact:'Consultar la recogida',view:'Ver producto',price:'Precio con IVA',unknown:'Precio por confirmar'},
    ru:{title:'Доступно к самовывозу',intro:'Товары, которые физически находятся у нас в Валенсии. Добавьте их в корзину и оплатите без адреса. После оплаты согласуем время получения',all:'Все',cat:'Для кошек',dog:'Для собак',categories:'Категории',allProducts:'Все товары',empty:'Пока нет подтверждённых товаров для самовывоза',unavailable:'Сейчас не удаётся проверить наличие',contact:'Согласовать самовывоз',view:'Смотреть товар',price:'Цена с IVA',unknown:'Цена уточняется'},
    uk:{title:'Доступно для самовивозу',intro:'Товари, які фізично знаходяться у нас у Валенсії. Додайте їх у кошик і оплатіть без адреси. Після оплати узгодимо час отримання',all:'Усі',cat:'Для котів',dog:'Для собак',categories:'Категорії',allProducts:'Усі товари',empty:'Поки немає підтверджених товарів для самовивозу',unavailable:'Зараз не вдається перевірити наявність',contact:'Узгодити самовивіз',view:'Переглянути товар',price:'Ціна з IVA',unknown:'Ціна уточнюється'}
  }[locale()]||{};
  const params=route().params;
  const selectedPet=['cat','dog'].includes(params.get('pet'))?params.get('pet'):'';
  const offersOnly=params.get('offers')==='1';
  const available=catalogProducts.flatMap(product=>snapshots(product)
    .filter(sku=>(!offersOnly||hasOffer(sku)) && sku.pickupAvailable===true && sku.saleStatus!=='unavailable' && !sku.storefrontRetired && canBuy(sku) &&
      (!selectedPet || product.pet===selectedPet))
    .map(sku=>({product,sku})));
  available.sort((left,right)=>(pickupMerchandisingOrder.get(left.sku.id)??Infinity)
    -(pickupMerchandisingOrder.get(right.sku.id)??Infinity));
  if(selectedPet==='dog'&&!params.get('group')){
    available.sort((left,right)=>(dogPickupHighlights.get(left.sku.id)??Infinity)
      -(dogPickupHighlights.get(right.sku.id)??Infinity));
  }
  const groups=homeGroupsForPet(selectedPet||'cat',[...new Set(available.map(item=>item.product))]);
  if(!selectedPet){
    const known=new Set(groups.map(group=>group.id));
    homeGroupsForPet('dog',[...new Set(available.map(item=>item.product))]).forEach(group=>{if(!known.has(group.id)){groups.push(group);known.add(group.id);}});
  }
  const selectedGroup=groups.some(group=>group.id===params.get('group'))?params.get('group'):'';
  const list=selectedGroup?available.filter(({product})=>homeGroupForProduct(product)===selectedGroup):available;
  const pickupHref=(group,pet=selectedPet)=>{const query=new URLSearchParams();if(offersOnly)query.set('offers','1');if(pet)query.set('pet',pet);if(group)query.set('group',group);return `${offersOnly?'#/pickup':'/recogida'}${query.size?`?${query}`:''}`;};
  const categoryLinks=[{id:'',label:copy.allProducts},...groups.map(group=>({id:group.id,label:translate(group.label)}))].map(group=>`<a class="pickup-category ${selectedGroup===group.id?'active':''}" href="${escape(pickupHref(group.id))}" ${selectedGroup===group.id?'aria-current="page"':''}>${escape(group.label)}<span>${group.id?available.filter(({product})=>homeGroupForProduct(product)===group.id).length:available.length}</span></a>`).join('');
  const cards=list.map(({product,sku})=>card(product,sku)).join('');
  return `<div class="page pickup-page">${crumbs(copy.title)}<header class="pickup-header"><h1 class="page-title">${escape(copy.title)}</h1><p class="lead">${escape(copy.intro)}</p></header><div class="pet-tabs pickup-pet-tabs" role="group" aria-label="${escape(copy.title)}">${[['',copy.all],['cat',copy.cat],['dog',copy.dog]].map(([pet,label])=>`<a class="pill ${selectedPet===pet?'active':''}" href="${escape(pickupHref('',pet))}" ${selectedPet===pet?'aria-current="page"':''}>${escape(label)}</a>`).join('')}${offerToggle('pickup',offersOnly)}</div><div class="pickup-layout"><aside class="pickup-sidebar"><h2>${escape(copy.categories)}</h2><nav class="pickup-categories" aria-label="${escape(copy.categories)}">${categoryLinks}</nav></aside><div class="pickup-results"><p class="results-count" role="status">${catalogUnavailable?escape(copy.unavailable):itemCount(list.length)}</p>${list.length?`<div class="product-grid">${cards}</div>`:empty(catalogUnavailable?copy.unavailable:offersOnly?translate('Пока ничего не нашлось'):copy.empty,'',copy.contact,'/#/support')}</div></div>${pickupBar()}</div>`;
}
function goodTogether(product){
  const suggestions=recommendForProduct(product,catalogProducts,{cart});
  if(!suggestions.length)return '';
  return `<section class="section recommendations"><div class="section-head"><h2>Хорошо вместе</h2><a class="text-link" href="#/catalog?pet=${escape(product.pet==='dog'?'dog':'cat')}">Все товары</a></div><div class="product-grid">${suggestions.map(item=>`<div class="recommendation-item"><p class="recommendation-reason">${escape(item.reason)}</p>${card(item.product)}</div>`).join('')}</div></section>`;
}
function pickupTogether(product) {
  const copy = {en: "Also available for pick up", es:'También disponible para recoger',ru:'Ещё можно забрать',uk:'Також можна забрати'}[locale()];
  const suggestions = catalogProducts.filter(candidate => candidate.id !== product.id)
    .map(candidate => ({product:candidate,sku:snapshots(candidate).find(sku=>hasOffer(sku)&&sku.pickupAvailable&&canBuy(sku)) || snapshots(candidate).find(sku => sku.pickupAvailable && canBuy(sku))}))
    .filter(entry => entry.sku && (entry.product.pet === product.pet || entry.product.pet === 'both' || product.pet === 'both') &&
      (locale() !== 'es' || !/[А-Яа-яЁё]/u.test(translate(entry.product.name))))
    .sort((a,b) => Number(b.product.category === product.category) - Number(a.product.category === product.category))
    .slice(0,4);
  return suggestions.length ? `<section class="section recommendations"><div class="section-head"><h2>${copy}</h2><a class="text-link" href="/recogida">${{en: "See all", es:'Ver todos',ru:'Все товары',uk:'Усі товари'}[locale()]}</a></div><div class="product-grid">${suggestions.map(({product,sku}) => card(product,sku)).join('')}</div></section>` : '';
}
const articleCard = article => journalCard(article, locale());
const journal = () => renderJournalList(locale(), journalCategory);
function article(id) {
  const current = displayArticles.find(item => item.id === id);
  return current ? renderJournalArticle(current, locale()) : notFound();
}
function favoritePage(){
  const selected=products.filter(item=>favorites.includes(item.id));
  return `<div class="page">${crumbs('Избранное')}<h1 class="page-title">Избранное${selected.length?` <span class="muted">(${selected.length})</span>`:''}</h1>${selected.length?`<div class="product-grid">${selected.map(product=>card(product)).join('')}</div>`:empty('Пока здесь пусто','Сохраняйте понравившиеся товары сердечком, чтобы вернуться к ним позже','В каталог','#/catalog')}</div>`;
}
function service(){return `<section class="service" aria-label="Наш подход"><div class="service-item">${icon('leaf')}<div><h3>Выбрано с заботой</h3><p>Продуманные вещи для маленьких и больших ежедневных ритуалов</p></div></div><div class="service-item">${icon('truck')}<div><h3>Доставка по Валенсии и Испании</h3><p>${deliveryTiming("standard", locale())}</p></div></div><div class="service-item">${icon('heart')}<div><h3>Всегда рядом</h3><p>Помогаем разобраться, выбрать и сделать жизнь вместе лучше</p></div></div></section>`;}
function homeShelfOrder(){
  if(homeOffers||homeGroup||homeBrand||homePrice||homeFeature)return null;
  return homePet==='cat'?homeCatOrder:homeDogOrder;
}
function homePageSize(){
  return homeShelfOrder()?.size??8;
}
function homeCatalogProducts(){
  let list = catalogProducts.filter(p => matchesPet(p,homePet) && (!homeGroup || homeGroupForProduct(p) === homeGroup));
  if(homeBrand) {
    const filterBrand = catalogBrandFilterValue(homeBrand, homePet);
    list = list.filter(p => catalogBrandFilterValue(p.brand, homePet) === filterBrand);
  }
  if(homeOffers) list = offerProducts(list);
  if(homePrice) list = list.filter(p => matchesHomePrice(p,homePrice));
  if(homeFeature) list = list.filter(p => matchesHomeFeature(p,homeGroup,homeFeature));
  const order = homeShelfOrder();
  return keepUnavailableLast(order?prioritizeHomeShelf(homePet,list,order):list);
}
function homeFacet(label,key,value,options){
  return `<label class="home-facet"><span>${label}</span><select data-home-facet="${key}" aria-label="${label}"><option value="">${key==='brand'?'Все бренды':key==='price'?'Любая цена':'Все варианты'}</option>${options.map(option=>`<option value="${escape(option.value)}" ${option.value===value?'selected':''}>${escape(option.label)}</option>`).join('')}</select><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></label>`;
}
function homeCatalogUrl(){
  if(!homeOffers&&homeGroup&&!homeBrand&&!homePrice&&!homeFeature){
    const landing=seoCategoryPath(homePet,homeGroup);
    if(landing&&locale()==='es')return landing;
  }
  const params = new URLSearchParams({pet:homePet});
  if(homeGroup)params.set('group',homeGroup);
  if(homeBrand)params.set('brand',catalogBrandFilterValue(homeBrand,homePet));
  if(homeOffers)params.set('offers','1');
  if(homePrice)params.set('maxPrice',homePrice);
  if(homeFeature)params.set('feature',homeFeature);
  return '#/catalog?'+params.toString();
}
function homeShelfVariant(product, order) {
  if (homePrice && product.variants?.length > 1) return homePriceVariant(product, homePrice);
  return order && !snapshots(product).some(hasOffer) ? homeFeaturedVariant(product, order) : undefined;
}
function homeCardRenderer(order) {
  return product => card(product, null, homeShelfVariant(product, order));
}
function homeCatalog(){
  const list = homeCatalogProducts();
  const shown = list.slice(0,homeVisible);
  const order = homeShelfOrder();
  const groups = homeGroupsForPet(homePet,catalogProducts);
  const groupProducts = homeGroup ? catalogProducts.filter(p=>matchesPet(p,homePet)&&homeGroupForProduct(p)===homeGroup) : [];
  const brands = [...new Set(groupProducts.map(p=>catalogBrandFilterValue(p.brand,homePet)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
  const prices = homePriceOptions(groupProducts);
  const features = homeFeatureOptions(homeGroup,groupProducts);
  const hasFacets = brands.length>1 || prices.length>0 || features.length>0;
  const emptyAction = homePet==='dog'&&!catalogProducts.some(p=>matchesPet(p,'dog'))
    ? 'data-home-pet="cat"'
    : homeOffers ? 'data-offer-filter="home"'
    : groupProducts.length && (homeBrand || homePrice || homeFeature) ? 'data-home-clear' : `data-home-group="${escape(homeGroup)}"`;
  const emptyLabel = homeOffers ? {ru:'Показать и без скидки',uk:'Показати й без знижки',en: "Show full-price items too", es:'Ver también sin descuento'}[locale()] : emptyAction==='data-home-clear'?'Сбросить фильтры':homePet==='dog'?'Посмотреть товары для кошек':'Показать все товары';
  return `<div class="section-head selection-head"><h2 id="home-catalog-title">Каталог товаров</h2><div class="tabs" role="group" aria-label="Для кого товары">${[['cat','Для кошек'],['dog','Для собак']].map(([value,label])=>`<button class="tab ${homePet===value?'active':''}" data-home-pet="${value}" aria-pressed="${homePet===value}">${label}</button>`).join('')}</div><a href="${homeCatalogUrl()}" class="text-link">Смотреть всё</a></div>
  ${catalogUnavailable?'<p class="food-catalog-note">Каталог временно недоступен. Обновите страницу позже.</p>':''}
  ${groups.length?`<div class="home-catalog-filters" role="group" aria-label="Категории для ${homePet==='cat'?'кошек':'собак'}">${groups.map(group=>`<button class="home-category ${homeGroup===group.id?'active':''}" data-home-group="${escape(group.id)}" aria-pressed="${homeGroup===group.id}">${escape(group.label)}</button>`).join('')}</div>`:''}
  ${homeGroup&&hasFacets?`<div class="home-catalog-facets" role="group" aria-label="Фильтры категории">${brands.length>1?homeFacet('Бренд','brand',catalogBrandFilterValue(homeBrand,homePet),brands.map(brand=>({value:brand,label:brand}))):''}${prices.length?homeFacet('Цена','price',homePrice,prices.map(price=>({value:String(price),label:`До ${money(price)}`}))):''}${features.length?homeFacet('Особенности','feature',homeFeature,features.map(feature=>({value:feature.id,label:feature.label}))):''}${shown.length&&(homeBrand||homePrice||homeFeature)?'<button class="home-facet-reset" data-home-clear>Сбросить фильтры</button>':''}</div>`:''}
  <div class="offer-tools">${offerToggle("home",homeOffers)}<p class="home-catalog-count" role="status">Показано ${shown.length} из ${list.length}</p></div>
  <div class="product-grid" id="selection-grid">${shown.length?shown.map(homeCardRenderer(order)).join(''):`<div class="home-catalog-empty"><p>${homePet==='dog'&&!catalogProducts.some(p=>matchesPet(p,'dog'))?'Для собак ничего не нашлось':homeGroup?'В этой категории пока ничего не нашлось':'Пока здесь нет товаров'}</p><button class="text-link" ${emptyAction}>${emptyLabel}</button></div>`}</div>
  ${shown.length<list.length?'<div class="home-catalog-more"><button class="button button-secondary" data-home-more>Посмотреть ещё</button></div>':''}`;
}
function refreshHomeCatalog(attribute,value){
  const section = document.querySelector('#home-catalog');
  if(!section) return;
  const y = scrollY;
  section.innerHTML = homeCatalog();
  announceShelf();
  const control = [...section.querySelectorAll('button,select')].find(b=>b.hasAttribute(attribute)&&b.getAttribute(attribute)===value);
  control?.focus({preventScroll:true});
  window.scrollTo(0,y);
}
app.addEventListener('click', handleCatPickClick);
app.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button || !button.closest('#home-catalog'))return;
  if (button.hasAttribute('data-home-more')) {
    analytics.track?.('more');
    const previousVisible=homeVisible;
    homeVisible = appendHomeBatch(button.closest('#home-catalog'), homeCatalogProducts(),
      homeCardRenderer(homeShelfOrder()), (shown, total) => translate(`Показано ${shown} из ${total}`));
    announceShelf(previousVisible);
    return;
  }
  if(button.hasAttribute('data-home-pet')){
    analytics.track?.('filter',{detail:'pet'});
    homePet=button.dataset.homePet;
    rememberBrowsingPet(homePet);
    homeGroup='';homeBrand='';homePrice='';homeFeature='';homeVisible=homePageSize();
    refreshHomeCatalog('data-home-pet',homePet);
  }else if(button.hasAttribute('data-home-group')){
    analytics.track?.('filter',{detail:'group'});
    homeGroup=homeGroup===button.dataset.homeGroup?'':button.dataset.homeGroup;
    homeBrand='';homePrice='';homeFeature='';homeVisible=homePageSize();
    refreshHomeCatalog('data-home-group',button.dataset.homeGroup);
  }else if(button.hasAttribute('data-home-clear')){
    analytics.track?.('filter',{detail:'reset'});
    homeOffers=false;
    homeBrand='';homePrice='';homeFeature='';homeVisible=homePageSize();
    refreshHomeCatalog('data-home-group',homeGroup);
  }
});
app.addEventListener('change',event=>{
  if(!event.target.hasAttribute('data-home-facet'))return;
  const facet=event.target.dataset.homeFacet;analytics.track?.('filter',{detail:facet});
  if(facet==='brand')homeBrand=event.target.value;
  if(facet==='price')homePrice=event.target.value;
  if(facet==='feature')homeFeature=event.target.value;
  homeVisible=homePageSize();
  refreshHomeCatalog('data-home-facet',facet);
});
function homeUseful(){
  const symbols = {
    clinics: '<path d="M40 71c13-16 22-26 22-39a22 22 0 0 0-44 0c0 13 9 23 22 39Z"/><path d="M40 21v22M29 32h22"/>',
    travel: '<rect x="13" y="24" width="54" height="43" rx="7"/><path d="M30 24v-8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v8M13 43h54M28 39v8m24-8v8"/>',
    account: '<path d="M21 31 18 17l15 9c5-3 9-3 14 0l15-9-3 14c5 5 8 11 8 17 0 15-11 24-27 24S13 63 13 48c0-6 3-12 8-17Z"/><path d="M30 46h.01M50 46h.01M37 56h6m-3 0v4"/>'
  };
  const items = [
    { key:'clinics', href:'#/useful/clinics', title:'Ветклиники Валенсии', description:'Контакты, карта и маршрут' },
    { key:'travel', href:'#/useful/travel', title:'Чек-лист поездки', description:'Подготовка под маршрут и транспорт' },
    { key:'account', href:'#/account', title:'Кабинет питомца', description:'Профиль и сохранённые планы' }
  ];
  return `<section class="section use-home" aria-labelledby="use-home-title"><div class="section-head use-home-head"><div><h2 id="use-home-title">Полезное для жизни вместе</h2><p>Найти помощь рядом, собраться в дорогу и сохранить важное для питомца</p></div><a class="text-link" href="#/useful">Открыть инструменты ${icon('arrow')}</a></div><div class="use-home-items">${items.map(item=>`<a class="use-home-item" href="${item.href}"><span class="use-home-circle"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[item.key]}</svg></span><span class="use-home-copy"><strong>${item.title}</strong><span class="use-home-description">${item.description}</span></span><span class="use-home-open" aria-hidden="true">${icon('arrow')}</span></a>`).join('')}</div></section>`;
}
const quickBasketGroupIcons = { 'dry-food':'bag', 'wet-food':'leaf', treats:'heart', litter:'paw' };
const quickBasketGroups = Object.keys(quickBasketGroupIcons);
const quickBasketMobileLabels = {
  ru: ['Сухой', 'Влажный', 'Лакомства', 'Наполнитель'],
  en: ["Dry food", "Wet food", "Treats", "Cat litter"],
  es: ['Seco', 'Húmedo', 'Snacks', 'Arena'],
  uk: ['Сухий', 'Вологий', 'Ласощі', 'Наповнювач']
};
const quickBasketCopy = {
  ru: ['Соберите регулярный заказ', 'Что покупаете регулярно?', 'Найти товар или бренд', 'В корзину', 'По этому запросу ничего не нашлось', 'Категории товаров', 'Выберите корм, лакомства и другие привычные товары. В корзине укажите, как часто повторять заказ.'],
  en: ["Build your regular order", "What do you usually buy?", "Search for a product or brand", "View Basket", "We found no products", "Product categories", "Choose your usual food, treats and supplies. Set the frequency in your basket."],
  es: ['Prepara tu pedido recurrente', '¿Qué compras habitualmente?', 'Buscar producto o marca', 'Ir a la cesta', 'No hemos encontrado productos', 'Categorías de productos', 'Elige el pienso, los premios y los productos que compras siempre. En la cesta podrás elegir cada cuánto repetir el pedido.'],
  uk: ['Зберіть регулярне замовлення', 'Що купуєте регулярно?', 'Знайти товар або бренд', 'До кошика', 'За цим запитом нічого не знайдено', 'Категорії товарів', 'Виберіть корм, ласощі та інші звичні товари. У кошику вкажіть, як часто повторювати замовлення.']
};
const quickBasketResultsCopy = {
  ru: { all:'Смотреть все', swipe:'Листайте, чтобы увидеть больше', previous:'Предыдущие товары', next:'Следующие товары' },
  en: { all:"See all", swipe:"Slide to see more", previous:"Previous outputs", next:"Next outputs" },
  es: { all:'Ver todos', swipe:'Desliza para ver más', previous:'Productos anteriores', next:'Productos siguientes' },
  uk: { all:'Переглянути всі', swipe:'Гортайте, щоб побачити більше', previous:'Попередні товари', next:'Наступні товари' }
};
const quickBasketStorageKey = 'catmandog-quick-basket';
const savedQuickBasket = (() => {
  try { return JSON.parse(sessionStorage.getItem(quickBasketStorageKey)) || {}; }
  catch { return {}; }
})();
let quickBasketPet = savedQuickBasket.pet || '';
let quickBasketGroup = savedQuickBasket.group || '';
let quickBasketQuery = savedQuickBasket.query || '';
const quickBasketFormats = new Map(savedQuickBasket.formats || []);
let quickBasketScroll = savedQuickBasket.scroll || null;
let restoreQuickBasketOnRender = Boolean(quickBasketScroll);

function saveQuickBasket(){
  const block=app.querySelector('.quick-basket');
  if(!block)return;
  quickBasketScroll={page:scrollY, rail:block.querySelector('.quick-basket-products')?.scrollLeft||0};
  try {
    sessionStorage.setItem(quickBasketStorageKey,JSON.stringify({
      pet:quickBasketPet,group:quickBasketGroup,query:quickBasketQuery,formats:[...quickBasketFormats],scroll:quickBasketScroll
    }));
  } catch {}
}

function restoreQuickBasket(){
  if(!restoreQuickBasketOnRender || !app.querySelector('.quick-basket'))return;
  restoreQuickBasketOnRender=false;
  const {page,rail}=quickBasketScroll;
  requestAnimationFrame(()=>{
    const strip=app.querySelector('.quick-basket-products');
    if(strip)strip.scrollLeft=rail;
    window.scrollTo(0,page);
  });
}

window.addEventListener('pagehide',saveQuickBasket);
document.addEventListener('click',event=>{
  if(event.target.closest('a[href]'))saveQuickBasket();
},true);

const quickCopy = () => quickBasketCopy[locale()] || quickBasketCopy.ru;

function quickBasketCards(){
  if(!quickBasketGroup && !quickBasketQuery.trim()) return '';
  const result = quickBasketMatches(catalogProducts, {
    pet: quickBasketPet, group: quickBasketGroup, groups: quickBasketGroups,
    query: quickBasketQuery, search: findStoreProducts
  });
  const order = quickBasketPet==='cat' ? homeCatOrder : homeDogOrder;
  const matches = result.matches ?? prioritizeHomeShelf(quickBasketPet,result.selected,order)
      .map(product=>[product,snapshots(product).find(sku=>hasOffer(sku)&&canBuy(sku)) || homeFeaturedVariant(product,order) || stockedListingVariant(product)
        || (canBuy(resolveVariant(product)) ? resolveVariant(product) : snapshots(product).find(canBuy))]);
  if(!matches.length) return `<p role="status">${escape(quickCopy()[4])}</p>`;
  const shown=matches;
  queueMicrotask(()=>primeQuickBasketImages(app.querySelector('.quick-basket-products')));
  const labels=quickBasketResultsCopy[locale()]||quickBasketResultsCopy.ru;
  const params=new URLSearchParams({pet:quickBasketPet});
  if(result.group) params.set('group',result.group);
  if(quickBasketQuery.trim()) params.set('q',quickBasketQuery.trim());
  const groupName = homeGroups.find(group=>group.id===result.group)?.label;
  const other = {ru:'Нашлось в других категориях',uk:'Знайдено в інших категоріях',en: "Results from other categories", es:'Resultados de otras categorías'}[locale()];
  const found = {ru:'Нашли в категории',uk:'Знайдено в категорії',en: "Results in category", es:'Resultados en la categoría'}[locale()];
  const note = result.outside ? `<p role="status">${groupName ? escape(found) + ' «' + escape(translate(groupName)) + '»' : escape(other)}</p>` : '';
  return `${note}<div class="quick-basket-results-head">
      <span id="quick-basket-results-count" role="status">${escape(itemCount(shown.length))}</span>
      ${result.group?`<a class="text-link" href="${escape(location.pathname+location.search)}#/catalog?${escape(params.toString())}">${escape(labels.all)} ${icon('arrow')}</a>`:''}
      ${shown.length>4?`<div class="quick-basket-arrows">
        <button type="button" class="icon-button" data-quick-basket-step="-1" aria-label="${labels.previous}" disabled>${icon('arrow')}</button>
        <button type="button" class="icon-button" data-quick-basket-step="1" aria-label="${labels.next}">${icon('arrow')}</button>
      </div>`:''}
    </div>
    ${shown.length>1?`<p class="quick-basket-swipe">${escape(labels.swipe)}</p>`:''}
    <div class="product-grid quick-basket-products" data-card-count="${shown.length}" role="region" aria-labelledby="quick-basket-results-count" tabindex="0">
      ${shown.map(([product,matchedSku])=>{
        const rememberedId=quickBasketFormats.get(JSON.stringify([product.id,quickBasketQuery.trim()]));
        const remembered=rememberedId?resolveVariant(product,rememberedId):null;
        const sku=canBuy(remembered)?remembered:matchedSku;
        return `<div class="quick-basket-item" data-quick-product="${escape(product.id)}">${quickBasketItem(product,sku)}</div>`;
      }).join('')}
    </div>`;
}

function quickBasketItem(product,sku){
  const variantId=hasVariants(product)?sku.id:'';
  const options=(hasVariants(product)?orderedVariants(product):[product]).filter(canBuy);
  const label={en: "Pack size", es:'Formato',ru:'Фасовка',uk:'Фасування'}[locale()];
  const optionText=option=>escape(translate(option.label||option.weight||label))+' · '+money(storefrontPrice(option))+(hasOffer(option)?` (-${option.offerPercent}%)`:'');
  const selector=options.length>1?`<details class="quick-basket-format">
    <summary><span>${label}</span><strong>${optionText(sku)}</strong>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </summary>
    <div class="quick-basket-format-options" role="group" aria-label="${label}">${options.map(option=>
      `<button type="button" data-quick-format="${escape(option.id)}" aria-pressed="${option.id===sku.id}">${optionText(option)}</button>`
    ).join('')}</div>
  </details>`:'';
  return card(product,null,variantId?sku:undefined,'plus',selector);
}

function primeQuickBasketImages(rail){
  if(!rail?.firstElementChild)return;
  const first=rail.firstElementChild;
  const step=first.nextElementSibling
    ? first.nextElementSibling.offsetLeft-first.offsetLeft
    : first.offsetWidth;
  if(step<=0)return;
  const start=Math.max(0,Math.floor(rail.scrollLeft/step)-2);
  const end=Math.min(rail.childElementCount,start+Math.ceil(rail.clientWidth/step)+5);
  for(let index=start;index<end;index++){
    const image=rail.children[index].querySelector('img[loading="lazy"]');
    if(image)image.loading='eager';
  }
}

function centerQuickBasketCard(item){
  const rail=item.closest('.quick-basket-products');
  if(!rail || !matchMedia('(max-width: 760px)').matches)return;
  const cardRect=item.getBoundingClientRect();
  const railRect=rail.getBoundingClientRect();
  rail.scrollLeft+=cardRect.left+cardRect.width/2-railRect.left-railRect.width/2;
}

document.addEventListener('click',event=>{
  const menu=event.target.closest('.quick-basket-format');
  for(const open of app.querySelectorAll('.quick-basket-format[open]')){
    if(open!==menu)open.open=false;
  }
  if(!menu)return;
  const item=menu.closest('.quick-basket-item');
  if(event.target.closest('summary')){
    centerQuickBasketCard(item);
    return;
  }
  const option=event.target.closest('[data-quick-format]');
  if(!option)return;
  const product=catalogProducts.find(product=>product.id===item.dataset.quickProduct);
  const sku=resolveVariant(product,option.dataset.quickFormat);
  if(!canBuy(sku))return;
  quickBasketFormats.set(JSON.stringify([product.id,quickBasketQuery.trim()]),sku.id);
  item.innerHTML=quickBasketItem(product,sku);
  primeQuickBasketImages(item.closest('.quick-basket-products'));
  item.querySelector('summary').focus({preventScroll:true});
  centerQuickBasketCard(item);
  saveQuickBasket();
});

app.addEventListener('keydown',event=>{
  const menu=event.target.closest('.quick-basket-format[open]');
  if(event.key==='Escape'&&menu){
    menu.open=false;
    menu.querySelector('summary').focus({preventScroll:true});
  }
});

app.addEventListener('click',event=>{
  const button=event.target.closest('.quick-basket-item button:is([data-add],[data-add-variant])');
  if(!button)return;
  event.stopImmediatePropagation();
  const item=button.closest('.quick-basket-item');
  centerQuickBasketCard(item);
  const quickProduct=item.dataset.quickProduct;
  const quickVariant=button.dataset.addVariant;
  const key=recurringKey({productId:quickProduct,variantId:quickVariant});
  const alreadyInCart=cart.some(item=>recurringKey(item)===key);
  if(add(quickProduct,null,1,undefined,quickVariant||undefined)===false)return;
  if(!cart.some(item=>recurringKey(item)===key))return;
  recurringDraft=draftAfterQuickAdd(recurringDraft,cart,key,alreadyInCart);
  saveRecurringDraft();
});

function quickBasketSummary(){
  const available = cart.filter(item=>Number.isFinite(cartUnitPrice(item)));
  if(!available.length) return '';
  const total = available.reduce((sum,item)=>sum+Math.round(cartUnitPrice(item)*100)*item.qty,0);
  const count = available.reduce((sum,item)=>sum+item.qty,0);
  const inCart={en: "In basket", es:'En la cesta',ru:'В корзине',uk:'У кошику'}[locale()];
  return `<a class="button" href="${escape(location.pathname+location.search)}#/cart?from=quick-basket" aria-label="${escape(quickCopy()[3])}">${inCart} · ${itemCount(count)} · ${money(total/100)} ${icon('arrow')}</a>`;
}

function quickBasketControls(){
  if(!quickBasketPet) return '';
  const groups = quickBasketGroups.filter(group=>group!=='litter'||quickBasketPet==='cat');
  return `<div class="quick-basket-categories"><p id="quick-basket-group-label">${escape(quickCopy()[1])}</p>
    <div class="tabs quick-basket-tabs" role="group" aria-labelledby="quick-basket-group-label">${groups.map(group=>{
      const label=homeGroups.find(item=>item.id===group).label;
      const short=quickBasketMobileLabels[locale()][quickBasketGroups.indexOf(group)];
      return `<button type="button" aria-label="${escape(translate(label))}" class="tab ${quickBasketGroup===group?'active':''}" data-quick-basket-group="${group}" aria-pressed="${quickBasketGroup===group}">${icon(quickBasketGroupIcons[group])}<span class="quick-basket-category-full">${escape(label)}</span><span class="quick-basket-category-short" aria-hidden="true">${escape(short)}</span></button>`;
    }).join('')}</div></div>
    <div class="search-combo-field quick-basket-search"><label class="visually-hidden" for="quick-basket-search">${escape(quickCopy()[2])}</label>${icon('search')}<input type="search" id="quick-basket-search" placeholder="${escape(quickCopy()[2])}" value="${escape(quickBasketQuery)}"></div>
    <div class="quick-basket-results" data-quick-basket-results>${quickBasketCards()}</div>`;
}

function quickBasketIntro(){
  const guestHint = account.isSignedIn() ? '' : {
    ru:'Разовый заказ можно оформить без входа. Для повторов войдите в аккаунт в корзине. Автосписаний нет.',
    uk:'Разове замовлення можна оформити без входу. Для повторів увійдіть в акаунт у кошику. Автоматичних списань немає.',
    en: "Order once as a guest or sign in from your basket to repeat your order. No automatic charges.",
    es:'Puedes comprar una vez sin iniciar sesión. Para repetir el pedido, inicia sesión en la cesta. Sin cobros automáticos.'
  }[locale()];
  const desktopCopy={
    ru:['Регулярный заказ','Периодичность можно выбрать в корзине'],
    en: ["Repeat order","Choose the frequency in the basket"],
    es:['Pedido recurrente','Elige la frecuencia en la cesta'],
    uk:['Регулярне замовлення','Періодичність можна вибрати в кошику']
  }[locale()];
  return {title:desktopCopy[0], description:`<span class="quick-basket-mobile-intro">${escape(guestHint || quickCopy()[6])}</span><span class="quick-basket-desktop-intro">${guestHint || desktopCopy[1]}</span>`};
}

function quickBasket(){
  const intro=quickBasketIntro();
  return `<section class="section quick-basket" id="home-recurring" aria-labelledby="quick-basket-title" aria-describedby="quick-basket-description">
    <div class="pet-panel quick-basket-panel ${quickBasketPet?'is-expanded':''}">
      <div class="quick-basket-heading">
        <h2 id="quick-basket-title"><span class="quick-basket-mobile-intro">${escape(quickCopy()[0])}</span><span class="quick-basket-desktop-intro">${intro.title}</span></h2>
      </div>
      <p class="quick-basket-description" id="quick-basket-description">${intro.description}</p>
      <div class="quick-basket-pets" role="group" aria-label="${escape(translate('Для кого товары'))}">
        ${[['cat','Для кошек','cat'],['dog','Для собак','paw']].map(([pet,label,symbol])=>`
          <button type="button" class="tab quick-basket-pet ${quickBasketPet===pet?'active':''}" data-quick-basket-pet="${pet}" aria-pressed="${quickBasketPet===pet}">
            <span>${icon(symbol)} <span>${label}</span></span>
            <span class="quick-basket-pet-cue" aria-hidden="true">${icon('arrow')}${icon('check')}</span>
          </button>`).join('')}
      </div>
      ${quickBasketControls()}
      <div class="quick-basket-summary" data-quick-basket-summary aria-live="polite">${quickBasketSummary()}</div>
    </div>
  </section>`;
}

function refreshQuickBasketSummary(){
  const summary = app.querySelector('[data-quick-basket-summary]');
  if(!summary) return;
  summary.innerHTML = quickBasketSummary();

}

app.addEventListener('click',event=>{
  const button=event.target.closest('[data-quick-basket-pet],[data-quick-basket-group],[data-quick-basket-step]');
  if(!button) return;
  if(button.dataset.quickBasketStep){
    const rail=button.closest('[data-quick-basket-results]').querySelector('.quick-basket-products');
    const cards=rail.children;
    const step=cards[1].offsetLeft-cards[0].offsetLeft;
    rail.scrollBy({left:Number(button.dataset.quickBasketStep)*step,behavior:'instant'});
    return;
  }
  const group=button.dataset.quickBasketGroup;
  if(group){
    quickBasketGroup=quickBasketGroup===group?'':group;
    app.querySelector('[data-quick-basket-results]').innerHTML=quickBasketCards();
    for(const sibling of button.parentElement.querySelectorAll('[data-quick-basket-group]')){
      const active=sibling.dataset.quickBasketGroup===quickBasketGroup;
      sibling.classList.toggle('active',active);
      sibling.setAttribute('aria-pressed',String(active));
    }
  }else{
    const pet=button.dataset.quickBasketPet;
    quickBasketPet=pet===quickBasketPet?'':pet;
    if (quickBasketPet) rememberBrowsingPet(quickBasketPet);
    quickBasketGroup='';
    quickBasketQuery='';
    const block=button.closest('.quick-basket');
    block.outerHTML=quickBasket();
    const focus=app.querySelector(`[data-quick-basket-pet="${pet}"]`);
    focus.focus({preventScroll:true});
  }
  saveQuickBasket();
});

app.addEventListener('scroll',event=>{
  const rail=event.target;
  if(!rail.matches('.quick-basket-products'))return;
  primeQuickBasketImages(rail);
  const results=rail.closest('[data-quick-basket-results]');
  const previous=results.querySelector('[data-quick-basket-step="-1"]');
  const next=results.querySelector('[data-quick-basket-step="1"]');
  if(!previous||!next)return;
  previous.disabled=rail.scrollLeft<=1;
  next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
},true);

app.addEventListener('input',event=>{
  if(event.target.id!=='quick-basket-search') return;
  quickBasketQuery=event.target.value;
  app.querySelector('[data-quick-basket-results]').innerHTML=quickBasketCards();
  saveQuickBasket();
});

function homeCategories() {
  const available = catalogCategories(catalogProducts, categories, browsingPet)
    .filter(category => category !== 'Подарочные наборы');
  const label = {
    ru: {cat:'Категории для кошек', dog:'Категории для собак'},
    uk: {cat:'Категорії для котів', dog:'Категорії для собак'},
    en: {cat:"Categories for cats", dog:"Categories for dogs"},
    es: {cat:'Categorías para gatos', dog:'Categorías para perros'}
  }[locale()][browsingPet] || translate('Категории товаров');
  const href = category => {
    const params = new URLSearchParams();
    if (browsingPet) params.set('pet', browsingPet);
    if (category) params.set('category', category);
    return escape(localizedHref('#/catalog' + (params.size ? '?' + params : '')));
  };
  return `<section class="section home-categories">
    <div class="section-head"><h2>${escape(label)}</h2><a class="text-link" href="${href()}">${escape(translate('Весь каталог'))}</a></div>
    <div class="categories" data-count="${available.length}">${available.map(category =>
      `<a class="category" href="${href(category)}"><div class="category-image" style="${categoryImageStyle(category)}"></div><span>${escape(translate(categoryLabel(category)))}</span></a>`
    ).join('')}</div></section>`;
}

function rememberBrowsingPet(pet) {
  browsingPet = pet;
  try { sessionStorage.setItem(browsingPetKey, pet); } catch {}
  const tiles = app.querySelector('.home-categories');
  if (tiles) tiles.outerHTML = homeCategories();
  if (pet && pet !== homePet) {
    homePet = pet;
    homeGroup = homeBrand = homePrice = homeFeature = '';
    homeVisible = homePageSize();
    const shelf = app.querySelector('#home-catalog');
    if (shelf) shelf.innerHTML = homeCatalog();
  }
}

function home(){
  const { headline, summary, imageAlt } = homeSeoCopy[locale()];
  return `<section class="hero hero-studio-center">
    <picture><source media="(max-width: 760px)" srcset="/storefront-media/hero-studio-white-mobile.webp"><img src="/storefront-media/hero-studio-white-desktop.webp" alt="${imageAlt}" fetchpriority="high"></picture>
    <div class="hero-studio-right" aria-hidden="true"></div>
    <div class="hero-copy"><h1 class="hero-title"><span>${headline[0]}</span><span>${headline[1]}</span></h1><p>${summary}</p><form class="hero-search search-combo" data-search-form="hero" role="search"><label class="visually-hidden" for="hero-search">Поиск товаров</label><div class="search-combo-field">${icon('search')}<input id="hero-search" data-search-input type="search" placeholder="Найти товар или бренд" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="hero-search-suggestions" aria-expanded="false"></div><div class="search-suggestions" id="hero-search-suggestions" hidden></div></form><div class="hero-actions"><a class="button hero-catalog-cta" href="#home-catalog"><span>В каталог</span><svg class="hero-catalog-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15m-6-6 6 6 6-6"/></svg></a></div></div></section>${homePromotions(icon,locale(),storefrontRows)}${quickBasket()}${homeCategories()}<section class="section home-catalog" id="home-catalog" aria-labelledby="home-catalog-title">${homeCatalog()}</section>${service()}<section class="section journal-section"><div class="section-head journal-section-head"><div><span class="eyebrow">Идеи для жизни вместе</span><h2>Журнал о питомцах</h2><p class="journal-intro">Про уютный дом, игры и поездки с питомцем</p></div><a class="text-link" href="${journalHref()}">Весь журнал</a></div><div class="journal-grid">${displayArticles.slice(0, 3).map(articleCard).join('')}</div></section>${homeUseful()}<section class="brand-story"><h2>Они делают нашу жизнь лучше<br>А мы - их</h2><div><p>CatManDog - про жизнь вместе Про утренние прогулки, тёплые носы и вещи, которые помогают заботиться каждый день</p><a class="text-link" href="#/about">Ближе познакомиться</a></div></section>`;}
function foodFilters(params){return `<div class="food-filters"><div class="food-types" aria-label="Тип корма">${[['','Весь корм'],['dry','Сухой'],['wet','Влажный']].map(([value,label])=>`<button class="pill ${(params.get('foodType')||'')===value?'active':''}" data-food-type="${value}" aria-pressed="${(params.get('foodType')||'')===value}">${label}</button>`).join('')}</div><label class="food-brand">Бренд <select id="food-brand"><option value="">Все бренды</option>${[...new Set(catalogProducts.filter(p=>p.isReal&&p.category==='Корм'&&(!params.get('pet')||matchesPet(p,params.get('pet')))).map(p=>catalogBrandFilterValue(p.brand,params.get('pet'))))].sort((a,b)=>a.localeCompare(b)).map(brand=>`<option value="${escape(brand)}" ${params.get('brand')===brand?'selected':''}>${escape(brand)}</option>`).join('')}</select></label></div>`;}
function offerToggle(area, active) {
  return discountFilter(area, active, locale());
}

app.addEventListener('click', event => {
  const button = event.target.closest('[data-offer-filter]');
  if (!button) return;
  const area = button.dataset.offerFilter;
  if (area === 'home') {
    homeOffers = !homeOffers;
    homeVisible = homePageSize();
    refreshHomeCatalog('data-offer-filter', area);
    return;
  }
  const enabled = route().params.get('offers') !== '1';
  if (area === 'catalog') {
    setParam('offers', enabled ? '1' : '');
    return;
  }
  const params = route().params;
  if (enabled) params.set('offers','1');
  else params.delete('offers');
  location.hash = '/pickup' + (params.size ? '?' + params : '');
});

function filteredProducts(params, matchedVariants) {
  return filterCatalog(catalogProducts, params, {
    translate, language: intlLocale(), priceLimit: priceLimit < catalogPriceMax ? priceLimit : Infinity, matchedVariants
  });
}

function catalogResults(params, offset = 0) {
  const matchedVariants = new Map();
  const list = filteredProducts(params, matchedVariants);
  const shown = catalogShownCount(params, list.length);
  const cards = list.slice(offset, shown).map(product => card(product, null, matchedVariants.get(product.id))).join('');
  return { total: list.length, shown, cards };
}

function catalogShownText(shown, total) {
  return shown < total ? translate(`Показано ${shown} из ${total}`) : itemCount(total);
}

function updateCatalogCount({shown, total}, query) {
  document.querySelector('#catalog-shown').textContent = catalogShownText(shown, total);
  document.querySelector('#catalog-query').textContent = query ? ` · ${translate('Поиск')}: «${query}»` : '';
  document.querySelector('#catalog-more').hidden = shown >= total;
}

app.addEventListener('click', event => {
  if (!event.target.closest('[data-catalog-more]')) return;

  const grid = document.querySelector('#catalog-grid');
  const previous = grid.lastElementChild;
  const offset = grid.childElementCount;
  const { params } = route();
  analytics.track?.('more');
  params.set('shown', String(offset + catalogBatchSize));
  const result = catalogResults(params, offset);
  if (!result.cards) return;

  const url = new URL(location.href);
  params.set('shown', String(result.shown));
  if (url.hash) url.hash = `/catalog?${params}`;
  else url.searchParams.set('shown', String(result.shown));
  history.replaceState(history.state, '', url);
  grid.insertAdjacentHTML('beforeend', result.cards);
  updateCatalogCount(result, params.get('q'));
  previous?.nextElementSibling?.querySelector('a[href]')?.focus();
});
function catalogSelection(params){
  const group=homeGroups.find(item=>item.id===params.get('group'));
  if(!group)return '';
  const feature=catalogCollection(group.id,params.get('feature'))?.[locale()]||homeFeatureOptions(group.id,catalogProducts).find(item=>item.id===params.get('feature'))?.label;
  return `<div class="catalog-applied"><span>${selectedLabel[locale()]}: ${escape(translate(group.label))}${params.get('brand')?` · ${escape(params.get('brand'))}`:''}${params.get('maxPrice')?` · ${escape(translate('До'))} ${money(Number(params.get('maxPrice')))}`:''}${feature?` · ${escape(translate(feature))}`:''}</span><a href="#/catalog?pet=${escape(params.get('pet')||'cat')}">Сбросить</a></div>`;
}
function commercialStorefront() {
  const language = locale();
  const catFood = catFoodPage(pathname, language);
  const commercialFood = commercialFoodPage(pathname, language);
  const accessory = accessoryPage(pathname, language);
  const byId = new Map(catalogProducts.map(product => [product.id, product]));
  const productsByVariant = new Map();
  for (const row of storefrontRows) {
    const product = byId.get(row.product_id);
    const sku = product && resolveVariant(product, row.variant_id);
    if (sku?.id === row.variant_id && (canBuy(sku) || (pathname === catFountainsPath && isCatFountainRequest(row)))) productsByVariant.set(row.variant_id, { product, sku });
  }
  const rows = storefrontRows.filter(row => productsByVariant.has(row.variant_id));
  const renderCard = row => {
    const { product, sku } = productsByVariant.get(row.variant_id);
    return card(product, null, sku, undefined, undefined, null, true);
  };
  if (accessory)
    return renderAccessoryPage(accessory, language, rows, (row, status) => {
      const { product, sku } = productsByVariant.get(row.variant_id);
      return card(product, null, sku, undefined, undefined, status, true);
    });
  if (commercialFood)
    return renderCommercialFoodPage(commercialFood, language, commercialFoodAssortment(rows, commercialFood.dog), renderCard);
  return renderCatFoodPage(catFood, language,
    catFoodAssortment(rows, catFood.local), renderCard);
}

function activeCategory(params){
  const categoryPage = seoCategoryForPath(pathname);
  const sameCategory = categoryPage && categoryPage.pet === params.get('pet') &&
    categoryPage.group === params.get('group');
  return sameCategory ? categoryPage : null;
}
app.addEventListener('click', event => {
  const toggle = event.target.closest('[data-toggle-filters]');
  if (toggle) toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});

function catalog(){
  const filterLabel = {ru:'Фильтры', uk:'Фільтри', en: "Filters", es:'Filtros'}[locale()];
  const {params}=route();
  const landing = activeCategory(params);
  const {total,shown,cards}=catalogResults(params);
  const landingCopy = !hasRouteHash() || landing ? storefrontPageCopy(pathname,locale()) : null;
  const title=(landingCopy?.[0] || landing?.title)||homeGroups.find(group=>group.id===params.get('group'))?.label||categoryLabel(params.get('category'))||(params.get('pet')==='cat'?'Для кошек':params.get('pet')==='dog'?'Для собак':'Всё для хорошей жизни');const shownPriceLimit=params.get('maxPrice')?Number(params.get('maxPrice')):priceLimit;const homeSelection=catalogSelection(params);const pet=params.get('pet');const scoped=pet==='cat'||pet==='dog';const availableCategories=catalogCategories(catalogProducts,categories,scoped?pet:null);const breadcrumbs=scoped?`<div class="breadcrumbs"><a href="/">Главная</a><span>/</span><a href="/catalogo">Каталог</a></div>`:crumbs('Каталог');
  const category = params.get('category');
  const categoryIntro = {
    'Корм': pet === 'dog' ? 'Корм для собак - от повседневных рационов до особенных потребностей' :
      pet === 'cat' ? 'Корм для кошек - от ежедневного рациона до особенных потребностей' : '',
    'Лакомства': pet === 'cat' ? 'Кремовые лакомства, снеки и топперы для кошек' : '',
    'Игрушки и аксессуары': 'Игрушки, когтеточки, коврики и другие вещи для игры и занятий',
    'Миски и поилки': 'Свежая вода каждый день - фонтаны, сменные фильтры и любимые миски',
    'Окна и балконы': 'Сетки, крепления и места для отдыха - для его маленького мира у окна'
  };
  const intro = (landingCopy?.[1] || landing?.intro) ??
    (Object.hasOwn(categoryIntro, category) ? categoryIntro[category] : scoped ? '' :
      'От любимого корма до новой игрушки Нужные вещи, выбранные с заботой');
  return `<div class="page catalog-page">${breadcrumbs}<h1 class="page-title">${escape(title)}</h1>${intro ? `<p class="lead">${escape(intro)}</p>` : ''}${landing?.pet === 'cat' && landing.group === 'litter' ? litterDeliveryNotice(locale()) : ''}<div class="catalog-toolbar">${scoped?'':`<div class="pet-tabs">${[['','Все питомцы'],['cat','Для кошек'],['dog','Для собак']].map(([value,label])=>`<button class="pill ${(params.get('pet')||'')===value?'active':''}" data-pet="${value}">${label}</button>`).join('')}</div>`}${catalogControls(params,translate,escape,localizedHref('/catalogo'))}<button type="button" class="pill catalog-filter-toggle" data-toggle-filters aria-controls="catalog-filters" aria-expanded="false">${filterLabel} <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div><div class="catalog-layout"><aside id="catalog-filters" class="filters" aria-label="Фильтры товаров">${offerToggle('catalog',params.get('offers')==='1')}<h3>Категории</h3><div class="catalog-category-list">${['Все товары',...availableCategories].map((c,i)=>`<button class="filter-category ${(!params.get('category')&&!params.get('group')&&i===0)||params.get('category')===c?'active':''}" data-category="${i?c:''}">${categoryLabel(c)}</button>`).join('')}</div>${priceFilter(shownPriceLimit,catalogPriceMax,money,translate)}</aside><div>${params.get('category')==='Корм'?foodFilters(params):''}${homeSelection}<p class="results-count" id="results-count" role="status"><span id="catalog-shown">${catalogShownText(shown,total)}</span><span id="catalog-query">${params.get('q')?` · ${translate('Поиск')}: «${escape(params.get('q'))}»`:''}</span></p><div class="product-grid" id="catalog-grid">${total?cards:searchEmpty(params)|| (params.get('pet')==='dog'?empty('Пока ничего не нашлось','Попробуйте другую категорию или измените запрос','Сбросить фильтры','#/catalog?pet=dog'):params.get('category')&&categories.includes(params.get('category'))&&!catalogProducts.some(p=>categoryKey(p)===params.get('category'))?empty('В этой категории нет товаров','Посмотрите другие товары для вашего питомца','Открыть каталог','#/catalog'):empty('Пока ничего не нашлось','Попробуйте другую категорию или измените запрос','Сбросить фильтры','#/catalog'))}</div><div class="home-catalog-more" id="catalog-more"${shown>=total?' hidden':''}><button class="button button-secondary" type="button" data-catalog-more aria-controls="catalog-grid">Посмотреть ещё</button></div></div></div></div>`;}
const findStoreProducts = (list, query, alternatives) => findCatalogProducts(list, query, translate, alternatives, locale());

function searchResultLink({entry,variant}){
  const {product}=entry;
  const {sku}=variant;
  const availability = shopAvailability(product, variant.available ? sku : { saleStatus:'unavailable' }, locale());
  const href=productHref(product.id)+(hasVariants(product)?`?variant=${encodeURIComponent(sku.id)}`:'');
  const price=storefrontPrice(sku);
  return `<a class="search-suggestion search-product" href="${escape(href)}">${imageBlock(sku.image||product.image,'search-product-image',true)}<div class="search-product-copy"><strong>${escape(entry.title)}</strong><small>${escape(translate(sku.label||sku.weight||product.brand||''))}</small>${availability.status==="available"?"":`<small data-no-translate>${escape(availability.label)}</small>`}</div><strong>${price===null?escape(translate('Цена уточняется')):money(price)}${oldPrice(sku,money)}${offerBadge(sku)}</strong></a>`;
}
function foodCategoryHref(foodType){
  const params=new URLSearchParams({category:'Корм'});
  if(foodType!=='all')params.set('foodType',foodType);
  return `/catalogo?${params}`;
}
function foodCategoryLabel(foodType){
  const labels={ru:['Корм','Сухой корм','Влажный корм'],en: ["Food","Dry food","Wet food"], es:['Alimentación','Pienso seco','Comida húmeda'],uk:['Корм','Сухий корм','Вологий корм']};
  return (labels[locale()]||labels.ru)[foodType==='dry'?1:foodType==='wet'?2:0];
}
function allSearchResults(query){
  const gift = giftSearch(query, locale());
  if (gift) return gift.href;
  const foodType=foodCategoryForQuery(query);
  if(foodType)return foodCategoryHref(foodType);
  return `/catalogo?q=${encodeURIComponent(query.trim())}`;
}
function searchEmpty(params){
  const query=params.get('q');
  if (!query?.trim())return null;
  const gift = giftSearch(query, locale());
  if (gift) return `<div class="empty-state"><a class="button" href="${escape(localizedHref(gift.href))}">${escape(gift.title)} ${icon('arrow')}</a></div>`;
  const scoped=['pet','category','group','brand','feature','foodType','maxPrice','offers'].some(key=>params.has(key))||priceLimit<catalogPriceMax;
  if(scoped)return empty(translate('Пока ничего не нашлось'),translate('Попробуйте другую категорию или измените запрос'),translate('Искать по всему каталогу'),allSearchResults(query));
  const alternatives=findStoreProducts(catalogProducts,query,true).filter(hit=>hit.alternative).slice(0,4);
  return `<div class="empty-state"><h2>${escape(translate('Пока ничего не нашлось'))}</h2><p>${escape(translate('Попробуйте другое название или бренд'))}</p>${alternatives.length?`<h3>${escape(translate('Похожие товары'))}</h3><div class="search-alternatives">${alternatives.map(searchResultLink).join('')}</div>`:''}</div>`;
}
function searchSuggestions(form){
  const input=form.querySelector('[data-search-input]');
  const panel=form.querySelector('.search-suggestions');
  if(!input||!panel)return;
  const query=input.value.trim();
  const params=form.dataset.searchForm==='catalog'?route().params:null;
  const filters = new URLSearchParams(params || '');
  filters.delete('q');
  filters.delete('shown');
  const budget = params ? Number(filters.get('maxPrice')) || (priceLimit < catalogPriceMax ? priceLimit : Infinity) : Infinity;
  const scoped = filters.size || budget !== Infinity;
  const scope = scoped ? filteredProducts(filters) : catalogProducts;
  if(query.length < 2) {
    panel.innerHTML = '';
    closeSearchSuggestions(form);
    return;
  }
  const link = (label, href, kind = 'search-category') => `<a class="search-suggestion search-all ${kind}" href="${escape(href)}"><span>${escape(label)}</span>${icon('arrow')}</a>`;
  const gift = giftSearch(query, locale());
  if (gift) {
    panel.innerHTML = link(gift.title, localizedHref(gift.href));
  } else {
    const lookup = storeSearch(scope, translate, locale(), budget);
    const suggestions = lookup(query,true).slice(0,6);
    const resultHref = text => {
      if (!scoped) return localizedHref(allSearchResults(text));
      const target = new URLSearchParams(filters);
      target.set('q',text);
      if (budget !== Infinity) target.set('maxPrice', String(budget));
      return '#/catalog?' + target;
    };
    const choices = completions(query, locale(), text => lookup(text,false).some(hit=>hit.variant.available));
    const foodType = scoped ? null : foodCategoryForQuery(query);
    const category = foodType ? link(({ru:'Категория',en: "Category", es:'Categoría',uk:'Категорія'})[locale()]+' · '+foodCategoryLabel(foodType), localizedHref(foodCategoryHref(foodType))) : '';
    const note = suggestions[0]?.alternative ? 'Похожие товары' : !suggestions.length && !choices.length && !category ? 'Пока ничего не нашлось' : '';
    panel.innerHTML = category + choices.map(text=>link(text,resultHref(text))).join('') +
      (note ? `<p class="search-panel-note" role="status">${escape(translate(note))}</p>` : '') +
      suggestions.map(searchResultLink).join('') + link(translate('Все результаты'),resultHref(query),'search-results-link');
  }
  panel.hidden=!panel.innerHTML;
  input.setAttribute('aria-expanded',String(!panel.hidden));
}
function closeSearchSuggestions(form){
  const panel=form?.querySelector('.search-suggestions');
  if(panel)panel.hidden=true;
  form?.querySelector('[data-search-input]')?.setAttribute('aria-expanded','false');
}
let searchTimer, catalogTypingTimer;
function scheduleCatalogSearch(input) {
  clearTimeout(catalogTypingTimer);
  const source = location.href;
  catalogTypingTimer = setTimeout(() => {
    if (input.isConnected && location.href === source) updateCatalogSearch(input.value);
  }, 180);
}
function updateCatalogSearch(query){
  clearTimeout(catalogTypingTimer);
  const params=route().params;
  const value=query.trim();
  params.delete('shown');
  if(value)params.set('q',value);else params.delete('q');
  const hash = '#/catalog' + (params.size ? '?' + params : '');
  if (location.hash !== hash) history.replaceState(null, '', hash);
  const result = catalogResults(params);
  clearTimeout(searchTimer);
  if(value && analytics.track) searchTimer=setTimeout(()=>analytics.track('search',{qty:result.total}),800);
  document.querySelector('#catalog-grid').innerHTML = result.total ? result.cards :
    searchEmpty(params) || empty('Пока ничего не нашлось','Попробуйте другое название или бренд','Сбросить фильтры','#/catalog');
  updateCatalogCount(result, value);
}
function empty(title,text,label,link){return `<div class="empty-state"><h2>${title}</h2><p>${text}</p><a class="button" href="${link}">${label}</a></div>`;}
function detail(id, preserveSelection = false) {
  const markup = productDetail(id, preserveSelection);
  const product = products.find(item => item.id === id || item.variants?.some(variant => variant.id === id));
  if (!product || product.storefrontRetired) return markup;
  const variant = resolveVariant(product, selectedVariantId);
  if (!variant) return markup;
  const reviews = `<div data-store-reviews></div><div data-product-reviews="${escape(variant.id)}"></div>`;
  const recommendations = '<section class="section recommendations">';
  return markup.includes(recommendations)
    ? markup.replace(recommendations, reviews + recommendations) : markup + reviews;
}

function productDetail(id,preserveSelection=false){const p=products.find(p=>p.id===id)||products.find(p=>hasVariants(p)&&p.variants.some(v=>v.id===id));if(!p)return notFound();if(p.storefrontRetired)return `<div class="page">${crumbs('Каталог')}${empty('Товар больше не представлен','Мы обновили ассортимент - посмотрите актуальные товары для вашего питомца','В каталог','#/catalog')}</div>`;if(!preserveSelection){detailOptions=atelierDefaults(p.id);selectedVariantId=hasVariants(p)?(detailVariantId(p,id,route().params.get('variant'))):null;detailQuantity=restoreQuantity(selectedVariantId || p.id,locale());}const selected=resolveVariant(p,selectedVariantId);if(!selected)return notFound();const detailHeading=(!hasRouteHash() && seoProductForPath(pathname)?.id === p.id && initialHeading) || productDetailHeading(p.id,locale());selectedSize=selected.sizes?.[0]||selected.label||'';if(p.giftBoxType){if(!preserveSelection||!giftBoxState||giftBoxState.type!==p.giftBoxType)giftBoxState=initialGiftSelection(p);return giftBoxDetail(p,giftBoxState,{crumbs,imageBlock,escape,money,language:locale(),products,productHref,canBuy});}if(hasVariants(p)||hasOffer(p)||(p.isReal&&!canBuy(p))||route().params.get('pickup')==='1'){const pickupMode=route().params.get('pickup')==='1';return accessoryDetail(p,{detailHeading,crumbs,imageBlock,escape,icon,favorites,goodTogether:pickupMode?pickupTogether:goodTogether,money,translate,variantId:selectedVariantId,variantHref:variantId=>variantHref(location.href,variantId),quantity:detailQuantity,language:locale(),configuration:detailOptions,pickupMode})+(pickupMode?pickupBar():'');}return `<div class="page">${crumbs(p.name)}<div class="detail-grid">${productGallery(p,imageBlock,escape,locale())}<div class="detail-copy"><span class="eyebrow">${p.line}</span><h1>${escape(detailHeading || p.name)}</h1><div class="detail-price">${money(p.price)} ${oldPrice(p,money)}${offerBadge(p)} ${p.old&&!hasOffer(p)?`<span class="old-price">${money(p.old)}</span>`:''}</div>${p.isReal?`<p class="retail-note">Цена товара${p.packageWeightKg ? ` · ${money(p.price/p.packageWeightKg)} / кг` : ''}</p>`:''}${atelierDescriptionMarkup(p, locale(), escape) || `<p>${p.description}</p>`}${atelierHasOptions(p.id)?atelierOptionsMarkup(p.id,detailOptions,locale(),escape):`<span class="size-label">${p.optionLabel||'Размер'}</span><div class="size-options" aria-label="Вариант товара">${p.sizes.map((s,i)=>`<button class="size ${i===0?'active':''}" data-size="${s}" aria-pressed="${i===0}">${s}</button>`).join('')}</div>`}<div class="buy-row"><div class="quantity"><button data-detail-qty="-1" aria-label="Уменьшить количество">${icon('minus')}</button><span id="detail-qty">${detailQuantity}</span><button data-detail-qty="1" aria-label="Увеличить количество">${icon('plus')}</button></div><button class="button" data-buy="${p.id}">Добавить в корзину ${icon('bag')}</button><button class="icon-button favorite-detail ${favorites.includes(p.id)?'selected':''}" data-favorite="${p.id}" aria-label="В избранное" aria-pressed="${favorites.includes(p.id)}">${icon('heart')}</button></div><div class="detail-service">${icon('check')} Выбирайте то, что подходит именно вашему питомцу<br>${deliveryDetail(shopAvailability(p,selected,locale()),locale(),detailQuantity)||deliveryTiming(productDeliveryKind(p, selected), locale())} · <a class="text-link" href="#/info/delivery">${deliveryLinkLabel(locale())}</a></div><p class="detail-import-note">${escape(importChargesNotice(locale()))}</p>${customerDetails(p.details, translate, escape, p.category)}</div></div></div>${goodTogether(p)}`;}
const basketController = createBasketController({
  app, getCart: () => cart, getRecurring: () => recurringDraft, checkoutPromo, products,
  route, locale, hideToast, persist, render, cartPage, refreshEstimate: checkout.refreshEstimate
});
app.addEventListener('click', basketController.click);

function cartPage(readyIds) {
  return renderLiveBasket({ cart, products, readyIds, ...basketController.panelState(), promo: checkoutPromo(), grouping: CUSTOMER_SPLIT_CHECKOUT_ENABLED ? basketGrouping : 'together',
    allowSplit: CUSTOMER_SPLIT_CHECKOUT_ENABLED, language: locale(),
    continueHref: route().params.get('from')==='quick-basket'&&quickBasketPet ? location.pathname+location.search+'#/' : undefined,
    recurringHtml: renderRecurringCart({ cart, products, draft: recurringDraft,
      signedIn: account.isSignedIn(), accountsAvailable: account.recurringAvailable(),
      language: locale(), escape, icon, imageBlock, money }),
    escape, icon, money, imageBlock });
}
function availabilityPage() {
  const variantId = route().params.get('variant');
  const product = products.find(item => snapshots(item).some(variant => variant.id === variantId));
  const variant = product && resolveVariant(product, variantId);
  if (!product || !variant || (variant.saleStatus !== 'unavailable' && !variant.orderConfirmationRequired)) return notFound();
  const human = account.store.get().human || {};
  const state = availabilityRequestState?.variantId === variantId ? availabilityRequestState : null;
  return detail(product.id) + availabilityRequestPage(product, variant, { language:locale(), escape, icon,
    defaults:state?.values || { name:human.name, email:human.email, phone:human.phone },
    sent:state?.sent, error:state?.error });
}
function about(){return `<div class="page">${crumbs('О нас')}<section class="about-hero"><h1>Они - часть семьи<br>Мы - на вашей стороне</h1><p>CatManDog объединяет вещи и идеи для хорошей жизни с кошками и собаками С заботой о них и с пониманием вас</p></section><div class="prose"><h2>Меньше случайного Больше нужного</h2><p>Нам близок простой подход: окружающие вещи должны быть удобными, продуманными и приятными в повседневной жизни От миски на кухне до переноски для нового путешествия</p><h2>Магазин, в котором помогают выбрать</h2><p>Мы собираем всё необходимое в понятные категории и рассказываем о назначении каждого товара А в журнале делимся идеями для дома, прогулок, игр и жизни вместе</p><a class="button" href="#/catalog">Найти своё ${icon('arrow')}</a></div></div>${service()}`;}
function info(id){
  if(id==='delivery')return deliveryPage(locale(), checkout.isSupportEnabled());
  if(id==='contact')return `<div class="page">${crumbs('Контакты')}<div class="prose"><h1>Давайте поговорим</h1><p>Если у вас есть вопрос о товаре или заказе, откройте форму поддержки. ${checkout.isSupportEnabled() ? 'После проверки обращение можно отправить команде' : 'Пока обращение можно подготовить, отправка появится после подключения поддержки.'}</p><a class="button outline" href="#/support">Помощь с заказом ${icon('arrow')}</a></div></div>`;
  if(id==='privacy')return `<div class="page">${crumbs('Конфиденциальность')}<div class="prose"><h1>Конфиденциальность</h1><p>Информация о данных аккаунта, входе через Google, заказах и обращениях находится на отдельной странице.</p><p><a class="text-link" href="/privacy.html">Открыть информацию о конфиденциальности</a></p></div></div>`;
  return notFound();
}
function notFound(){return `<div class="page">${empty('Эта страница убежала','Но все любимые вещи по-прежнему на месте','На главную','#/')}</div>`;}
function restoreProductReturnScroll(){
  if (catalogLoading) return;
  const y = takeProductReturnScroll(location.pathname + location.search + location.hash);
  const snapshot = browserReturnPending ? browserReturn : null;
  const target = y ?? snapshot?.scrollY;
  browserReturnPending = false;
  if (target !== null && target !== undefined)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (snapshot?.url && pageUrl() !== snapshot.url) return;
      window.scrollTo(0, anchorScroll(snapshot,app,window.scrollY) ?? target);
    }));
}
let stopHomeBannerPreview;

function render(){
  analytics.beforeRender?.();
  stopHomeBannerPreview?.();
  stopHomeBannerPreview=undefined;
  const {path}=route();
  const paymentResult = ['/checkout/confirmation','/checkout/status','/checkout/payment-error'].includes(path);
  if (!paymentResult || path === '/checkout/payment-error') checkout.stopPaymentReturn();
  const consentAnchor = path === '/cart' || /^\/checkout(?:\/|$)/.test(path) ? app : toastElement;
  if (paymentResult && analyticsConsent) {
    if (app.nextElementSibling !== analyticsConsent) app.after(analyticsConsent);
  } else if (analyticsConsent && consentAnchor && analyticsConsent.nextElementSibling !== consentAnchor)
    consentAnchor.before(analyticsConsent);
  if (catalogUnavailable && !hasRouteHash() && app.hasAttribute('data-server-content')) return;
  if(catalogLoading && !(path === '/journal' || path.startsWith('/journal/'))){
    if(path==='/'&&app.querySelector('[data-home-initial]')) return;
    if(!hasRouteHash()&&app.hasAttribute('data-server-content')) return;
    app.removeAttribute('data-server-content');
    app.innerHTML=`<div class="page" role="status">${{ru:'Загружаем каталог',uk:'Завантажуємо каталог',en: "Loading Catalogue", es:'Cargando catálogo'}[locale()] || 'Загружаем каталог'}</div>`;
    return;
  }
  let html;if(path==='/pet'||path==='/join'||path.startsWith('/account')||path==='/coupon')html=account.page(path,route().params);else if(path.startsWith('/useful'))html=useful.page(path,route().params);else if(path==='/')html=home();else if(path==='/ofertas'){
    const cards = catalogProducts.flatMap(p => snapshots(p).filter(hasOffer).map(sku => card(p,null,sku))).join('');
    html = catalogUnavailable
      ? '<div class="page"><p class="food-catalog-note">Каталог временно недоступен. Обновите страницу позже.</p></div>'
      : offersPage(cards, locale(), localizedHref('/catalogo'));
  }else if(path==='/catalog')html=catalog();else if(path==='/commercial-storefront')html=commercialStorefront();else if(path==='/pickup')html=pickupPage();else if(path==='/pickup-cart')html=pickupBasketPage({cart:pickupCart,products,language:locale(),money,escape,icon,imageBlock,promo:checkoutPromo(),cancelled:route().params.has('payment')});else if(path==='/pickup-checkout')html=pickupCheckoutPage({cart:pickupCart,products,language:locale(),money,escape,icon,imageBlock,promo:checkoutPromo(),contact:pickupContact,error:pickupError,busy:pickupBusy});else if(path==='/pickup-confirmation')html=pickupConfirmationPage({language:locale(),state:pickupPayment,icon});else if(path==='/gifts'||path==='/gift-boxes'||path==='/gift-boxes-dog')html=giftBoxLanding(products,{pet:path==='/gifts'?'all':path==='/gift-boxes-dog'?'dog':'cat',escape,money,language:locale(),productHref});else if(path==='/active-home')html=activeHomeLanding(giftHelpers);else if(path.startsWith('/picks/'))html=homeShortcutLanding(catalogProducts,path.split('/')[2],{...giftHelpers,language:locale()})||notFound();else if(path.startsWith('/product/'))html=detail(path.split('/')[2]);else if(path==='/availability-request')html=availabilityPage();else if(path==='/cart')html=cartPage();else if(path==='/checkout')html=checkout.page();else if(path==='/checkout/preview')html=checkout.previewPage();else if(path==='/checkout/confirmation')html=checkout.resultPage('accepted',route().params);else if(path==='/checkout/payment-error')html=checkout.resultPage('failed',route().params);else if(path==='/checkout/status')html=checkout.resultPage('status',route().params);else if(path==='/support')html=checkout.servicePage('support',route().params);else if(path==='/returns')html=checkout.servicePage('return',route().params);else if(path==='/favorites')html=favoritePage();else if(path==='/journal')html=journal();else if(path.startsWith('/journal/'))html=article(path.split('/')[2]);else if(path==='/about')html=about();else if(path.startsWith('/info/'))html=info(path.split('/')[2]);else html=notFound();
  const journalEntry = !hasRouteHash() && initialTitle &&
    (path === '/journal' || path.startsWith('/journal/'));
  const reuseJournal = journalEntry && (app.hasAttribute('data-server-content') ||
    app.querySelector('[data-journal-article]') || app.dataset.journalFilter === journalCategory);
  let mounted = reuseJournal;
  if (path === '/' && !hasRouteHash()) mounted = activateHome(app, html);
  if (!mounted && !hasRouteHash() && app.hasAttribute('data-server-content')) {
    if (path.startsWith('/product/')) mounted = enhanceProduct(app, html);
    else if (path === '/catalog' || path.startsWith('/picks/') || path === '/commercial-storefront' || path === '/ofertas')
      mounted = activateListing(app, html);
  }
  if (!mounted) app.innerHTML = html;
  if (path === '/checkout') checkout.updateDestination(app.querySelector('[data-weight-form]'));
  if (path === '/cart') basketController.checkBasketQuantities(app.querySelector('.basket-delivery'));
  if (path === '/checkout' || path === '/checkout/preview')
    basketController.checkBasketQuantities(app.querySelector('[data-checkout-timing]'));
  if (journalEntry) app.dataset.journalFilter = journalCategory;
  else delete app.dataset.journalFilter;
  app.removeAttribute('data-server-content');
  if ((path === '/gifts' && ['#gatos','#perros'].includes(location.hash)) || (path === '/commercial-storefront' && location.hash.startsWith('#cat-food-')))
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  const journalArticle = app.querySelector('[data-journal-article]');
  if (journalArticle && !journalArticle.hasAttribute('data-tools-ready')) {
    journalArticle.setAttribute('data-tools-ready', '');
    mountJournalFeedback(app, locale());
    journalArticle?.parentElement.addEventListener('click', event => {
      const action = event.target.closest('[data-journal-next]')?.dataset.journalNext;
      if (action) trackJournalAction(journalArticle.dataset.journalArticle, 'journal_next_step', action);
      if (journalArticle.dataset.journalArticle === 'cat-neutering' && event.target.closest('[data-journal-profile]')) {
        trackJournalAction('cat-neutering', 'journal_profile_open', 'profile');
      }
    });
    mountJournalCalendar(journalArticle);
  }
  mountJournalArticleTools(journalArticle, (id, variantId) => {
    if (catalogLoading || catalogUnavailable) return null;
    const product = products.find(item => item.id === id);
    const variant = product && resolveVariant(product, variantId);
    if (variant?.id !== variantId) return null;
    const price = storefrontPrice(variant);
    const source = variant.image || product.image;
    return {
      price: price === null ? translate('Цена уточняется') : money(price),
      offerPercent: variant.offerPercent, regularPrice: hasOffer(variant) ? money(variant.regularPriceCents/100) : null,
      image: typeof source === 'string' ? source : source?.src,
      orderable: canBuy(variant)
    };
  });
  if(path.startsWith('/product/'))void loadProductReviews(app,locale());if(path==='/availability-request')app.querySelector('.availability-request-dialog')?.focus({preventScroll:true});
  if (initialTitle && (!hasRouteHash() || (path === '/catalog' && activeCategory(route().params)))) {
    if (document.title !== initialTitle) document.title = initialTitle;
  } else {
    document.title=`${(path.startsWith('/account') && account.store.activePet() ? 'Кабинет ' + account.store.activePet().name : null) || ({'/useful':'Полезное','/useful/clinics':'Ветклиники Валенсии','/useful/travel':'В дорогу вместе','/account':'Кабинет с хвостиком','/coupon':'Купон на 10%','/join':'Знакомство с питомцем','/pet':'Профиль питомца','/':'Хорошая жизнь с хвостиком','/catalog':'Каталог','/pickup':'Доступно к самовывозу','/pickup-cart':'Корзина самовывоза','/pickup-checkout':'Оформление самовывоза','/pickup-confirmation':'Заказ самовывоза','/gifts':'Подарочные наборы','/gift-boxes-dog':'CatManDog · Gift Box','/gift-boxes':'Подарочные домики CatManDog','/active-home':'Дом для активного кота','/picks/cat':'Подборка для кошек','/picks/dog':'Подборка для собак','/cart':'Корзина','/checkout':'Оформление заказа','/checkout/preview':'Проверка заказа','/checkout/confirmation':'Подтверждение заказа','/checkout/payment-error':'Ошибка оплаты','/checkout/status':'Статус заказа','/support':'Помощь с заказом','/returns':'Возврат','/availability-request':'Сообщить о поступлении','/journal':'Журнал','/favorites':'Избранное','/about':'О нас'})[path]||'Для хорошей жизни'} · CatManDog`;if(path.startsWith('/product/')){const id=path.split('/')[2];const product=products.find(item=>item.id===id||item.variants?.some(variant=>variant.id===id));if(product)document.title=`${product.localized?.[locale()]?.name||product.name} · CatManDog`;}document.title = locale()==='ru' ? document.title : translate(document.title.split(' · CatManDog')[0])+' · CatManDog';
  if(path==='/journal'||path.startsWith('/journal/')){
    const currentArticle = displayArticles.find(item => item.id === path.split('/')[2]);
    document.title = `${currentArticle?.seo?.title || currentArticle?.title || journalCopy(locale()).title} | CatManDog`;
  }
  if (path === '/commercial-storefront')
    document.title = (catFoodPage(pathname, locale()) || commercialFoodPage(pathname, locale()) || accessoryPage(pathname, locale())).title;
  if (path === '/') document.title = homeSeoCopy[locale()].title;
  if(path==='/ofertas')document.title=offerSeo[locale()][0]+' · CatManDog';
  if(path==='/pickup')document.title=`${{en: "Available for collection", es:'Disponible para recogida',ru:'Доступно к самовывозу',uk:'Доступно для самовивозу'}[locale()]||'Доступно к самовывозу'} · CatManDog`;if(path==='/pickup-cart'||path==='/pickup-checkout')document.title=`${(pickupCopy[locale()]||pickupCopy.es)[path==='/pickup-cart'?'cart':'checkout']} · CatManDog`;const categoryPage=!hasRouteHash()?seoCategoryForPath(pathname):null;if(categoryPage&&locale()==='es')document.title=`${categoryPage.title} · CatManDog`;const productPage=!hasRouteHash()?seoProductForPath(pathname):null;
  const localizedProductTitle=productPage?.localizedTitles?.[locale()];
  if(localizedProductTitle)document.title=`${localizedProductTitle} | CatManDog`;
  if(productPage?.title && locale()==="es")document.title=`${productPage.title} · CatManDog`;const pickPage=!hasRouteHash()?seoPickForPath(pathname):null;if(pickPage&&locale()==='es')document.title=`${pickPage.title} · CatManDog`;
  }
  document.querySelector('nav').classList.remove('open');document.querySelector('#mobile-toggle').setAttribute('aria-expanded','false');const currentNavHrefs={'/catalog':['/catalogo','/#/catalog','#/catalog'],'/pickup':['/recogida','#/pickup'],'/picks/cat':['/selecciones/gatos','#/picks/cat'],'/picks/dog':['/selecciones/perros','#/picks/dog'],'/journal':[journalHref()]}[path]||[location.hash];document.querySelectorAll('.header nav a').forEach(a=>a.setAttribute('aria-current',currentNavHrefs.some(href=>localizedHref(href)===a.getAttribute('href'))?'page':'false'));updateHeader();account.afterRender();analytics.pageView();announceView();restoreProductReturnScroll();restoreQuickBasket();
  stopHomeBannerPreview=mountDeals(app.querySelector('.home-deals'));
}
function setParam(key,value){
  if (key === 'pet') rememberBrowsingPet(value);
  analytics.track?.(key==='shown'?'more':'filter',{detail:key});const {params}=route();params.delete('shown');
  if (key === 'pet' && value && params.has('category') &&
      !catalogCategories(catalogProducts, categories, value).includes(params.get('category'))) params.delete('category');
  if(key==='category'||key==='pet'){['foodType','brand','group','feature','maxPrice'].forEach(name=>params.delete(name));}value?params.set(key,value):params.delete(key);location.hash=`/catalog${params.size?'?'+params.toString():''}`;}
function add(id,size,qty=1,config,variantId){
  const p=products.find(p=>p.id===id);if(!p)return;
  if(hasVariants(p)&&!variantId){if(p.variants.length>1){location.assign(productHref(id));return;}variantId=resolveVariant(p).id;}
  const selected=resolveVariant(p,variantId);if(!canBuy(selected)){notify('Цена или наличие выбранного варианта уточняются');return;}
  const configuration=p.giftBoxType ? { options:config, label:p.localized.es.cartLabel } :
    atelierHasOptions(p.id)?atelierSelection(p.id,detailOptions):null;
  size=configuration?.label||selected.label||size||selected.sizes[0];
  const next={id:p.id,productId:p.id,variantId:hasVariants(p)?selected.id:p.giftBoxType?p.id:null,size,qty,...(hasVariants(p)?{variantLabel:selected.label}:{}),...(configuration?{configuration:configuration.options}:{})};
  if(hasVariants(p))cart=cart.filter(item=>!(item.productId===p.id&&item.needsVariantSelection));
  const item=cart.find(x=>sameCartSku(x,next)&&(!p.giftBoxType||sameCartConfiguration(p.id,x.configuration,next.configuration)));
  const beforeQty=item?.qty||0;
  if(exceedsOffer(selected,beforeQty+qty))return false;
  if(beforeQty+qty>99){notify(quantityLimitMessage(beforeQty,locale()));return false;}
  if(item)item.qty+=qty;else cart.push(next);
  lastCartAddition={item:next,beforeQty,afterQty:item?.qty||next.qty};
  persist();
  announceCommerce('add_to_cart', [analyticsItem(p, selected, qty)],
    route().path.startsWith('/journal/') ? { item_list_id: 'journal-' + route().path.split('/')[2] } : route().path==='/' ? {item_list_id:'home'} : {});
  notify('Товар добавлен в корзину',{cartAction:true});
}
function undoCartAddition(){
  const addition=lastCartAddition;
  if(!addition)return;
  const index=cart.findIndex(item=>sameCartSku(item,addition.item)&&sameCartConfiguration(addition.item.productId,item.configuration,addition.item.configuration));
  if(index<0||cart[index].qty!==addition.afterQty){hideToast();notify('Корзина уже изменилась');return;}
  if(addition.beforeQty)cart[index].qty=addition.beforeQty;else cart.splice(index,1);
  hideToast();persist();if(route().path==='/cart')render();notify('Добавление отменено');
}
function selectVariant(variantId){const id=route().path.split('/')[2];const p=products.find(p=>p.id===id)||products.find(p=>hasVariants(p)&&p.variants.some(v=>v.id===id));if(!p||!p.variants?.some(v=>v.id===variantId))return;analytics.track?.('variant',{sku:variantId});const href=variantHref(location.href,variantId);if(href!==location.pathname+location.search+location.hash)history.replaceState(history.state,'',href);selectedVariantId=variantId;saveQuantity(variantId,detailQuantity);const y=scrollY;app.innerHTML=detail(p.id,true);void loadProductReviews(app,locale());scrollTo(0,y);document.querySelector(`[data-variant="${CSS.escape(variantId)}"]`)?.focus({preventScroll:true});}
app.addEventListener('click',event=>{const link=event.target.closest('a[data-variant]');if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();selectVariant(link.dataset.variant);});
function refreshGiftBox(focusSelector){
  const id=app.querySelector('[data-giftbox-id]')?.dataset.giftboxId;
  if(!id)return;
  const y=scrollY;
  app.innerHTML=detail(id,true);
  void loadProductReviews(app,locale());
  scrollTo(0,y);
  if(focusSelector)app.querySelector(focusSelector)?.focus({preventScroll:true});
}
app.addEventListener('click',event=>{
  const photo=event.target.closest('button[data-giftbox-photo]');
  if(!photo||!giftBoxState)return;
  const index=Number(photo.dataset.giftboxPhoto);
  if(!Number.isInteger(index)||index<0)return;
  giftBoxState.photoIndex=index;
  refreshGiftBox(`[data-giftbox-photo="${index}"]`);
});
app.addEventListener('click',event=>{
  const buy=event.target.closest('button[data-giftbox-buy]');
  if(buy&&giftBoxState){
    const id=buy.dataset.giftboxBuy;
    const configuration=giftBoxState.snack
      ? {snack:giftBoxState.snack,meal:giftBoxState.meal,toy:giftBoxState.toy}
      : giftBoxState.type==='churu_only'
      ? {tuna:giftBoxState.tuna,chicken:giftBoxState.chicken,cheese:giftBoxState.cheese,scallop:giftBoxState.scallop,toy:giftBoxState.toy}
      : {churu:giftBoxState.churu,wetOne:giftBoxState.wetOne,wetTwo:giftBoxState.wetTwo,toy:giftBoxState.toy};
    try{giftBoxSelection(id,configuration);add(id,null,1,configuration,id);}
    catch(error){notify(error.message);}
    return;
  }
  const edit=event.target.closest('button[data-giftbox-edit]');
  const choice=event.target.closest('button[data-giftbox-choice]');
  const count=event.target.closest('button[data-giftbox-count]');
  const preset=event.target.closest('button[data-giftbox-preset]');
  if(!giftBoxState||(!edit&&!choice&&!count&&!preset))return;
  if(edit){
    const field=edit.dataset.giftboxEdit;
    giftBoxState=normalizeGiftBoxState(giftBoxState.type,{...giftBoxState,editField:giftBoxState.editField===field?'':field});
    refreshGiftBox(`[data-giftbox-edit="${field}"]`);
    return;
  }
  if(choice){
    const field=choice.dataset.giftboxChoice;
    const value=choice.dataset.giftboxValue;
    if(field.startsWith('flavor-')){
      giftBoxState=replaceGiftBoxFlavor(giftBoxState,field.slice(7),value);
      refreshGiftBox(`[data-giftbox-edit="flavor-${value}"]`);
      return;
    }
    giftBoxState=normalizeGiftBoxState(giftBoxState.type,{...giftBoxState,[field]:value,editField:''});
    refreshGiftBox(`[data-giftbox-edit="${field}"]`);
    return;
  }
  if(preset){
    const flavor=preset.dataset.giftboxPreset;
    if(!['tuna','chicken','cheese','scallop'].includes(flavor))return;
    giftBoxState=normalizeGiftBoxState('churu_only',{...giftBoxState,tuna:0,chicken:0,cheese:0,scallop:0,[flavor]:12,editField:'flavors'});
    refreshGiftBox(`[data-giftbox-preset="${flavor}"]`);
    return;
  }
  const flavor=count.dataset.giftboxCount;
  const delta=Number(count.dataset.giftboxDelta);
  const next=Math.max(0,Math.min(12,giftBoxState[flavor]+delta));
  giftBoxState=normalizeGiftBoxState(giftBoxState.type,{...giftBoxState,[flavor]:next});
  refreshGiftBox(`[data-giftbox-count="${flavor}"][data-giftbox-delta="${delta}"]`);
});
app.addEventListener('click',event=>{const link=event.target.closest('a[href^="#/account/"]');if(link)checkout.capture(link.closest('[data-checkout-form]'));});
app.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.hasAttribute('data-atelier-swatch')){const [name,value]=button.dataset.atelierSwatch.split(':');const select=button.closest('.atelier-options')?.querySelector(`[data-atelier-option="${name}"]`);if(select&&[...select.options].some(option=>option.value===value)){select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));}return;}if(button.hasAttribute('data-gallery-index')){const gallery=button.closest('.product-gallery');const img=gallery?.querySelector('[data-gallery-main] img');if(img){analytics.track?.('image',{qty:Number(button.dataset.galleryIndex)+1});img.src=button.dataset.gallerySrc;img.alt=button.dataset.galleryAlt;const reference=button.dataset.galleryReference==='true';gallery.querySelector('[data-gallery-main]').classList.toggle('product-gallery-reference',reference);if(gallery.dataset.supplierMain==='true'){const wrapper=gallery.querySelector('[data-gallery-main] .real-product-image');wrapper?.classList.toggle('supplier-product-image',reference);wrapper?.classList.toggle('editorial-product-image',!reference);}gallery.querySelector('[data-gallery-caption-display]').textContent=button.dataset.galleryCaption;gallery.querySelectorAll('[data-gallery-index]').forEach(item=>{item.classList.toggle('active',item===button);item.setAttribute('aria-pressed',String(item===button));});}return;}account.click(button);useful.click(button);if(button.hasAttribute('data-configure'))location.assign(productHref(button.dataset.configure));if(button.hasAttribute('data-add'))add(button.dataset.add);if(button.hasAttribute('data-add-variant'))add(button.dataset.productId,null,1,undefined,button.dataset.addVariant);if(button.hasAttribute('data-buy')){if(route().params.get('pickup')==='1'){if(addPickup(button.dataset.buy,selectedVariantId,detailQuantity))location.hash='/pickup-cart';}else add(button.dataset.buy,selectedSize,detailQuantity,undefined,selectedVariantId);}if(button.hasAttribute('data-variant'))selectVariant(button.dataset.variant);if(button.hasAttribute('data-favorite')){const id=button.dataset.favorite;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];analytics.track?.(favorites.includes(id)?'favorite':'unfavorite',{sku:analyticsItem(products.find(p=>p.id===id))?.item_id||id});persist();if(route().path==='/favorites'){render();return;}document.querySelectorAll(`[data-favorite="${id}"]`).forEach(b=>{b.classList.toggle('selected',favorites.includes(id));b.setAttribute('aria-pressed',String(favorites.includes(id)));b.setAttribute('aria-label',`${favorites.includes(id)?'Убрать из избранного':'В избранное'}: ${products.find(p=>p.id===id).name}`);});notify(favorites.includes(id)?'Сохранено в избранном':'Удалено из избранного');}if(button.hasAttribute('data-food-type'))setParam('foodType',button.dataset.foodType);if(button.hasAttribute('data-pet'))setParam('pet',button.dataset.pet);if(button.hasAttribute('data-category'))setParam('category',button.dataset.category);if(button.hasAttribute('data-reset')){priceLimit=catalogPriceMax;const pet=route().params.get('pet');location.hash=pet?'/catalog?'+new URLSearchParams({pet}):'/catalog';render();}if(button.hasAttribute('data-size')){selectedSize=button.dataset.size;document.querySelectorAll('[data-size]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});}if(button.hasAttribute('data-detail-qty')){detailQuantity=Math.max(1,Math.min(99,detailQuantity+Number(button.dataset.detailQty)));const quantity=document.querySelector('#detail-qty');quantity.textContent=detailQuantity;
saveQuantity(selectedVariantId || quantity.closest('.buy-row').querySelector('[data-buy]')?.dataset.buy,detailQuantity);refreshDelivery(document,locale());}if(button.hasAttribute('data-cart-qty')){const i=Number(button.dataset.cartQty);if(Number(button.dataset.delta)>0&&exceedsOffer(cartSku(cart[i],products),cart[i].qty+Number(button.dataset.delta)))return;cart[i].qty+=Number(button.dataset.delta);analytics.track?.(cart[i].qty<1?'remove_from_cart':'quantity',{sku:cartCommerceItems([cart[i]])[0]?.item_id,qty:Math.min(99,cart[i].qty)});if(cart[i].qty<1)cart.splice(i,1);else cart[i].qty=Math.min(99,cart[i].qty);persist();render();}if(button.hasAttribute('data-remove')){const removed=cart.splice(Number(button.dataset.remove),1)[0];if(removed)announceCommerce('remove_from_cart',cartCommerceItems([removed]));persist();render();notify('Товар удалён из корзины');}if(button.hasAttribute('data-journal-category')){journalCategory=button.dataset.journalCategory;render();}if(button.id==='checkout'&&!button.disabled){checkoutGroup=button.dataset.liveCheckoutGroup==='stock'?'stock':'all';try{sessionStorage.setItem('catmandog-checkout-group',checkoutGroup);}catch{}announceCommerce('begin_checkout',checkoutCart().map(item=>{const product=products.find(p=>p.id===(item.productId||item.id));return analyticsItem(product,cartSku(item,products),item.qty);}));location.hash='/checkout';}});
app.addEventListener('change',event=>{if(event.target.id==='sort')setParam('sort',event.target.value);});
app.addEventListener('input',event=>{
  if(event.target.id!=='price-range') return;
  priceLimit=Number(event.target.value);
  document.querySelector('#price-label').textContent=money(priceLimit);
  const {params}=route();
  const url=new URL(location.href);
  const explicitPrice=params.has('maxPrice');
  const expanded=params.has('shown');
  params.delete('maxPrice');
  params.delete('shown');
  if(explicitPrice || (expanded && url.hash)){
    url.hash=`/catalog${params.size?'?'+params:''}`;
    history.replaceState(null,'',url);
  }else if(expanded){
    url.searchParams.delete('shown');
    history.replaceState(null,'',url);
  }
  const applied=document.querySelector('.catalog-applied');
  if(applied)applied.outerHTML=catalogSelection(params);
  const result=catalogResults(params);
  document.querySelector('#catalog-grid').innerHTML=result.total?result.cards:
    empty('Пока ничего не нашлось','Попробуйте изменить фильтры','Все товары','#/catalog');
  updateCatalogCount(result, params.get('q'));
});
document.querySelector('#account-link').innerHTML=icon('paw');document.querySelector('#search-close').innerHTML=icon('close');document.querySelector('#search-toggle').innerHTML=icon('search')+'<span>Поиск</span>';document.querySelector('#favorites-link').innerHTML=icon('heart');document.querySelector('#mobile-toggle').innerHTML=icon('menu');
document.querySelector('#toast').addEventListener('click',event=>{if(event.target.closest('.toast-undo')){undoCartAddition();return;}if(event.target.closest('.toast-close, .toast-link'))hideToast();});
document.querySelector('#search-toggle').addEventListener('click',()=>{const panel=document.querySelector('#search-form');panel.hidden=!panel.hidden;if(!panel.hidden){document.querySelector('#site-search').focus();searchSuggestions(panel);}else closeSearchSuggestions(panel);});
document.querySelector('#search-close').addEventListener('click',()=>{const panel=document.querySelector('#search-form');panel.hidden=true;closeSearchSuggestions(panel);document.querySelector('#search-toggle').focus();});
document.addEventListener('input',event=>{const input=event.target.closest('[data-search-input]');if(!input)return;const form=input.closest('[data-search-form]');searchSuggestions(form);if(form.dataset.searchForm==='catalog')scheduleCatalogSearch(input);});
document.addEventListener('submit',event=>{const form=event.target.closest('[data-search-form]');if(!form)return;event.preventDefault();const q=form.querySelector('[data-search-input]').value.trim();closeSearchSuggestions(form);clearTimeout(catalogTypingTimer);const gift=giftSearch(q,locale());if(gift){location.assign(localizedHref(gift.href));return;}if(form.dataset.searchForm==='site'){priceLimit=catalogPriceMax;form.hidden=true;location.assign(localizedHref(q?allSearchResults(q):'/catalogo'));}else if(form.dataset.searchForm==='hero'){location.assign(localizedHref(q?allSearchResults(q):'/catalogo'));}else updateCatalogSearch(q);});
document.addEventListener('keydown',event=>{const input=event.target.closest('[data-search-input]');if(input&&event.key==='ArrowDown'){const first=input.closest('[data-search-form]').querySelector('.search-suggestion');if(first){event.preventDefault();first.focus();}}const choice=event.target.closest('.search-suggestion');if(choice&&['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();const options=[...choice.closest('.search-suggestions').querySelectorAll('.search-suggestion')];options[(options.indexOf(choice)+(event.key==='ArrowDown'?1:-1)+options.length)%options.length]?.focus();}});
document.addEventListener('click',event=>{const link=event.target.closest('.hero-catalog-cta');if(!link)return;const destination=document.getElementById(link.hash.slice(1));if(!destination)return;event.preventDefault();destination.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
document.addEventListener('click',event=>{const choice=event.target.closest('.search-suggestion');if(choice){clearTimeout(catalogTypingTimer);closeSearchSuggestions(choice.closest('[data-search-form]'));document.querySelector('#search-form').hidden=true;}else if(!event.target.closest('[data-search-form], #search-toggle'))document.querySelectorAll('[data-search-form]').forEach(closeSearchSuggestions);});
document.querySelector('#mobile-toggle').addEventListener('click',()=>{const open=document.querySelector('nav').classList.toggle('open');document.querySelector('#mobile-toggle').setAttribute('aria-expanded',String(open));});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(route().path==='/availability-request'){const variantId=route().params.get('variant');const product=products.find(item=>snapshots(item).some(variant=>variant.id===variantId));if(product){location.assign(`${productHref(product.id)}?variant=${encodeURIComponent(variantId)}`);return;}}account.escapeChoices();document.querySelector('#search-form').hidden=true;document.querySelectorAll('[data-search-form]').forEach(closeSearchSuggestions);document.querySelector('nav').classList.remove('open');document.querySelector('#mobile-toggle').setAttribute('aria-expanded','false');}});
window.addEventListener('hashchange', event => {
  // Native anchor navigation keeps the current DOM, selection and scroll history.
  if (!hasRouteHash() && !hasRouteHash(new URL(event.oldURL).hash)) return;
  const {path} = route();
  if (path === '/' && quickBasketScroll) restoreQuickBasketOnRender = true;
  if (path === '/pickup-confirmation') {
    pickupPayment = null;
    void checkPickupPayment();
  }
  if (hasRouteHash() && (seoProductForPath(pathname) || seoPickForPath(pathname))) {
    location.replace(localizedHref('/' + location.hash));
    return;
  }
  document.querySelector('#search-form').hidden = true;
  render();
  account.handleLink();
  if (!hasRouteHash() && location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } else window.scrollTo(0,0);
});
const legacyJournal = legacyJournalId(location.hash);
if (legacyJournal) {
  const query = new URLSearchParams(location.search);
  for (const [key, value] of new URLSearchParams(legacyJournal.search)) query.set(key, value);
  location.replace(journalHref(legacyJournal.id) + (query.size ? `?${query}` : ''));
} else render();
account.initialize();
checkout.initialize();
if (['http:','https:'].includes(location.protocol)) {
  fetch('/api/catalog', { credentials: 'same-origin' }).then(response => response.ok ? response.json() : null)
    .then(data => {
      const guard = document.querySelector('meta[name="catalog-snapshot"]');
      if (!validCatalogResponse(data?.variants, {
        productId: !hasRouteHash() && seoProductForPath(pathname)?.id,
        expectedSku: guard?.dataset.sku,
        minimum: Number(guard?.content || 0)
      })) throw new Error('Каталог недоступен');
      if (!applyServerCatalog(products, catalogProducts, data.variants)) throw new Error('Некорректный каталог');
      storefrontRows = data.variants.filter(row => (row.deliveryAvailable || (pathname === catFountainsPath && isCatFountainRequest(row))) && seoProductForId(row.product_id));
      for (const product of catalogProducts) {
        const category = categoryKey(product);
        if (category && !categories.includes(category)) categories.push(category);
      }
      const previousMax = catalogPriceMax;
      catalogPriceMax = Math.max(100, Math.ceil(Math.max(...catalogProducts.map(p => catalogPrice(p).max ?? 0)) / 10) * 10);
      if (priceLimit === previousMax) priceLimit = catalogPriceMax;
      // The boot catalog can omit a size that exists in the live catalog.
      // Re-read the saved SKU before normalizing, so its variant ID survives the reload.
      cart = normalizeCart(read('catmandog-cart',cart), products);
      pickupCart = normalizeCart(read('catmandog-pickup-cart',pickupCart), products);
      catalogLoading = false;
      render();
      if (route().path === '/pickup-confirmation') void checkPickupPayment();
    }).catch(() => {
      catalogUnavailable = true;
      applyServerCatalog(products, catalogProducts, []);
      catalogLoading = false;
      render();
    });
}

app.addEventListener('change',event=>{if(event.target.id==='food-brand')setParam('brand',event.target.value);if(event.target.matches('[data-atelier-option]')){detailOptions={...detailOptions,[event.target.dataset.atelierOption]:event.target.value};const summary=document.querySelector('#atelier-selection-summary');if(summary)summary.textContent=atelierSelection(route().path.split('/')[2],detailOptions).label;document.querySelectorAll('[data-atelier-swatch]').forEach(swatch=>{const [name,value]=swatch.dataset.atelierSwatch.split(':');const active=detailOptions[name]===value;swatch.classList.toggle('selected',active);swatch.setAttribute('aria-pressed',String(active));});}});
app.addEventListener('change',event=>account.change(event.target));
app.addEventListener('click',event=>account.dismissChoices(event.target));

app.addEventListener('submit',event=>{if(event.target.matches('[data-account-form]')){event.preventDefault();account.submit(event.target);}});

app.addEventListener('submit', event => { if(event.target.matches('[data-use-form]')) { event.preventDefault(); useful.submit(event.target); } });
app.addEventListener('change', event => useful.change(event.target));
app.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-pickup-add')) {
    if (addPickup(button.dataset.productId,button.dataset.pickupAdd)) {
      render();
      document.querySelector('.pickup-basket-bar')?.focus();
    }
    return;
  }
  if (button.hasAttribute('data-pickup-qty') || button.hasAttribute('data-pickup-remove')) {
    const index = Number(button.dataset.pickupQty ?? button.dataset.pickupRemove);
    if (!Number.isInteger(index) || !pickupCart[index]) return;
    const previous=pickupCart[index];
    if(Number(button.dataset.delta)>0&&exceedsOffer(cartSku(previous,products),previous.qty+Number(button.dataset.delta)))return;
    const newQty=button.hasAttribute('data-pickup-remove')?0:previous.qty+Number(button.dataset.delta);
    analytics.track?.(newQty<1?'remove_from_cart':'quantity',{sku:previous.variantId||previous.id,qty:Math.min(99,newQty)});
    if (button.hasAttribute('data-pickup-remove')) pickupCart.splice(index,1);
    else {
      pickupCart[index].qty += Number(button.dataset.delta);
      if (pickupCart[index].qty < 1) pickupCart.splice(index,1);
      else pickupCart[index].qty = Math.min(99,pickupCart[index].qty);
    }
    pickupError = '';
    savePickupCart();
    render();
  }
  if (button.hasAttribute('data-pickup-promo')) {
    const form = button.closest('#pickup-checkout-form');
    if (!form) return;
    rememberPickup(form);
    button.disabled = true;
    try {
      await applyTrackedPromo(pickupContact.promoCode.trim());
      pickupError = '';
    } catch (error) { pickupError = error.message || (pickupCopy[locale()] || pickupCopy.es).error; }
    location.hash = '/pickup-checkout';
    render();
    return;
  }
  if (button.hasAttribute('data-pickup-refresh')) void checkPickupPayment();
});
async function checkPickupPayment() {
  const sessionId = route().params.get('session_id');
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId || '')) return;
  try {
    const response = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`, {credentials:'same-origin'});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    pickupPayment = result;
    if (result.paymentStatus === 'paid') {
      const marker = `catmandog-pickup-paid:${sessionId}`;
      if (!sessionStorage.getItem(marker)) {
        for (const paid of result.items || []) {
          const line = pickupCart.find(item => item.productId === paid.productId && item.variantId === paid.variantId);
          if (line) line.qty -= paid.qty;
        }
        pickupCart = pickupCart.filter(item => item.qty > 0);
        savePickupCart();
        if (result.promoApplied) account.couponPaid();
        sessionStorage.setItem(marker,'1');
        writeCheckoutSession('catmandog-pickup-attempt', null);
        writeCheckoutSession(pickupDraftKey, null);
        pickupContact = {};
        localStorage.removeItem('catmandog-pickup-contact');
      }
      void account.refreshOrders();
    }
    if (route().path === '/pickup-confirmation') {
      render();
      if (result.paymentStatus === 'paid') void showCheckoutReview(sessionId, locale());
    }
  } catch {
    pickupPayment = null;
    if (route().path === '/pickup-confirmation') render();
  }
}
app.addEventListener('submit', async event => {
  const form = event.target.closest('#pickup-checkout-form');
  if (!form) return;
  event.preventDefault();
  if (pickupBusy || !validateCheckoutFields(form, locale())) return;
  rememberPickup(form);
  const contact = { name: pickupContact.name.trim(), phone: pickupContact.phone.trim(),
    email: pickupContact.email.trim() };
  pickupBusy = true;
  pickupError = '';
  render();
  const copy = pickupCopy[locale()] || pickupCopy.es;
  try {
    const items = pickupItems();
    if (!items.length || pickupCart.some(item => !cartSku(item,products)?.pickupAvailable))
      throw new Error(copy.unavailable);
    const promo = checkoutPromo();
    const request = async path => {
      const response = await fetch(path,{method:'POST',credentials:'same-origin',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({items,
          delivery:{mode:'pickup'},promoCode:promo?.code || '',
          email:contact.email,phone:contact.phone})});
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || copy.error);
      return result;
    };
    const quote = await request('/api/checkout/quote');
    if (!quote.orderable || quote.items.some(item => item.availability !== 'on_hand'))
      throw new Error(copy.unavailable);
    const discountedCents = basketModel(pickupCart,products,promo).totalCents;
    if (quote.totalCents !== discountedCents || quote.deliveryCents !== 0)
      throw new Error(copy.changed);
    const signature = JSON.stringify([items,contact,promo?.code || '',discountedCents]);
    const attempt = readCheckoutSession('catmandog-pickup-attempt');
    const idempotencyKey = attempt?.signature === signature ? attempt.key : crypto.randomUUID();
    writeCheckoutSession('catmandog-pickup-attempt', { signature, key: idempotencyKey });
    const response = await fetch('/api/checkout/start',{method:'POST',credentials:'same-origin',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({items,delivery:{mode:'pickup'},
        cartId:cartActivity.id(),visitId:analytics.visitId?.(),expectedTotalCents:discountedCents,promoCode:promo?.code || '',idempotencyKey,locale:locale(),...contact})});
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !/^https:\/\/checkout\.stripe\.com\//.test(result.url || ''))
      throw new Error(result.error || copy.error);
    location.assign(result.url);
  } catch (error) {
    const translated = translate(error.message || '');
    pickupError = locale() === 'ru' ? error.message || copy.error
      : translated && translated !== error.message ? translated : copy.error;
    pickupBusy = false;
    render();
  }
});
app.addEventListener('submit', event => {
  if (!event.target.matches('[data-checkout-form], [data-service-form], [data-weight-form]')) return;
  event.preventDefault();
  if (event.target.matches('[data-checkout-form]') && !validateCheckoutFields(event.target, locale())) return;
  checkout.submit(event.target);
});
app.addEventListener('click', event => {
  const button = event.target.closest('[data-request-availability]');
  if (button) location.hash = `/availability-request?variant=${encodeURIComponent(button.dataset.requestAvailability)}`;
});
app.addEventListener('submit', async event => {
  const form = event.target.closest('[data-availability-request]');
  if (!form) return;
  event.preventDefault();
  const variantId = form.dataset.availabilityRequest;
  const values = Object.fromEntries(new FormData(form).entries());
  const button = form.querySelector('[type="submit"]');
  if (!values.email?.trim() && !values.phone?.trim()) {
    form.querySelector('.checkout-error').textContent = locale() === 'en' ? "Enter your email or phone number" : locale() === 'es'
      ? 'Indica tu email o teléfono' : locale() === 'uk'
        ? 'Вкажіть email або телефон' : 'Укажите email или телефон';
    return;
  }
  button.disabled = true;
  try {
    const response = await fetch('/api/availability-requests', { method:'POST', credentials:'same-origin',
      headers:{ 'Content-Type':'application/json' },
      body:JSON.stringify({ variantId, name:values.name, email:values.email, phone:values.phone,
        size:values.size,
        consent:values.consent === 'on', locale:locale() }) });
    const result = await response.json();
    if (!response.ok || !result.accepted) throw new Error(result.error || 'Не удалось отправить запрос');
    availabilityRequestState = { variantId, sent:true, values };
  } catch (error) {
    availabilityRequestState = { variantId, error:error.message, values };
  }
  render();
});
app.addEventListener('change', event => {
  if (event.target.hasAttribute('data-recurring-enable') || event.target.hasAttribute('data-recurring-item') ||
      event.target.hasAttribute('data-recurring-weeks') || event.target.hasAttribute('data-recurring-next-date')) {
    recurringDraft = normalizeRecurringDraft(recurringDraft, cart);
    if (event.target.hasAttribute('data-recurring-enable')) {
      recurringDraft.enabled = event.target.checked;
      if (recurringDraft.enabled && !recurringDraft.items.length)
        recurringDraft.items = cart.map(item => `${item.productId || item.id}|${item.variantId || ''}`);
    }
    if (event.target.hasAttribute('data-recurring-weeks')) recurringDraft.cadenceWeeks = Number(event.target.value);
    if (event.target.hasAttribute('data-recurring-next-date')) recurringDraft.nextDate = event.target.value;
    if (event.target.hasAttribute('data-recurring-item')) {
      const keys = new Set(recurringDraft.items);
      if (event.target.checked) keys.add(event.target.value); else keys.delete(event.target.value);
      recurringDraft.items = [...keys];
    }
    saveRecurringDraft();
    render();
    return;
  }
  if (event.target.name === 'live-delivery-grouping') {
    basketGrouping = event.target.value === 'separate' ? 'separate' : 'together';
    try { localStorage.setItem('catmandog-delivery-grouping', JSON.stringify(basketGrouping)); } catch {}
    render();
    return;
  }
  refreshCheckoutFieldError(event.target, locale());
  if (event.target.form?.id === 'pickup-checkout-form') rememberPickup(event.target.form);
  checkout.change(event.target);
});
function captureCheckoutEdit(target) {
  const form = target.form;
  if (form?.matches('[data-weight-form]')) checkout.updateDestination(form);
  // A region radio fires input before change, while the old address is still displayed.
  if (form?.matches('[data-checkout-form]') && target.name !== 'deliveryRegion') checkout.capture(form);
  if (form?.id === 'pickup-checkout-form') rememberPickup(form);
}
app.addEventListener('input', event => {
  captureCheckoutEdit(event.target);
  refreshCheckoutFieldError(event.target, locale());
  account.input(event.target);
  if (event.target.closest('[data-service-form]')) checkout.invalidateService();
});
app.addEventListener('change', event => { if (event.target.closest('[data-service-form]')) checkout.invalidateService(); });
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  const path = route().path;
  if (path === '/pickup-checkout') pickupBusy = false;
  if (path === '/checkout/preview' || path === '/pickup-checkout') render();
});
app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) checkout.click(button);
});
app.addEventListener('click',async event=>{
  const deal=event.target.closest('[data-deal]');
  if(deal) {
    const row=storefrontRows.find(r=>r.variant_id===deal.dataset.deal);
    const product=products.find(p=>p.id===row?.product_id);
    if(product) announceCommerce('select_item',[analyticsItem(product,resolveVariant(product,row.variant_id))],{item_list_id:'home_deals'});
  }
  const productLink=event.target.closest('.product-card-open');
  if(productLink){
    const id=productLink.dataset.productId;
    const product=products.find(item=>item.id===id);
    if(product)announceCommerce('select_item',[analyticsItem(product)],{item_list_id:route().params.get('group')||route().params.get('pet')||'home'});
  }
  const jump=event.target.closest('[data-article-jump]');
  if(jump){document.getElementById(jump.dataset.articleJump)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return;}
  const share=event.target.closest('[data-article-share]');
  if(!share)return;
  const selected=displayArticles.find(item=>item.id===share.dataset.articleId);
  if(!selected)return;
  if(!['http:','https:'].includes(location.protocol)||['localhost','127.0.0.1'].includes(location.hostname)){notify('Ссылки для публикации появятся после запуска сайта');return;}
  const articleUrl=new URL(journalHref(selected.id),location.origin+'/').toString();
  if(share.dataset.articleShare==='telegram')window.open(`https://t.me/share/url?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(selected.title)}`,'_blank','noopener,noreferrer');
  if(share.dataset.articleShare==='whatsapp')window.open(`https://wa.me/?text=${encodeURIComponent(`${selected.title} ${articleUrl}`)}`,'_blank','noopener,noreferrer');
  if(share.dataset.articleShare==='copy'){
    try{await navigator.clipboard.writeText(articleUrl);notify('Ссылка скопирована');}
    catch{notify('Не удалось скопировать ссылку');}
  }
});

async function applyTrackedPromo(code){
  try {
    const result=await account.applyPromo(code);
    analytics.track?.('coupon');
    return result;
  } catch(error) {
    analytics.track?.('coupon_error');
    throw error;
  }
}

// Keep open tabs current across 17:00, midnight and browser sleep.
function syncDeliveryClock() {
  if (document.hidden) return;
  refreshDelivery(document, locale());
  const timing = document.querySelector('[data-checkout-timing]');
  if (timing && timing.dataset.cutoff !== String(afterLocalCutoff(new Date()))) checkout.refreshEstimate(timing);
  const delivery = document.querySelector('.basket-delivery');
  if (delivery && delivery.dataset.cutoff !== String(afterLocalCutoff(new Date()))) render();
}
function scheduleDeliveryClock() {
  syncDeliveryClock();
  setTimeout(scheduleDeliveryClock, 60000 - Date.now() % 60000);
}
document.addEventListener('visibilitychange',syncDeliveryClock);
window.addEventListener('pageshow',syncDeliveryClock);
scheduleDeliveryClock();
