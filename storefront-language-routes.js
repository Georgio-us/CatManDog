export const storefrontLanguages = ['es', 'ru', 'uk'];

export function storefrontRoute(pathname) {
  const match = pathname.match(/^\/(ru|uk)(\/.*)?$/u);
  return match
    ? { language: match[1], pathname: match[2] || '/' }
    : { language: 'es', pathname };
}

export function isStorefrontPage(pathname) {
  return pathname === '/' || pathname === '/index.html' || pathname === '/recogida'
    || /^\/(?:catalogo|selecciones|producto|revista)(?:\/|$)/u.test(pathname);
}

export function storefrontHref(href, language) {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const [, path, suffix] = href.match(/^([^?#]*)(.*)$/u);
  const { pathname } = storefrontRoute(path);
  if (!isStorefrontPage(pathname)) return href;
  const canonicalPath = pathname === '/index.html' ? '/' : pathname;
  return (language === 'es' ? canonicalPath : `/${language}${canonicalPath}`) + suffix;
}

export function storefrontLanguage(pathname, hash, preference) {
  const route = storefrontRoute(pathname);
  if (route.language !== 'es' || (!hash.startsWith('#/') && isStorefrontPage(route.pathname))) return route.language;
  return storefrontLanguages.includes(preference) ? preference : 'es';
}
