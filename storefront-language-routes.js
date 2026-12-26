import { journalPath, journalRoute, legacyJournalRoute } from './journal-routes.js';

export const storefrontLanguages = ['es', 'ru', 'uk', 'en'];

export function storefrontRoute(pathname) {
  const match = pathname.match(/^\/(ru|uk|en)(\/.*)?$/u);
  return match
    ? { language: match[1], pathname: match[2] || '/' }
    : { language: 'es', pathname };
}

export function isStorefrontPage(pathname) {
  return pathname === '/' || pathname === '/index.html' || pathname === '/recogida' || pathname === '/ofertas' || pathname === '/regalos' || pathname === '/regalos/gatos' || pathname === '/regalos/perros'
    || pathname === '/valencia/comida-para-gatos'
    || /^\/(?:catalogo|selecciones|producto|revista)(?:\/|$)/u.test(pathname);
}

export function storefrontHref(href, language) {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const [, path, suffix] = href.match(/^([^?#]*)(.*)$/u);
  const journal = journalRoute(path) ?? legacyJournalRoute(path);
  if (journal) return journalPath(language, journal.id) + suffix;
  const { pathname } = storefrontRoute(path);
  if (!isStorefrontPage(pathname)) return href;
  const canonicalPath = pathname === '/index.html' ? '/' : pathname;
  return (language === 'es' ? canonicalPath : `/${language}${canonicalPath}`) + suffix;
}

export function storefrontNavigationHref(href, language) {
  const legal = /^\/(legal|purchase-terms|privacy)(?:-es|-uk|-en)?\.html([?#].*)?$/u.exec(href);
  if (legal) return `/${legal[1]}${language === 'ru' ? '' : '-' + language}.html${legal[2] || ''}`;
  return storefrontHref(language !== 'es' && href.startsWith('#/') ? '/' + href : href, language);
}

export function storefrontLanguage(pathname, hash, preference, activeLanguage, explicitLanguage) {
  const journal = journalRoute(pathname) ?? legacyJournalRoute(pathname);
  if (journal) return journal.language;
  const route = storefrontRoute(pathname);
  if (route.language !== 'es' || (!hash.startsWith('#/') && isStorefrontPage(route.pathname))) return route.language;
  if (hash.startsWith('#/') && storefrontLanguages.includes(explicitLanguage)) return explicitLanguage;
  if (storefrontLanguages.includes(activeLanguage)) return activeLanguage;
  return storefrontLanguages.includes(preference) ? preference : 'es';
}
