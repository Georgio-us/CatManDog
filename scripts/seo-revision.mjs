import { createHash } from 'node:crypto';
import { pageResponseIssue, variantImagePath } from './seo-verdict.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');
export const imageKey = (v, origin) => new URL(variantImagePath(v), origin).href;
export const packSignature = (v, bytes) => hash(JSON.stringify([v.label, variantImagePath(v), bytes]));
export const copySignature = html => {
  const values = [/<title>([^<]*)<\/title>/u, /name="description" content="([^"]*)"/u,
    /<h1[^>]*>([^<]*)<\/h1>/u, /<p class="editorial-deck">([^<]*)<\/p>/u]
    .map(pattern => html.match(pattern)?.[1]?.trim());
  return values.every(Boolean) ? hash(JSON.stringify(values)) : null;
};

// A comparison with a prior run never supplies a manufacturer's signoff.
export function compareRevision(previous, current) {
  if (!previous) return ['Новая карточка после ревизии'];
  const changes = [];
  if (previous.path !== current.path) changes.push('Изменился URL');
  for (const [lang, value] of Object.entries(current.copy))
    if (previous.copy[lang] !== value) changes.push(`Изменился текст ${lang}`);
  for (const [sku, value] of Object.entries(current.packs)) {
    if (!Object.hasOwn(previous.packs,sku)) changes.push(`${sku}: новый вариант`);
    else if (previous.packs[sku] !== value) changes.push(`${sku}: изменилась подпись или фото`);
  }
  for (const sku of Object.keys(previous.packs))
    if (!Object.hasOwn(current.packs,sku)) changes.push(`${sku}: вариант исчез из каталога`);
  return changes;
}

export function revisionCheck({fetchWithRetry, origin, sitemap, baseline}) {
  const images = new Map();
  async function load(url) {
    const response = await fetchWithRetry(url);
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) return null;
    const data = await response.arrayBuffer();
    return data.byteLength ? hash(Buffer.from(data)) : null;
  }
  return async (product, variants, es, problems) => {
    const current = {path:product.path, copy:{}, packs:{}};
    for (const language of ['es','ru','uk']) {
      let html = es;
      if (language !== 'es') {
        const url = origin + '/' + language + product.path;
        const response = await fetchWithRetry(url);
        const issue = pageResponseIssue(response,url,product.expectedState);
        if (issue) { problems.push(`${language}: ${issue}`); await response.body?.cancel(); continue; }
        html = await response.text();
        const blocked = /noindex/iu.test(String(response.headers.get('x-robots-tag')) + (html.match(/<meta name="robots" content="([^"]*)"/u)?.[1] || ''));
        if (blocked === product.indexable) problems.push(`${language}: robots`);
        if (sitemap && sitemap.includes(`<loc>${url}</loc>`) !== product.indexable) problems.push(`${language}: sitemap`);
        if (product.expectedState !== 'hidden' && !html.includes(`rel="canonical" href="${url}"`)) problems.push(`${language}: canonical`);
      }
      if (product.expectedState === 'hidden') continue;
      if (!html.includes(`<html lang="${language}"`)) problems.push(`${language}: lang`);
      current.copy[language] = copySignature(html);
      if (!current.copy[language]) problems.push(`${language}: нет title, description, H1 или описания`);
    }
    for (const v of variants) {
      if (!variantImagePath(v)) continue;
      const url = imageKey(v,origin);
      if (!images.has(url)) images.set(url,load(url));
      const digest = await images.get(url);
      if (!digest) problems.push(`${v.variant_id}: нет файла фото`);
      else current.packs[v.variant_id] = packSignature(v,digest);
    }
    return { current, changes:problems.length ? [] : compareRevision(baseline[product.id],current) };
  };
}
