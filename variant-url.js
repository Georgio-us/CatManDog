// Keep one canonical product path while giving each selectable SKU a shareable URL.
export function variantHref(currentHref, variantId) {
  const url = new URL(currentHref, 'https://catmandog.es');
  if (url.hash.startsWith('#/product/')) {
    const [path, query = ''] = url.hash.slice(1).split('?');
    const params = new URLSearchParams(query);
    params.set('variant', variantId);
    url.hash = `${path}?${params}`;
  } else {
    url.searchParams.set('variant', variantId);
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
