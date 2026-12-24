const originKey = 'catmandog-product-origin';
const restoreKey = 'catmandog-product-return-scroll';
const maxAgeMs = 30 * 60 * 1000;

const safePath = value => typeof value === 'string' && value.startsWith('/') &&
  !value.startsWith('//') && !/[<>"'\\\u0000-\u001f]/u.test(value);

export function rememberProductOrigin(productId, source, storage = globalThis.sessionStorage) {
  if (!productId || !safePath(source?.url)) return;
  try {
    storage.setItem(originKey, JSON.stringify({ productId, url: source.url,
      path: source.path, scrollY: Math.max(0, Number(source.scrollY) || 0),
      label: source.label, anchor: source.anchor, priceLimit: source.priceLimit,
      parents: source.parents?.slice(-5),
      home: source.path === '/' ? source.home : null,
      savedAt: Date.now() }));
  } catch { /* Browsing without session storage */ }
}

export function productOrigin(productId, storage = globalThis.sessionStorage) {
  try {
    const origin = JSON.parse(storage.getItem(originKey));
    if (origin?.productId === productId && safePath(origin.url) &&
        Date.now() - origin.savedAt < maxAgeMs) return origin;
  } catch { /* Invalid or unavailable session storage */ }
  return null;
}

export function browserProductReturn(url, navigationType, storage = globalThis.sessionStorage) {
  try {
    const origin = JSON.parse(storage.getItem(originKey));
    const explicit = JSON.parse(storage.getItem(restoreKey));
    if (!safePath(url) || origin?.url !== url || !safePath(origin.url) ||
        Date.now() - origin.savedAt >= maxAgeMs ||
        (navigationType !== 'back_forward' && explicit?.url !== url)) return null;
    return origin;
  } catch { return null; }
}

export function requestProductReturn(origin, storage = globalThis.sessionStorage) {
  if (!origin || !safePath(origin.url)) return;
  try {
    storage.setItem(originKey, JSON.stringify(origin));
    storage.setItem(restoreKey, JSON.stringify({ url: origin.url,
      scrollY: Math.max(0, Number(origin.scrollY) || 0) }));
  } catch { /* Browsing without session storage */ }
}

export function takeProductReturnScroll(url, storage = globalThis.sessionStorage) {
  try {
    const saved = JSON.parse(storage.getItem(restoreKey));
    if (saved?.url !== url) return null;
    storage.removeItem(restoreKey);
    storage.removeItem(originKey);
    return Math.max(0, Number(saved.scrollY) || 0);
  } catch { return null; }
}

// Bind a click to one history entry. A later direct visit must not inherit it.
export function claimOrigin(id, entry, referrer, storage = globalThis.sessionStorage) {
  const valid = value => value?.productId === id && safePath(value.url) &&
    Date.now() - value.savedAt < maxAgeMs && (value.parents || []).every(item => safePath(item.url));
  if (valid(entry)) return entry;
  const pending = productOrigin(id, storage);
  if (!valid(pending) || Date.now() - pending.savedAt > 60000) return null;
  try {
    storage.removeItem(originKey);
    if (!referrer || pending.url.split('#')[0] !== referrer.split('#')[0]) return null;
    return pending;
  } catch { return null; }
}

export function sourceTrail(origin, home, current) {
  const sources = [...(origin.parents || []), origin];
  const items = sources.map((source,index) => ({
    label:source.path === '/' ? home.label : source.label,
    href:source.url, returnIndex:index
  }));
  if (items[0].label !== home.label) items.unshift(home);
  return [...items,current];
}

export function anchorScroll(origin, root, scrollY) {
  const anchor = origin?.anchor;
  if (!anchor) return origin?.scrollY;
  const matches = [...root.querySelectorAll('a[href],button[data-configure]')]
    .filter(node => (node.getAttribute('href') || node.dataset.configure) === anchor.key);
  const target = matches[anchor.index] || matches[0];
  if (!target || !target.getClientRects().length) return origin.scrollY;
  return Math.max(0,scrollY + target.getBoundingClientRect().top - anchor.top);
}
