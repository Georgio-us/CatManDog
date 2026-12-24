import { revisionCheck } from './seo-revision.mjs';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { catalogEditorialContent } from '../catalog-editorial-content.js';
import { catsAtelierProducts } from '../cats-atelier-products.js';
import { duvoDogAccessories } from '../duvo-dog-accessories.js';
import { atelierDescription } from '../atelier-description.js';
import { editorialEs, editorialUk } from '../locales/editorial-translations.js';
import { seoProducts } from '../seo-products.js';
import { stockSeoCopy } from '../stock-seo-copy.js';
import { seoWave2Copy } from '../seo-wave2-copy.js';
import { pageResponseIssue, expectedSeoState, editorialFingerprint, seoVerdict, seoWorkScope, seoExitCode } from './seo-verdict.mjs';
import { sourceLinkProblems } from './verify-source-links.mjs';

const args = process.argv.slice(2);
const valueAfter = option => args.includes(option) ? args[args.indexOf(option) + 1] : undefined;
const catalogPath = valueAfter('--catalog-file');
const outputPath = valueAfter('--out');
const targetId = valueAfter('--id');
if (args.includes('--id') && (!targetId || targetId.startsWith('--'))) throw new Error('Укажи ID товара');
const origin = process.env.SEO_AUDIT_ORIGIN || 'https://catmandog.es';
if (args.includes('--live') && catalogPath) throw new Error('Для живой проверки нужен текущий каталог');
if (!args.includes('--live') && !catalogPath) {
  throw new Error('Укажи --live для текущего сайта или --catalog-file <снимок> для офлайн-проверки');
}
const reviews = JSON.parse(await readFile(new URL('../seo-review-records.json', import.meta.url), 'utf8'));
const atelierEvidence = JSON.parse(await readFile(new URL('../atelier-seo-evidence.json', import.meta.url), 'utf8'));
const atelierProducts = new Map(catsAtelierProducts.map(product => [product.id, product]));
const fetchWithRetry = async (url, options = {}) => {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
      if (response.status < 500 && response.status !== 429 && response.status !== 408) return response;
      await response.body?.cancel();
      lastError = new Error(`HTTP ${response.status} — ${url}`);
    }
    catch (error) { lastError = error; }
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
  }
  throw lastError;
};
const fetchChecked = async url => {
  const response = await fetchWithRetry(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
};
let catalogUnavailable;
const catalog = catalogPath
  ? JSON.parse(await readFile(catalogPath, 'utf8'))
  : await (async () => {
    try { return await (await fetchChecked(`${origin}/api/catalog`)).json(); }
    catch (error) {
      catalogUnavailable = `Не удалось проверить текущий каталог: ${error.message}`;
      return { variants: [] };
    }
  })();
if (!Array.isArray(catalog.variants)) throw new Error('Каталог не содержит variants');
const variantsByProduct = new Map();
for (const variant of catalog.variants) {
  if (!variantsByProduct.has(variant.product_id)) variantsByProduct.set(variant.product_id, []);
  variantsByProduct.get(variant.product_id).push(variant);
}
const auditProducts = seoProducts.map(product => {
  if (catalogUnavailable) return product;
  const expectedState = expectedSeoState(product, variantsByProduct.get(product.id) || []);
  return { ...product, expectedState, indexable:expectedState === 'published' };
});
let sitemapUnavailable;
const sitemap = args.includes('--live')
  ? await (async () => {
    try { return await (await fetchChecked(`${origin}/sitemap.xml`)).text(); }
    catch (error) {
      sitemapUnavailable = `Не удалось проверить sitemap: ${error.message}`;
      return null;
    }
  })()
  : null; // A static build cannot prove current exclusions.
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"')
  .replaceAll('&#39;', "'");
const match = (html, pattern) => decode(html.match(pattern)?.[1]?.trim() || '');
const checks = new Map();
const full = args.includes('--full');
if (full && !args.includes('--live')) throw new Error('--full требует --live');
const reference = full && JSON.parse(await readFile(new URL('../seo-revision.json',import.meta.url),'utf8'));
const compare = full && revisionCheck({fetchWithRetry,origin,sitemap,baseline:reference.records});
if (args.includes('--live')) {
  let cursor = 0;
  // Audit all released pages even when displaying one ID, so duplicate SEO
  // metadata cannot hide behind the --id filter.
  const released = auditProducts.filter(product => product.expectedState);
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (cursor < released.length) {
      const product = released[cursor++];
      const url = `${origin}${product.path}`;
      const problems = [];
      try {
        const response = await fetchWithRetry(url);
        const responseIssue = pageResponseIssue(response, url, product.expectedState);
        if (responseIssue) {
          checks.set(product.id, { problems:[responseIssue] });
          await response.body?.cancel();
          continue;
        }
        const html = await response.text();
        const noindex = /noindex/iu.test(`${response.headers.get('x-robots-tag')} ${match(html, /<meta name="robots" content="([^"]*)"/u)}`);
        if (!product.indexable && !noindex) problems.push('ожидался запрет индексации');
        const revision = full && !catalogUnavailable && !sitemapUnavailable && (!targetId || product.id === targetId)
          ? await compare(product, variantsByProduct.get(product.id) || [], html, problems) : null;
        if (product.expectedState === 'hidden') {
          checks.set(product.id, { problems, revision });
          continue;
        }
        if (product.indexable && noindex) {
          problems.push('страница содержит noindex');
        }
        if (match(html, /<link rel="canonical" href="([^"]*)"/u) !== url) problems.push('неверный canonical');
        if (product.indexable && sitemap && !sitemap.includes(`<loc>${url}</loc>`)) problems.push('URL отсутствует в sitemap');
        const title = match(html, /<title>([^<]*)<\/title>/u);
        const description = match(html, /<meta name="description" content="([^"]*)"/u);
        const h1 = match(html, /<h1[^>]*>([^<]*)<\/h1>/u);
        if (!title || !description || !h1 || /[А-Яа-яЁёІіЇїЄєҐґ]/u.test(`${title} ${description} ${h1}`)) {
          problems.push('неполные или не испанские title, description, H1');
        }
        const main = match(html, /<main\b[^>]*\bid="app"[^>]*>([\s\S]*?)<\/main>/u);
        const image = match(main, /<img\b[^>]*\ssrc="([^"]*)"/u);
        if (!image) problems.push('нет основного изображения в HTML');
        else {
          const imageResponse = await fetchWithRetry(new URL(image, origin), { method: 'HEAD' });
          if (!imageResponse.ok || !imageResponse.headers.get('content-type')?.startsWith('image/')) {
            problems.push('основное изображение не загружается');
          }
        }
        checks.set(product.id, { problems, revision, title, description, h1 });
      } catch (error) {
        checks.set(product.id, { problems, unavailable: `Не удалось подтвердить живую страницу: ${error.message}` });
      }
    }
  }));
  for (const field of ['title', 'description', 'h1']) {
    const seen = new Map();
    for (const [id, check] of checks) {
      const text = check[field]?.toLocaleLowerCase('es');
      if (!text) continue;
      if (seen.has(text)) {
        check.problems.push(`дублируется ${field} с ${seen.get(text)}`);
        checks.get(seen.get(text)).problems.push(`дублируется ${field} с ${id}`);
      } else seen.set(text, id);
    }
  }
}
import { giftBoxProducts } from '../gift-box-products.js';
const products = targetId ? auditProducts.filter(product => product.id === targetId) : auditProducts;
if (targetId && !products.length) throw new Error(`Неизвестный ID товара: ${targetId}`);
const rows = products.map(product => {
  const atelierProduct = atelierProducts.get(product.id);
  const atelierRecord = atelierEvidence.records[product.id];
  const atelierText = atelierProduct && Object.fromEntries(['ru', 'es', 'uk']
    .map(language => [language, atelierDescription(atelierProduct, language)]));
  const atelierCopy = atelierText && {
    source: 'https://catsatelier.com/en/', description: atelierText.ru.summary,
    details: [atelierText.ru.summary, ...atelierText.ru.paragraphs],
    esDescription: atelierText.es.summary,
    esDetails: [atelierText.es.summary, ...atelierText.es.paragraphs],
    ukDescription: atelierText.uk.summary,
    ukDetails: [atelierText.uk.summary, ...atelierText.uk.paragraphs]
  };
  const duvo = duvoDogAccessories.find(item => item.id === product.id && !item.catalogHidden);
  const duvoCopy = duvo && {
    source: duvo.productSource.url, description: duvo.localized.ru.description,
    details: duvo.localized.ru.details, esDescription: duvo.localized.es.description,
    esDetails: duvo.localized.es.details, ukDescription: duvo.localized.uk.description,
    ukDetails: duvo.localized.uk.details
  };
  const gift = giftBoxProducts.find(item => item.id === product.id);
  const giftCopy = gift && {
    source: 'https://github.com/Georgio-us/CatManDog/blob/82d95476aa09d2820e2ff8ded9c588b8eb1274b7/gift-box-products.js',
    description:gift.localized.ru.description, details:gift.localized.ru.details,
    esDescription:gift.localized.es.description, esDetails:gift.localized.es.details,
    ukDescription:gift.localized.uk.description, ukDetails:gift.localized.uk.details
  };
  const reviewedCopy = atelierCopy || duvoCopy || giftCopy;
  const copy = reviewedCopy || catalogEditorialContent[product.id];
  const check = checks.get(product.id);
  const technical = [...(check?.problems || [])];
  // Check every open sale independently of procurement documents.
  for (const variant of variantsByProduct.get(product.id) || []) {
    if (variant.saleStatus === 'available' && !variant.orderConfirmationRequired)
      technical.push(...sourceLinkProblems(variant).map(problem => `${variant.variant_id}: ${problem}`));
  }
  const atelierCopyHash = atelierText && createHash('sha256')
    .update(JSON.stringify(atelierText)).digest('hex');
  const atelierIssue = atelierProduct && (!atelierRecord
    ? 'Нет предметной записи Cat’s Atelier'
    : atelierRecord.sku !== atelierProduct.manufacturerSku || atelierRecord.ean !== atelierProduct.ean
      ? 'Артикул или EAN отличаются от проверенного источника'
      : atelierRecord.publishedImageUrl !== atelierProduct.image?.src
        ? 'Основное фото изменилось после проверки поставщика' : null);
  const atelierReview = atelierRecord && atelierCopy && {
    productId: product.id, reviewedAt: atelierRecord.reviewedAt,
    sourceUrl: atelierCopy.source, saleUnit: atelierRecord.saleUnit,
    variantIds: [product.id],
    editorialSha256: atelierCopyHash === atelierRecord.copySha256
      ? editorialFingerprint(atelierCopy) : atelierRecord.copySha256,
    imageIdentityVerified: true, imageEvidenceUrl: atelierRecord.sourceImageUrl,
    imagePaths: { [product.id]: atelierRecord.publishedImageUrl },
    note: `Источник текста - официальная выгрузка Cat’s Atelier от 18.11.2026, SHA-256 ${atelierEvidence.sourceCsvSha256}`
  };
  const url = `${origin}${product.path}`;
  if (!product.indexable && sitemap?.includes(`<loc>${url}</loc>`)) technical.push('закрытый URL попал в sitemap');
  const verdict = seoVerdict({ product, variants: variantsByProduct.get(product.id) || [], copy,
    catalogLanguage:gift ? 'es' : 'ru',
    translations: reviewedCopy ? { es: reviewedCopy.esDescription, uk: reviewedCopy.ukDescription,
      details: reviewedCopy.details.map((_, index) => ({ es: reviewedCopy.esDetails[index], uk: reviewedCopy.ukDetails[index] })) }
      : copy ? { es: editorialEs[copy.description], uk: editorialUk[copy.description],
        details: copy.details?.map(detail => ({ es: editorialEs[detail], uk: editorialUk[detail] })) } : null,
    review: atelierReview || reviews[product.id], technical, revisionChanges:check?.revision?.changes,
    liveChecked: Boolean(check && !check.unavailable && !sitemapUnavailable && !catalogUnavailable),
    liveUnavailable: check?.unavailable || sitemapUnavailable || catalogUnavailable,
    catalogUnavailable, sitemapUnavailable, knownIssue: atelierIssue, catalogIsLive: !catalogPath,
    priorCopy: stockSeoCopy[product.id] ? 'Предметный испанский SEO-текст: stock-seo-copy.js, проверка 22 ноября 2026'
      : seoWave2Copy[product.id] ? 'Предметный испанский SEO-текст: seo-wave2-copy.js, предыдущая проверка'
        : null });
  return { ...verdict, ...seoWorkScope(verdict), revision:check?.revision || undefined };
});
if (!targetId) {
  const pageIds = new Set(products.map(product => product.id));
  if (full) for (const id of Object.keys(reference.records)) {
    if (pageIds.has(id)) continue;
    const change = 'ID отсутствует в текущем реестре страниц, сверить снятие';
    if (!variantsByProduct.has(id)) rows.push({id,path:reference.records[id].path,indexable:false,expectedState:'removed',
      status:'проверить',signal:'проверить',failures:[],reasons:[change],needsReview:[change],unavailable:[],
      evidenceGaps:[],matchedPacks:[],evidence:[],workScope:'проверяем сейчас',scopeReason:change});
  }
  for (const id of variantsByProduct.keys()) {
    if (pageIds.has(id)) continue;
    const failure = 'В публичном каталоге есть товар без постоянной страницы';
    rows.push({id, path:null, indexable:false, expectedState:'missing', status:'ошибка', signal:'ошибка',
      failures:[failure], reasons:[failure], unavailable:[], needsReview:[], evidenceGaps:[], matchedPacks:[],
      evidence:[], workScope:'проверяем сейчас', scopeReason:failure});
  }
}
const count = status => rows.filter(row => row.status === status).length;
const result = seoExitCode(rows, targetId);
const published = rows.filter(row => row.indexable);
const breakdown = {
  defects: published.filter(r => r.failures.length).length,
  unavailableIncluded: published.filter(r => r.unavailable.length).length,
  evidenceOnly: published.filter(r => r.signal === 'без отклонений' && r.evidenceGaps.length).length,
  reviewOnly: published.filter(r => r.signal === 'проверить').length,
  passed: published.filter(r => r.status === 'прошло').length
};
const report = { full, baselineAt:reference?.checkedAt, scope:targetId ? 'signoff' : 'scan', published:breakdown, result: ['прошло','ошибка','проверить'][result], checkedAt: new Date().toISOString(), mode: args.includes('--live') ? 'live' : 'catalog-file',
  origin, totals: { families: rows.length, passed: count('прошло'), errors: count('ошибка'),
    review: count('проверить'), workNow: rows.filter(row => row.workScope === 'проверяем сейчас').length,
    deferred: rows.filter(row => row.workScope === 'отложено').length,
    needsDecision: rows.filter(row => row.workScope === 'нужно решение').length }, rows };
if (args.includes('--live') && !catalogPath) {
  const directory = new URL('../.seo-checks/', import.meta.url);
  await mkdir(directory, { recursive:true });
  const signals = rows.filter(r => r.signal !== 'без отклонений')
    .map(({id, failures, needsReview}) => ({id, failures, needsReview}));
  await appendFile(new URL('history.jsonl', directory), JSON.stringify({
    checkedAt:report.checkedAt, full, origin, targetId:targetId || null, result:report.result,
    checked:rows.length, published:breakdown, signals,
    incompleteRecords:rows.filter(r => r.evidenceGaps.length).map(r => r.id)
  }) + '\n');
}
if (outputPath) await writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);
if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`${targetId ? 'Приёмка карточки' : 'Автопроверка'} — ${report.result}. Проверено ${rows.length} · ошибок ${report.totals.errors} · отклонений для сверки ${rows.filter(r => r.signal === 'проверить').length}`);
  console.log(`Из закрытых: проверяем сейчас ${report.totals.workNow}, отложено ${report.totals.deferred}, нужно решение ${report.totals.needsDecision}`);
  const shown = targetId || args.includes('--all') ? rows
    : rows.filter(row => row.signal !== 'без отклонений');
  for (const row of shown) {
    console.log(`${row.status.toUpperCase()} ${row.id} ${row.path}`);
    console.log(`  Очередь: ${row.workScope} - ${row.scopeReason}`);
    for (const [label, reasons] of [['Ошибка', row.failures], ['Доступность', row.unavailable], ['Проверить', row.needsReview], ['История',row.evidenceGaps]]) {
      for (const reason of reasons) console.log(`  ${label}: ${reason}`);
    }
    if (targetId) for (const item of row.evidence) console.log(`  Основание: ${item}`);
  }
  const opened = rows.filter(row => row.indexable);
  const closed = rows.filter(row => !row.indexable);
  if (!targetId) {
    console.log(`Открытые ${opened.length} · ошибки ${breakdown.defects} · неполная история ${breakdown.evidenceOnly} · требуют сверки ${breakdown.reviewOnly} · прошло ${breakdown.passed}`);
    console.log(`Закрытые ${closed.length} · ошибок ${closed.filter(row => row.status === 'ошибка').length}`);
    console.log('Полная очередь: --all или --json; конкретный товар: --id <ID>');
  }
}
// Preserve the existing offline inventory workflow.
if (args.includes('--live') || result === 1) process.exitCode = result;
