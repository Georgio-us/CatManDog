import { journalPath, journalRoute, legacyJournalId } from './journal-routes.js';
import { duvoDogAccessoryText } from './duvo-dog-accessories.js';
import { es, esPatterns } from './locales/es.js?v=all-spain-final-20261128';
import { esProductText } from './locales/product-es.js?v=litter-photos-20261121';
import { esDetails } from './locales/details-es.js?v=open-seo-audit-20261125';
import { uk, ukPatterns } from './locales/uk.js?v=home-mobile-contrast-20261127';
import { ukExtra } from './locales/uk-extra.js?v=all-spain-final-20261128';
import { ukProductNames } from './locales/uk-product-names.js?v=rc-energy-4300-20261210';
import { ukProductCopy } from './locales/uk-product-copy.js?v=litter-photos-20261121';
import { ukDetails } from './locales/uk-details.js?v=open-seo-audit-20261125';
import { churuFormatsEs, churuFormatsUk } from './locales/churu-formats.js';
import { churuDogEs, churuDogUk } from './locales/churu-dog.js';
import { isStorefrontPage, storefrontHref, storefrontLanguage, storefrontLanguages, storefrontNavigationHref, storefrontRoute } from './storefront-language-routes.js';
import { deliveryStatusEs, deliveryStatusUk } from './locales/delivery-status.js?v=all-spain-final-20261128';
import { yaguExpansionEs, yaguExpansionUk } from './locales/yagu-expansion.js?v=dog-activity-20261116';
import { yaguToyExpansionEs, yaguToyExpansionUk } from './locales/yagu-toy-expansion.js';
import { yaguBasketEs, yaguBasketUk } from './locales/yagu-basket.js?v=language-routes-20261120';
import { yaguChewTestEs, yaguChewTestUk } from './locales/yagu-chew-test.js?v=20261113';
import { editorialEs, editorialUk } from './locales/editorial-translations.js?v=rc-energy-4300-20261210';
import { shellTranslations } from './shell-translations.js?v=language-routes-20261120';
import { checkoutLaunchEs, checkoutLaunchUk } from './locales/checkout-launch.js?v=language-routes-3-20261120';
import { recurringEs, recurringUk, recurringPatternsEs, recurringPatternsUk } from './locales/recurring.js';
import { catsAtelierEs, catsAtelierUk } from './locales/cats-atelier.js?v=atelier-long-copy-20261121';
import { marketEs, marketUk } from './locales/market-products.js';
import { couponEs, couponUk } from './locales/coupon.js?v=all-spain-final-20261128';

const storageKey = 'catmandog-language';
const activeLanguageKey = 'catmandog-active-language';
const saved = (() => { try { return localStorage.getItem(storageKey); } catch { return null; } })();
const active = (() => { try { return sessionStorage.getItem(activeLanguageKey); } catch { return null; } })();
const referred = (() => {
  try {
    const source = new URL(document.referrer);
    if (source.origin === location.origin && isStorefrontPage(storefrontRoute(source.pathname).pathname))
      return storefrontLanguage(source.pathname, source.hash, saved);
  } catch { /* No same-origin referrer */ }
  return null;
})();
const currentJournal = journalRoute(globalThis.location?.pathname);
const explicit = new URLSearchParams(globalThis.location?.search).get('lang');
const language = storefrontLanguage(globalThis.location?.pathname || '', globalThis.location?.hash || '', saved, active ?? referred, explicit);
// The browser navigates to a new document on language change. SSR serves all
// languages in the same process, so it always needs the English dictionary.
const translateEnglish = typeof window === 'undefined' || language === 'en'
  ? (await import('./locales/english.js')).translateEnglish
  : null;
const translatedNodes = new WeakMap();
const translatedAttributes = new WeakMap();
const attributes = ['aria-label', 'title', 'placeholder', 'alt'];
const shellSource = new Map();
for (const [russian, spanish] of Object.entries(shellTranslations)) {
  if (!shellSource.has(spanish)) shellSource.set(spanish, russian);
}
const shellSourceEntries = [...shellSource].sort((a, b) => b[0].length - a[0].length);

export function restoreShellText(value) {
  return shellSourceEntries.reduce((text, [spanish, russian]) => text.replaceAll(spanish, russian), value);
}

function restoreSeoShell() {
  if (language === 'es' || document.documentElement.lang === language) return;
  for (const root of document.querySelectorAll('.announcement, .header, #search-form, .footer')) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node = root;
    do {
      if (node.nodeType === Node.TEXT_NODE) node.nodeValue = restoreShellText(node.nodeValue);
      else if (node.nodeType === Node.ELEMENT_NODE) {
        for (const name of attributes) {
          const value = node.getAttribute(name);
          if (value !== null) node.setAttribute(name, restoreShellText(value));
        }
      }
      node = walker.nextNode();
    } while (node);
  }
  const journal = document.querySelector('.footer a[href="/revista"]');
  if (journal?.textContent.trim() === 'Журнал') journal.textContent = 'Полезный журнал';
}

export const locale = () => language;
export const intlLocale = (locale = language) => ({ es: 'es-ES', ru: 'ru-RU', uk: 'uk-UA', en: 'en-GB' })[locale];
function saveLanguage(value) {
  try { localStorage.setItem(storageKey, value); } catch { /* Private browsing */ }
  try { sessionStorage.setItem(activeLanguageKey, value); } catch { /* Private browsing */ }
}

export function setLocale(value) {
  if (!storefrontLanguages.includes(value)) return;
  saveLanguage(value);

  const journal = journalRoute(location.pathname) ?? legacyJournalId(location.hash);
  if (journal) {
    const query = new URLSearchParams(location.search);
    for (const [key, parameter] of new URLSearchParams(journal.search)) query.set(key, parameter);
    location.assign(journalPath(value, journal.id) + (query.size ? `?${query}` : ''));
    return;
  }

  const { pathname } = storefrontRoute(location.pathname);
  const hash = (location.hash || '').match(/^#\/(catalog|picks\/(cat|dog))(\?.*)?$/u);
  if (hash) {
    const path = hash[1] === 'catalog' ? '/catalogo'
      : hash[2] === 'cat' ? '/selecciones/gatos' : '/selecciones/perros';
    const query = new URLSearchParams(location.search);
    for (const [key, parameter] of new URLSearchParams(hash[3])) query.set(key, parameter);
    location.assign(storefrontHref(path + (query.size ? `?${query}` : ''), value));
    return;
  }
  if (isStorefrontPage(pathname)) {
    const query = new URLSearchParams(location.search);
    if (location.hash?.startsWith('#/') && query.has('lang')) query.set('lang', value);
    const search = query.size ? `?${query}` : '';
    location.assign(storefrontHref(pathname + search + (location.hash || ''), value));
    return;
  }
  location.reload();
}

export const translate = value => translateFor(value, language);

export function translateFor(value, language, strict = false) {
  if (language === 'en') return translateEnglish(value);
  if (language === 'ru' || typeof value !== 'string' ||
      (!/[А-Яа-яЁё]/.test(value) && !editorialEs[value] && !editorialUk[value] && !duvoDogAccessoryText[language]?.[value])) return value;
  const whitespace = value.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const source = whitespace?.[2] ?? value;
  let result = duvoDogAccessoryText[language]?.[source] ?? (language === 'uk'
    ? marketUk[source] ?? couponUk[source] ?? catsAtelierUk[source] ?? recurringUk[source] ?? checkoutLaunchUk[source] ?? editorialUk[source] ?? churuDogUk[source] ?? yaguToyExpansionUk[source] ?? yaguChewTestUk[source] ?? yaguBasketUk[source] ?? yaguExpansionUk[source] ?? deliveryStatusUk[source] ?? uk[source] ?? ukExtra[source] ?? churuFormatsUk[source] ?? ukProductNames[source] ?? ukProductCopy(source) ?? ukDetails[source] ?? (strict ? undefined : esProductText[source] ?? esDetails[source])
    : marketEs[source] ?? couponEs[source] ?? catsAtelierEs[source] ?? recurringEs[source] ?? checkoutLaunchEs[source] ?? editorialEs[source] ?? churuDogEs[source] ?? yaguToyExpansionEs[source] ?? yaguChewTestEs[source] ?? yaguBasketEs[source] ?? yaguExpansionEs[source] ?? deliveryStatusEs[source] ?? es[source] ?? churuFormatsEs[source] ?? esProductText[source] ?? esDetails[source] ?? shellTranslations[source]);
  if (result === undefined) {
    const promoLabel = source.match(/^Промокод ([A-Z0-9_-]+)$/u);
    if (promoLabel) result = `${language === 'uk' ? 'Промокод' : 'Código promocional'} ${promoLabel[1]}`;
  }
  if (result === undefined) {
    result = source;
    for (const [pattern, replacement] of language === 'uk' ? [...recurringPatternsUk, ...ukPatterns] : [...recurringPatternsEs, ...esPatterns]) {
      if (pattern.test(result)) result = result.replace(pattern, replacement);
    }
    // Action labels contain a product name after the colon. Translate that
    // name separately while keeping the label's original internal value.
    const action = result.match(/^([^:]+: )(.+)$/u);
    if (action && /[А-Яа-яЁё]/u.test(action[2])) {
      const name = translateFor(action[2], language, strict);
      if (name !== action[2]) result = action[1] + name;
    }
    if (/[А-Яа-яЁё]/u.test(result) && result.includes(', ')) {
      result = result.split(', ').map(part => translateFor(part, language, strict)).join(', ');
    }
    if (/[А-Яа-яЁё]/u.test(result) && result.includes(' · ')) {
      result = result.split(' · ').map(part => translateFor(part, language, strict)).join(' · ');
    }
    if (/[А-Яа-яЁё]/u.test(result) && result.includes(' - ')) {
      result = result.split(' - ').map(part => translateFor(part, language, strict)).join(' - ');
    }
  }
  if (language === 'es') result = result.replace(/(^|[\s×/·-])(\d+(?:,\d+)?)\s*(кг|г|см|мл|л|шт)(?=$|[\s×/·-])/gu,
    (_, before, amount, unit) => `${before}${amount} ${{ кг: 'kg', г: 'g', см: 'cm', мл: 'ml', л: 'l', шт: 'uds.' }[unit]}`);
  if (language === 'uk') result = result.replace(/(^|[\s×/·-])(\d+(?:,\d+)?)\s*(кг|г|см|мл|л|шт)(?=$|[\s×/·-])/gu,
    (_, before, amount, unit) => `${before}${amount} ${{ кг: 'кг', г: 'г', см: 'см', мл: 'мл', л: 'л', шт: 'шт.' }[unit]}`);
  return `${whitespace?.[1] ?? ''}${result}${whitespace?.[3] ?? ''}`;
}

function textNode(node) {
  const current = node.nodeValue;
  const previous = translatedNodes.get(node);
  const source = previous && previous.output === current ? previous.source : current;
  const output = translate(source);
  translatedNodes.set(node, { source, output });
  if (output !== current) node.nodeValue = output;
}

function elementAttributes(element) {
  if (element.tagName === 'A' && !element.hasAttribute('hreflang')) {
    const href = element.getAttribute('href');
    if (href) {
      const localized = storefrontNavigationHref(href, language);
      if (localized !== href) element.setAttribute('href', localized);
    }
  }
  if (language === 'ru' || element.closest('[data-no-translate]')) return;
  // An <option> without an explicit value otherwise changes its form value
  // when its visible Russian label is translated.
  if (element.tagName === 'OPTION' && !element.hasAttribute('value')) {
    element.setAttribute('value', element.textContent.trim());
  }
  const previous = translatedAttributes.get(element) || {};
  for (const name of attributes) {
    const current = element.getAttribute(name);
    if (current === null) continue;
    const stored = previous[name];
    const source = stored && stored.output === current ? stored.source : current;
    const output = translate(source);
    previous[name] = { source, output };
    if (output !== current) element.setAttribute(name, output);
  }
  translatedAttributes.set(element, previous);
}

function translateText(node) {
  if (language !== 'ru' && !node.parentElement?.closest('script, style, [data-no-translate]')) textNode(node);
}

function translateTree(root) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    translateText(root);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE || root.matches('script, style')) return;
  elementAttributes(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === Node.TEXT_NODE) translateText(node);
    else if (!node.matches('script, style')) elementAttributes(node);
  }
}

export function installLocale() {
  try { sessionStorage.setItem(activeLanguageKey, language); } catch { /* Private browsing */ }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-storefront-language]');
    const choice = link?.dataset.storefrontLanguage;
    if (!storefrontLanguages.includes(choice) || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    saveLanguage(choice);
  });
  restoreSeoShell();
  document.documentElement.lang = language;
  if (language !== 'ru' && !currentJournal) {
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = translate(description.content);
  }
  const switcher = document.querySelector('#language-switcher');
  if (switcher) {
    const trigger = switcher.querySelector('.language-trigger');
    const options = switcher.querySelector('.language-options');
    const names = { es: 'Español', ru: 'Русский', uk: 'Українська', en: 'English' };
    const shortNames = { es: 'ES', ru: 'RU', uk: 'УКР', en: 'EN' };
    const accessibleLabels = {
      en: 'Choose language. Current language: English',
      es: `Elegir idioma. Actual: ${names[language]}`,
      ru: `Выбрать язык. Сейчас: ${names[language]}`,
      uk: `Обрати мову. Зараз: ${names[language]}`
    };
    const groupLabels = { es: 'Idioma del sitio', ru: 'Язык сайта', uk: 'Мова сайту', en: 'Site language' };
    trigger.querySelector('[data-current-language]').textContent = shortNames[language];
    trigger.setAttribute('aria-label', accessibleLabels[language]);
    options.setAttribute('aria-label', groupLabels[language]);
    const close = () => {
      options.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    };
    trigger.addEventListener('click', () => {
      const open = options.hidden;
      options.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      if (open) options.querySelector('[aria-pressed="true"]')?.focus();
    });
    for (const button of switcher.querySelectorAll('[data-locale]')) {
      const active = button.dataset.locale === language;
      button.setAttribute('aria-pressed', String(active));
      button.addEventListener('click', () => {
        close();
        if (!active) setLocale(button.dataset.locale);
        else trigger.focus();
      });
    }
    document.addEventListener('pointerdown', event => {
      if (!switcher.contains(event.target)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || options.hidden) return;
      close();
      trigger.focus();
    });
  }
  translateTree(document.body);
  const observer = new MutationObserver(changes => {
    for (const change of changes) {
      if (change.type === 'characterData') translateTree(change.target);
      else if (change.type === 'attributes') elementAttributes(change.target);
      else for (const node of change.addedNodes) translateTree(node);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...attributes, 'href'] });
}
