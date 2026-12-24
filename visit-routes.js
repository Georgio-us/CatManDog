import { journalRoute } from './journal-routes.js';
import { storefrontHref, storefrontRoute } from './storefront-language-routes.js';

const publicHashRoute = /^\/(?:catalog|journal(?:\/[a-z0-9-]+)?|product\/[a-z0-9-]+|picks\/(?:cat|dog))$/i;
const analyticsOnlyHashRoute = /^\/(?:cart|pickup-cart|checkout(?:\/preview)?|account\/(?:login|register))$/i;
const publicStorefrontPath = /^\/(?:catalogo|ofertas|recogida|selecciones\/(?:gatos|perros)|producto\/[a-z0-9-]+|catalogo\/(?:gatos|perros)(?:\/[a-z0-9-]+)*|valencia\/comida-para-gatos)$/i;

export function publicVisitPath(pathname, hash = '') {
  const { pathname: path, language } = storefrontRoute(pathname);
  if (hash.startsWith('#/')) {
    const route = hash.slice(1).split('?')[0];
    const home = storefrontHref('/', language);
    if (route === '/') return home;
    if (publicHashRoute.test(route) || analyticsOnlyHashRoute.test(route)) return `${home}#${route}`;
    return null;
  }
  if (path === '/' || path === '/index.html') return storefrontHref('/', language);
  if (publicStorefrontPath.test(path) || journalRoute(pathname)) return pathname;
  return null;
}

export function telegramVisitPage(page) {
  if (typeof page !== 'string' || page.length > 120 || page.includes('?')) return null;
  const hashIndex = page.indexOf('#');
  const pathname = hashIndex === -1 ? page : page.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : page.slice(hashIndex);
  if (hash && !publicHashRoute.test(hash.slice(1))) return null;
  return publicVisitPath(pathname, hash) === page ? page : null;
}
