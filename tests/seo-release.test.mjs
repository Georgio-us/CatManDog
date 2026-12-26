import { heyboConfirmationFamilies } from '../heybopet-merchandising.js';
import { retiredRoyalCaninVeterinaryIds } from '../catalog-policy.js';
import { seoProductSlugs } from '../seo-product-slugs.js';
import { storefrontHref } from '../storefront-language-routes.js';
import { journalIds, journalLanguages, journalPath } from '../journal-routes.js';
import { journalArticles } from '../journal-ui.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { articlesEs } from '../journal-content-es.js';
import { catalogProducts } from '../data.js';
import { seoDocument, serveSeo } from '../server/seo.js';
import { seoCategories, seoCategoryPath } from '../seo-categories.js';
import { seoProducts, seoProductForPath, productHref } from '../seo-products.js';
import { catFoodPath, valenciaCatFoodPath } from '../cat-food-storefront.js';
import { catFountainsPath } from '../cat-fountain-storefront.js';
import { catGroomingPath, catToysPath, catWindowShelvesPath, dogToysPath } from '../accessory-storefronts.js';
import { dogFoodPath, dryDogFoodPath, kittenFoodPath } from '../commercial-food-storefronts.js';
import { seoPicks } from '../seo-picks.js';
import { catalogEditorialCats } from '../catalog-editorial-cats.js';
import { catalogEditorialDogs } from '../catalog-editorial-dogs.js';
import { catalogEditorialRoyalCanin } from '../catalog-editorial-royal-canin.js';
import { catalogEditorialLeonardo } from '../catalog-editorial-leonardo.js';
import { catalogEditorialHeld } from '../catalog-editorial-held.js';
import { catalogEditorialChuruDog } from '../catalog-editorial-churu-dog.js';
import { catalogEditorialAcanaWet } from '../catalog-editorial-acana-wet.js';
import { catalogEditorialChuruCat } from '../catalog-editorial-churu-cat.js';
import { catalogEditorialNext } from '../catalog-editorial-next.js';
import { catalogEditorialOpenAudit } from '../catalog-editorial-open-audit.js';
import { catalogEditorialRoyalCaninNext } from '../catalog-editorial-royal-canin-next.js';
import { catalogEditorialRoyalCaninWave3 } from '../catalog-editorial-royal-canin-wave3.js';
import { catalogEditorialLeonardoWave4 } from '../catalog-editorial-leonardo-wave4.js';
import { catalogEditorialLeonardoWave5 } from '../catalog-editorial-leonardo-wave5.js';
import { catalogEditorialWave6 } from '../catalog-editorial-wave6.js';
import { catalogEditorialWave7 } from '../catalog-editorial-wave7.js';
import { catalogEditorialLeonardoCorrections } from '../catalog-editorial-leonardo-corrections.js';
import { editorialEs, editorialUk } from '../locales/editorial-translations.js';
import { accessoryDetail } from '../accessory-ui.js';

test('homepages publish distinct localized search metadata and keep their visible headlines', async () => {
  const versions = [
    ['/', 'es', 'CatManDog - Tienda de mascotas en Valencia', 'Comida, premios, arena', 'Una buena vida', 'con mascotas'],
    ['/ru/', 'ru', 'CatManDog - Зоомагазин в Валенсии', 'Корм, лакомства, наполнители', 'Хорошая жизнь', 'с хвостиком'],
    ['/uk/', 'uk', 'CatManDog - Зоомагазин у Валенсії', 'Корм, ласощі, наповнювачі', 'Щасливе життя', 'з хвостиком']
  ];
  for (const [path, lang, title, description, first, second] of versions) {
    const html = await seoDocument(path);
    assert.ok(html.includes(`<html lang="${lang}">`), path);
    assert.deepEqual([...html.matchAll(/<title>([^<]*)<\/title>/gu)].map(match => match[1]), [title], path);
    assert.equal([...html.matchAll(/<meta name="description"/gu)].length, 1, path);
    assert.ok(html.includes(`<meta name="description" content="${description}`), path);
    assert.ok(html.includes(`<h1 class="hero-title"><span>${first}</span><span>${second}</span></h1>`), path);
    assert.ok(html.includes(`<link rel="canonical" href="https://catmandog.es${path}">`), path);
    assert.ok(html.includes(`<meta property="og:title" content="${title}">`), path);
    assert.match(html, /property="og:site_name" content="CatManDog"/u);
    assert.match(html, /property="og:image" content="https:\/\/catmandog.es\/storefront-media\/hero-studio-white-desktop.webp"/u);
    assert.match(html, /rel="icon" href="\/storefront-media\/catmandog-favicon-96.png"/u);
    for (const [alternatePath, alternateLang] of [...versions, ['/', 'x-default']]) {
      assert.ok(html.includes(`hreflang="${alternateLang}" href="https://catmandog.es${alternatePath}"`), path);
    }
    const schema = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/u);
    if (lang === 'es') {
      const [website, store] = JSON.parse(schema[1])['@graph'];
      assert.equal(website['@type'], 'WebSite');
      assert.equal(website.publisher['@id'], store['@id']);
      assert.equal(store['@type'], 'OnlineStore');
      assert.equal(store.logo, 'https://catmandog.es/storefront-media/catmandog-logo-512.png');
    } else {
      assert.equal(schema, null);
    }
  }
});

test('the initial storefront shell and legal language groups advertise the correct language', async () => {
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(home, /<html lang="es">/u);
  assert.match(home, /href="\/legal-es.html">Información legal<\/a>/u);
  assert.doesNotMatch(home.replace(/Русский|Українська|УКР/gu, ''), /[А-Яа-яЁёІіЇїЄєҐґ]/u);

  for (const name of ['legal', 'privacy', 'purchase-terms']) {
    const paths = { es: `/${name}-es.html`, ru: `/${name}.html`, uk: `/${name}-uk.html` };
    for (const [lang, path] of Object.entries(paths)) {
      const html = await readFile(new URL(`..${path}`, import.meta.url), 'utf8');
      assert.ok(html.includes(`<html lang="${lang}">`), path);
      assert.ok(html.includes(`rel="canonical" href="https://catmandog.es${path}"`), path);
      for (const [alternate, url] of Object.entries({ ...paths, 'x-default': paths.es })) {
        assert.ok(html.includes(`hreflang="${alternate}" href="https://catmandog.es${url}"`), path);
      }
      assert.doesNotMatch(html, /<meta name="robots" content="noindex/u, path);
    }
  }
});

test('the sitemap contains released public pages and every localized journal route', async () => {
  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(match => match[1]);
  assert.deepEqual(urls, ['https://catmandog.es/', 'https://catmandog.es/catalogo',
    'https://catmandog.es/regalos', 'https://catmandog.es/regalos/gatos', 'https://catmandog.es/regalos/perros',
    ...seoPicks.map(pick => `https://catmandog.es${pick.path}`),
    ...[catFoodPath, valenciaCatFoodPath, dogFoodPath, kittenFoodPath, catToysPath, catWindowShelvesPath, dogToysPath, catFountainsPath, catGroomingPath].map(path => `https://catmandog.es${path}`),
    ...seoCategories.filter(category => category.indexable).map(category => `https://catmandog.es${category.path}`),
    ...seoProducts.filter(product => product.indexable).map(product => `https://catmandog.es${product.path}`),
    ...journalLanguages.flatMap(lang => [null, ...journalIds].map(id => `https://catmandog.es${journalPath(lang, id)}`)),
    'https://catmandog.es/legal-es.html', 'https://catmandog.es/purchase-terms-es.html',
    'https://catmandog.es/privacy-es.html']);
  assert.equal(urls.some(url => /\/admin|#/u.test(url)), false);
  for (const article of articlesEs) {
    const html = await seoDocument(`/revista/${article.id}`);
    assert.match(html, new RegExp(`<h1>${article.title}</h1>`, 'u'));
    assert.match(html, new RegExp(`<link rel="canonical" href="https://catmandog.es/revista/${article.id}">`, 'u'));
    assert.match(html, /<p class="editorial-intro">[^<]+<\/p>/u);
    assert.match(html, /<meta property="og:type" content="article">/u);
    assert.match(html, /<meta property="og:image" content="https:\/\/img\.catmandog\.es\/assets\/journal\/editorial-v2\/[a-z-]+-1200\.webp">/u);
    assert.match(html, /<h2>Fuentes<\/h2><ul><li><a href="https:\/\//u);
    const relatedLinks = [...html.matchAll(/<li><a data-journal-next="catalog" href="(\/producto\/[^"]+)">/gu)];
    assert.ok(relatedLinks.length, article.id);
    for (const [, path] of relatedLinks) assert.equal(seoProductForPath(path)?.indexable, true, path);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
  }
});

test('every journal locale has an indexable canonical, full copy and reciprocal alternates', async () => {
  const origin = 'https://catmandog.es';
  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  const seen = new Set();
  for (const lang of journalLanguages) {
    const articles = journalArticles(lang);
    assert.equal(articles.length, journalIds.length);
    for (const id of [null, ...journalIds]) {
      const path = journalPath(lang, id);
      const html = await seoDocument(path);
      assert.ok(html, path);
      assert.match(html, new RegExp(`<html lang="${lang}"`, 'u'));
      assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), path);
      assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
      assert.equal((html.match(/<h1(?:\s|>)/gu) ?? []).length, 1, path);
      const row = sitemap.split('<url>').find(entry => entry.startsWith(`<loc>${origin}${path}</loc>`));
      assert.ok(row, path);
      const alternatives = Object.fromEntries(journalLanguages.map(locale => [locale, journalPath(locale, id)]));
      alternatives['x-default'] = alternatives.es;
      for (const [locale, alternate] of Object.entries(alternatives)) {
        const link = `hreflang="${locale}" href="${origin}${alternate}"`;
        assert.ok(html.includes(link), path);
        assert.ok(row.includes(link), path);
      }
      const title = html.match(/<title>(.*?)<\/title>/u)?.[1];
      assert.ok(title && !seen.has(title), path);
      seen.add(title);
      if (!id) {
        assert.equal((html.match(/class="article-card"/gu) ?? []).length, articles.length);
        continue;
      }
      const article = articles.find(item => item.id === id);
      const data = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/u)[1]);
      assert.equal(data['@type'], 'BlogPosting');
      assert.equal(data.inLanguage, lang);
      assert.equal(data.headline, article.title);
      assert.equal(data.url, origin + path);
      assert.ok(data.image[0].startsWith('https://'), path);
      assert.ok(article.sections.every(section => html.includes(`id="${section.id}"`)), path);
      if (['flea-tick-valencia', 'choosing-dog-harness'].includes(id)) {
        assert.equal(data.datePublished, '2026-11-28');
        assert.equal(data.dateModified, '2026-12-06');
        assert.match(row, /<lastmod>2026-12-06<\/lastmod>/u);
      }
    }
  }
});

test('cat and dog selections have crawlable Spanish pages and distinct canonicals', async () => {
  for (const pick of seoPicks) {
    const html = await seoDocument(pick.path);
    const main = html.match(/<main id="app" data-server-content>([\s\S]*?)<\/main>/u)?.[1];
    assert.ok(main, pick.path);
    assert.match(main, new RegExp(`<h1>${pick.title}</h1>`, 'u'));
    assert.match(main, /href="\/producto\/[a-z0-9-]+"/u);
    assert.doesNotMatch(main, /[А-Яа-яЁё]/u);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://catmandog.es${pick.path}">`, 'u'));
    assert.match(html, new RegExp(`<meta name="description" content="${pick.description}">`, 'u'));
    assert.match(html, /<nav aria-label="Navegación principal">/u);
    assert.match(html, /href="\/privacy-es.html">Privacidad<\/a>/u);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
  }
});

test('the public languages have reciprocal canonical pages and stay out of held releases', async () => {
  const pages = ['/', '/catalogo', '/catalogo/gatos/premios', '/selecciones/perros',
    '/producto/churu-kuritsa'];
  for (const path of pages) {
    const variants = { es: path, ru: '/ru' + path, uk: '/uk' + path, 'x-default': path };
    for (const language of ['es', 'ru', 'uk']) {
      const html = await seoDocument(variants[language]);
      assert.ok(html.includes(`<html lang="${language}">`), variants[language]);
      assert.ok(html.includes(`rel="canonical" href="https://catmandog.es${variants[language]}"`));
      for (const [alternate, url] of Object.entries(variants)) {
        assert.ok(html.includes(`hreflang="${alternate}" href="https://catmandog.es${url}"`), url);
      }
    }
  }
  for (const prefix of ['/ru', '/uk']) {
    const held = await seoDocument(prefix + productHref('dog-nutriplus-adult-chicken'));
    assert.match(held, /content="noindex,follow"/u);
    assert.doesNotMatch(held, /hreflang=/u);
    assert.equal(await seoDocument(prefix + '/producto/unknown'), null);
  }

  const response = { writeHead(status) { assert.equal(status, 200); }, end(value) { this.body = value; } };
  await serveSeo({ method: 'GET', url: '/sitemap.xml' }, response, '/sitemap.xml');
  const { body } = response;
  const urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(match => match[1]);
  const spanish = urls.filter(url => !/\/(ru|uk)\//u.test(new URL(url).pathname) && !url.endsWith('.html'));
  assert.equal(new Set(urls).size, urls.length);
  for (const url of spanish) {
    for (const language of ['ru', 'uk']) {
      assert.ok(urls.includes('https://catmandog.es' + storefrontHref(new URL(url).pathname, language)), url);
    }
  }
  for (const name of ['legal', 'privacy', 'purchase-terms']) {
    for (const suffix of ['', '-es', '-uk']) assert.ok(urls.includes(`https://catmandog.es/${name}${suffix}.html`));
  }
  assert.ok(!body.includes(productHref('dog-nutriplus-adult-chicken')));

  const ru = await seoDocument('/ru/producto/churu-kuritsa');
  const uk = await seoDocument('/uk/producto/churu-kuritsa');
  assert.match(ru, /Курица составляет 30%/u);
  assert.match(uk, /Курка становить 30 %/u);
  assert.match(uk, /href="\/uk\/catalogo\/gatos\/premios"/u);
});

test('held categories use the same robots policy in all storefront languages', async () => {
  for (const prefix of ['', '/ru', '/uk']) {
    for (const category of seoCategories) {
      const pathname = prefix + category.path;
      const response = { writeHead(status, headers) { assert.equal(status, 200); this.robots = headers['X-Robots-Tag']; },
        end(body) { this.body = body; } };
      assert.equal(await serveSeo({ method: 'GET', url: pathname }, response, pathname), true);
      assert.equal(response.robots, category.indexable ? undefined : 'noindex', pathname);
      assert.equal(response.body.includes('<meta name="robots" content="noindex,follow">'), !category.indexable, pathname);
      assert.equal(response.body.includes('hreflang='), Boolean(category.indexable), pathname);
    }
  }
});

test('the first published product remains indexable', async () => {
  const path = '/producto/royal-canin-sterilised-37';
  const html = await seoDocument(path);
  assert.equal(productHref('rc-sterilised'), path);
  assert.equal(productHref('leonardo-poultry'), '/producto/leonardo-adult-gf-poultry');
  assert.equal(seoProductForPath(path)?.id, 'rc-sterilised');
  assert.match(html, /<h1>Royal Canin Sterilised 37 - pienso para gatos esterilizados<\/h1>/u);
  assert.match(html, /<link rel="canonical" href="https:\/\/catmandog\.es\/producto\/royal-canin-sterilised-37">/u);
  assert.match(html, /<meta name="description" content="Pienso seco Royal Canin Sterilised 37 para gatos esterilizados/u);
  assert.match(html, /<img src="https:\/\/img\.catmandog\.es\/assets\/food\/editorial\/rc-sterilised-v1\.webp"/u);
  assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
  assert.equal(await seoDocument('/producto/unknown'), null);
});

test('every public product has a distinct permanent URL while unreleased pages stay out of the index', async () => {
  assert.ok(seoProducts.length >= catalogProducts.length);
  assert.equal(new Set(seoProducts.map(product => product.path)).size, seoProducts.length);
  for (const product of catalogProducts) {
    const path = productHref(product.id);
    assert.match(path, /^\/producto\/[a-z0-9-]+$/u);
    assert.equal(seoProductForPath(path)?.id, product.id);
  }
  const path = productHref('dog-nutriplus-adult-chicken');
  const html = await seoDocument(path);
  assert.match(html, /<h1>NutriPlus - pienso con pollo para perros adultos<\/h1>/u);
  assert.match(html, /<link rel="canonical" href="https:\/\/catmandog\.es\/producto\/nutriplus-perro-adulto-pollo">/u);
  assert.match(html, /<meta name="robots" content="noindex,follow">/u);
  let headers;
  const response = { writeHead(_status, value) { headers = value; }, end() {} };
  assert.equal(await serveSeo({ method: 'HEAD' }, response, path), true);
  assert.equal(headers['X-Robots-Tag'], 'noindex');
  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  assert.equal(sitemap.includes(path), false);
});

test('database-only ACANA Pacifica has a stable product URL without premature indexing', () => {
  const id = 'cmd-source-4c1d8462a78eb6de';
  const path = '/producto/acana-highest-protein-pacifica';
  assert.equal(productHref(id), path);
  assert.equal(seoProductForPath(path)?.id, id);
  assert.equal(seoProductForPath(path)?.indexable, false);
});

test('the verified product release has unique Spanish source content and crawlable category links', async () => {
  const released = seoProducts.filter(product => product.indexable &&
    !product.searchListingWithoutPurchase && !heyboConfirmationFamilies.has(product.id));
  assert.equal(released.length, 420);
  const descriptions = new Set();
  const titles = new Set();
  for (const product of released) {
    if (!catalogProducts.some(item => item.id === product.id)) continue;
    const html = await seoDocument(product.path);
    const title = html.match(/<h1>([^<]+)<\/h1>/u)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/u)?.[1];
    assert.ok(title && description, product.path);
    assert.equal(titles.has(title.toLocaleLowerCase('es')), false, product.path);
    titles.add(title.toLocaleLowerCase('es'));
    assert.doesNotMatch(title + description, /[А-Яа-яЁё]/u, product.path);
    const main = html.match(/<main[^>]*>([\s\S]+?)<\/main>/u)?.[1];
    assert.ok(main, product.path);
    assert.doesNotMatch(main, /[А-Яа-яЁёІіЇїЄєҐґ]/u, product.path);
    assert.match(html, /<img src="[^"]+" alt="[^"]+" width="640" height="640">/u, product.path);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/u, product.path);
    assert.equal(descriptions.has(description), false, product.path);
    descriptions.add(description);
    const category = await seoDocument(product.categoryPath);
    assert.ok(category.includes(`href="${product.path}"`), product.path);
  }
});

test('released editorial products serve the same verified Spanish copy as the storefront', async () => {
  const editorial = { ...catalogEditorialCats, ...catalogEditorialDogs,
    ...catalogEditorialRoyalCanin, ...catalogEditorialLeonardo, ...catalogEditorialHeld,
    ...catalogEditorialChuruDog, ...catalogEditorialAcanaWet, ...catalogEditorialChuruCat,
    ...catalogEditorialNext, ...catalogEditorialOpenAudit, ...catalogEditorialRoyalCaninNext,
    ...catalogEditorialRoyalCaninWave3, ...catalogEditorialLeonardoWave4, ...catalogEditorialLeonardoWave5,
    ...catalogEditorialWave6, ...catalogEditorialWave7,
    ...catalogEditorialLeonardoCorrections };
  const releasedEditorial = Object.entries(editorial)
    .filter(([id]) => seoProducts.some(product => product.id === id && product.indexable));
  assert.equal(releasedEditorial.length, 159);
  for (const [id, copy] of releasedEditorial) {
    const path = productHref(id);
    const html = await seoDocument(path);
    assert.ok(copy.source && copy.esDescription.length > 100, id);
    assert.ok(html.includes(copy.esDescription.replace(/&/gu, '&amp;')), id);
    for (const fact of copy.esDetails) assert.ok(html.includes(fact), `${id}: ${fact}`);
  }
});

test('the three corrected Leonardo recipes match source names and redirect old URLs', async () => {
  const legacy = {
    'leonardo-wet-senior-beef': '/producto/leonardo-finest-selection-senior-pure-beef',
    'leonardo-wet-beef-vegetables': '/producto/leonardo-finest-selection-beef-vegetables',
    'leonardo-wet-venison-blueberries': '/producto/leonardo-finest-selection-venison-blueberries'
  };
  for (const [id, copy] of Object.entries(catalogEditorialLeonardoCorrections)) {
    const product = catalogProducts.find(item => item.id === id);
    const seo = seoProductForPath(productHref(id));
    assert.equal(product.name, copy.name, id);
    assert.equal(product.description, copy.description, id);
    assert.equal(editorialEs[product.name], copy.esName, id);
    assert.equal(editorialUk[product.name], copy.ukName, id);
    assert.equal(editorialEs[product.description], copy.esDescription, id);
    assert.equal(editorialUk[product.description], copy.ukDescription, id);
    assert.equal(seo.indexable, true, id);
    const html = await seoDocument(seo.path);
    assert.ok(html.includes(`<h1>${copy.esName} - comida húmeda para gatos`), id);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/u, id);
    let status;
    let headers;
    const response = { writeHead(code, values) { status = code; headers = values; }, end() {} };
    assert.equal(await serveSeo({ method: 'GET', url: legacy[id] }, response, legacy[id]), true);
    assert.equal(status, 301, id);
    assert.equal(headers.Location, seo.path, id);
  }
});

test('new Leonardo recipe names and old paths resolve to the verified product', async () => {
  const legacy = {
    'leonardo-wet-senior-chicken': '/producto/leonardo-finest-selection-senior-pure-chicken',
    'leonardo-wet-quality-poultry': '/producto/leonardo-quality-selection-poultry'
  };
  for (const [id, oldPath] of Object.entries(legacy)) {
    const copy = catalogEditorialLeonardoWave5[id];
    const product = catalogProducts.find(item => item.id === id);
    const seo = seoProductForPath(productHref(id));
    assert.equal(product.name, copy.name);
    assert.equal(product.image.alt, copy.name);
    assert.equal(editorialEs[product.name], copy.esName);
    assert.equal(editorialUk[product.name], copy.ukName);
    assert.equal(product.description, copy.description);
    assert.equal(seo.indexable, true);
    let status;
    let headers;
    const response = { writeHead(code, values) { status = code; headers = values; }, end() {} };
    assert.equal(await serveSeo({ method: 'GET', url: oldPath }, response, oldPath), true);
    assert.equal(status, 301);
    assert.equal(headers.Location, seo.path);
  }
});

test('Pulled Beef recipes have distinct names and redirect the five old paths', async () => {
  const legacy = {
    'leonardo-wet-pulled-beef': '/producto/leonardo-pulled-beef-beef',
    'leonardo-wet-pulled-chicken': '/producto/leonardo-pulled-beef-chicken',
    'leonardo-wet-pulled-duck': '/producto/leonardo-pulled-beef-duck',
    'leonardo-wet-pulled-lamb': '/producto/leonardo-pulled-beef-lamb',
    'leonardo-wet-pulled-turkey': '/producto/leonardo-pulled-beef-turkey'
  };
  for (const [id, oldPath] of Object.entries(legacy)) {
    const copy = catalogEditorialWave6[id];
    const product = catalogProducts.find(item => item.id === id);
    const seo = seoProductForPath(productHref(id));
    assert.equal(product.name, copy.name, id);
    assert.equal(product.image.alt, copy.name, id);
    assert.equal(editorialEs[product.name], copy.esName, id);
    assert.equal(editorialUk[product.name], copy.ukName, id);
    assert.equal(product.description, copy.description, id);
    assert.equal(seo.indexable, true, id);
    let status;
    let headers;
    const response = { writeHead(code, values) { status = code; headers = values; }, end() {} };
    assert.equal(await serveSeo({ method: 'GET', url: oldPath }, response, oldPath), true);
    assert.equal(status, 301, id);
    assert.equal(headers.Location, seo.path, id);
  }
});

test('Churu cat sale units retain their price formats and show the verified recipe', () => {
  for (const [id, copy] of Object.entries(catalogEditorialChuruCat)) {
    const product = catalogProducts.find(entry => entry.id === id);
    assert.equal(product?.description, copy.description, id);
    assert.equal(product.variants.length, 3, id);
    for (const variant of product.variants) {
      const html = accessoryDetail(product, {
        crumbs: () => '', imageBlock: () => '', escape: String,
        icon: () => '<svg></svg>', favorites: [], goodTogether: () => '',
        money: value => `${value} €`, variantId: variant.id
      });
      assert.ok(html.includes(copy.description), `${id}: ${variant.id}`);
    }
    assert.match(product.variants[2].description, /12 закрытых пачек|Короб из 12 закрытых пачек/u);
  }
});

test('former thin pages and new Churu formats use verified recipe copy', async () => {
  const verified = ['leonardo-fresh-beef', 'leonardo-fresh-duck', 'leonardo-fresh-salmon',
    'dog-rc-mini-adult', 'dog-rc-medium-adult', 'dog-rc-mini-digestive',
    'dog-ownat-ultra-medium', 'dog-ownat-just-gf-chicken', 'dog-ownat-gf-prime',
    'dog-ownat-author-duck'];
  for (const id of verified) {
    const product = seoProducts.find(entry => entry.id === id);
    assert.equal(product?.indexable, true, id);
    const html = await seoDocument(product.path);
    assert.ok(html.includes(catalogEditorialHeld[id].esDescription.replace(/&/gu, '&amp;')), id);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
  }
  for (const id of ['churu-dog-tuna-pack4', 'churu-dog-salmon-pack8', 'churu-dog-chicken-bites']) {
    const product = seoProducts.find(entry => entry.id === id);
    assert.equal(product?.indexable, true, id);
    const html = await seoDocument(product.path);
    assert.ok(html.includes(catalogEditorialChuruDog[id].esDescription), id);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
  }
});

test('catalog landing and the released category are indexable', async () => {
  const catalog = await seoDocument('/catalogo');
  assert.doesNotMatch(catalog, /<meta name="robots" content="noindex/u);
  assert.match(catalog, /<h1 class="page-title">Catálogo para gatos y perros<\/h1>/u);
  const footer = catalog.match(/<footer class="footer">[\s\S]+?<\/footer>/u)?.[0];
  assert.ok(footer?.includes('href="/catalogo/gatos/pienso-seco"'));
  for (const prefix of ['', '/ru', '/uk']) {
    const initial = await seoDocument(`${prefix}/catalogo`);
    assert.equal((initial.match(/class="product-card real-product-card cat-food-ssr-card"/gu) || []).length, 24);
    assert.equal((initial.match(/class="product-price"/gu) || []).length, 24);
    assert.match(initial, /<div class="product-media"><img src="[^"]+" loading="eager"/u);
    assert.doesNotMatch(initial, /class="article-card"/u);
  }
  const filtered = await seoDocument('/ru/catalogo', null, null, 'pet=dog&shown=48');
  assert.equal((filtered.match(/class="product-card real-product-card cat-food-ssr-card"/gu) || []).length, 48);
  assert.match(filtered, /\/ru\/catalogo\?pet=dog&amp;shown=72/u);
  assert.equal(await seoDocument('/revista/unknown'), null);
  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  assert.equal(seoCategoryPath('cat', 'dry-food'), '/catalogo/gatos/pienso-seco');
  for (const category of seoCategories) {
    const html = await seoDocument(category.path);
    if (category.indexable) assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
    else assert.match(html, /<meta name="robots" content="noindex,follow">/u);
    assert.ok(html.includes(`<h1 class="page-title">${category.title}</h1>`));
    assert.equal(sitemap.includes(category.path), Boolean(category.indexable));
  }
});


test('previous localized journal links redirect permanently and preserve the query', async () => {
  for (const [path, target] of [
    ['/ru/revista', '/ru/zhurnal'],
    ['/uk/revista/play', '/uk/zhurnal/ihry-z-ulublentsem']
  ]) {
    const response = {
      writeHead(status, headers) {
        assert.equal(status, 301);
        assert.equal(headers.Location, target + '?utm_source=journal');
      },
      end() {}
    };
    assert.equal(await serveSeo({ method: 'GET', url: path + '?utm_source=journal' }, response, path), true);
  }
});

test('archived snacks and bandanas are gone in all storefront languages', async () => {
  const { archivedTreatIds } = await import('../catalog-policy.js');
  const { seoProductSlugs } = await import('../seo-product-slugs.js');
  const { products } = await import('../data.js');
  assert.equal(archivedTreatIds.length,11);
  assert.ok(products.every(p => !archivedTreatIds.includes(p.id)));
  for (const id of ['tc-b121011ccc','tc-84ace3f3f7']) assert.ok(products.some(p => p.id === id));
  for (const slug of ['bandana-pumpkin-mood', 'bandana-birthday-star', ...archivedTreatIds.map(id => seoProductSlugs[id])]) {
    const path = '/producto/' + slug;
    assert.equal(seoProducts.some(product => product.path === path), false);
    for (const prefix of ['', '/ru', '/uk']) {
      const localizedPath = prefix + path;
      const response = {
        writeHead(status, headers) { this.status = status; this.headers = headers; },
        end(body) { this.body = body; }
      };
      assert.equal(await serveSeo({ method: 'GET', url: localizedPath }, response, localizedPath), true);
      assert.equal(response.status, 410);
      assert.equal(response.headers['X-Robots-Tag'], 'noindex');
      assert.match(response.body, new RegExp('href="' + prefix + '/catalogo"'));
    }
  }
});

test('Royal Canin veterinary diets are removed while retail Care stays published', async () => {
  for (const id of retiredRoyalCaninVeterinaryIds) {
    const path = '/producto/' + seoProductSlugs[id];
    assert.equal(catalogProducts.some(product => product.id === id), false, id);
    assert.equal(seoProductForPath(path), null, path);
    for (const language of ['es', 'ru', 'uk']) {
      const url = storefrontHref(path, language);
      const response = { writeHead(status) { this.status = status; }, end() {} };
      assert.equal(await serveSeo({ method: 'HEAD', url }, response, url), true, url);
      assert.equal(response.status, 410, url);
    }
  }
  assert.equal(seoProductForPath(productHref('rc-urinary')).indexable, true);
  assert.equal(seoProductForPath(productHref('rc-digestive')).indexable, true);
});

test('the updated travel guide stays on its three established URLs', async () => {
  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  const expected = [
    ['es', '/revista/travel', 'Viajar con tu mascota'],
    ['ru', '/ru/zhurnal/puteshestvie-s-pitomtsem', 'Путешествие с питомцем'],
    ['uk', '/uk/zhurnal/podorozh-z-ulublentsem', 'Подорож з улюбленцем']
  ];
  for (const [language, path, title] of expected) {
    assert.equal(journalPath(language, 'travel'), path);
    const article = journalArticles(language).find(item => item.id === 'travel');
    assert.ok([article.intro, ...article.sections.flatMap(section => section.paragraphs)]
      .join(' ').split(/\s+/u).length >= 700, path);
    assert.deepEqual(article.sections.map(section => section.id),
      ['documents', 'eu-entry', 'entry-documents', 'before', 'route', 'carriers', 'medication', 'bag', 'day', 'arrival']);
    const entryRules = article.sections.find(section => section.id === 'eu-entry').paragraphs.join(' ');
    assert.match(entryRules, /30.*0,5.*90/u);
    assert.ok(article.sources.some(source => new URL(source.url).hostname === 'www.mapa.gob.es'));
    const html = await seoDocument(path);
    assert.ok(html.includes(`<h1>${title}</h1>`), path);
    assert.match(html, /"dateModified":"2026-12-01"/u);
    assert.ok(sitemap.includes(`<loc>https://catmandog.es${path}</loc>\n    <lastmod>2026-12-01</lastmod>`), path);
  }
});


test('editorial photo sets use responsive R2 images with localized alt text and captions', async () => {
  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  for (const id of ['home', 'play', 'travel']) {
    const coverAlts = new Set();
    const figureAlts = new Set();
    const captions = new Set();
    for (const language of journalLanguages) {
      const article = journalArticles(language).find(item => item.id === id);
      const html = await seoDocument(journalPath(language, id));
      const [figure] = article.sections.flatMap(section => section.photo ? [section.photo] : []);
      coverAlts.add(article.cover.alt);
      figureAlts.add(figure.alt);
      captions.add(figure.caption);
      assert.match(html, /<div class="editorial-cover[^"]*"><div class="article-photo"><img [^>]*width="1200" height="800" fetchpriority="high"/u);
      assert.match(html, /<figure class="editorial-figure"><img [^>]*srcset="[^"]+" sizes="[^"]+" width="960" height="640" loading="lazy"/u);
      const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/u)[1]);
      assert.deepEqual(schema.image, [article.cover.src, figure.src]);
      const row = sitemap.split('<url>').find(entry => entry.startsWith(`<loc>https://catmandog.es${journalPath(language, id)}</loc>`));
      for (const url of schema.image) assert.ok(row.includes(`<image:loc>${url}</image:loc>`), url);
    }
    assert.equal(coverAlts.size, journalLanguages.length);
    assert.equal(figureAlts.size, journalLanguages.length);
    assert.equal(captions.size, journalLanguages.length);
  }
});

test('Ukrainian product SEO preserves apostrophes in metadata and copy', async () => {
  const path = storefrontHref(productHref('cmd-market-005'), 'uk');
  const html = await seoDocument(path);
  assert.match(html, /<title>[^<]*м&#39;яч/u);
  assert.match(html, /<meta name="description" content="[^"]*м&#39;яч/u);
  assert.match(html, /<h1>[^<]*м&#39;яч/u);
  assert.match(html, /<p class="editorial-deck">[^<]*м&#39;яч/u);
});

test('owner-approved request listings enter organic search without marking goods in stock', async () => {
  const requestOnly = seoProducts.filter(product => product.searchListingWithoutPurchase);
  assert.equal(requestOnly.length, 97);
  const heybo = seoProducts.filter(product => heyboConfirmationFamilies.has(product.id));
  assert.equal(heybo.length, 11);
  const hill = requestOnly.find(product => product.id === 'hills-ster');
  const variants = [{
    product_id: hill.id, variant_id: 'hill-test', label: '1 kg',
    brand: "Hill’s", name: 'Hill’s Science Plan Sterilised Cat Adult Chicken',
    sale_status: 'unavailable', source_price_cents: 1590, price_confirmed: true,
    availability: 'unavailable', stock_quantity: 0
  }, {
    product_id: 'heybopet-feeder', variant_id: 'heybo-test', label: '4 L',
    brand: 'Heybo Pet', name: 'Heybo Pet', sale_status: 'preorder', source_price_cents: 10499,
    price_confirmed: true, availability: 'source_on_demand', stock_quantity: 0
  }];
  const db = { async query(sql) {
    return { rows: sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ? variants : [] };
  } };
  const path = productHref('heybopet-feeder');
  for (const prefix of ['', '/ru', '/uk']) {
    const hillHtml = await seoDocument(prefix + hill.path, db);
    const heyboHtml = await seoDocument(prefix + path, db);
    assert.doesNotMatch(hillHtml, /noindex|schema\.org\/InStock/u);
    assert.equal(heyboHtml, null);
    const res = { writeHead(status, headers) { this.status=status; this.headers=headers; }, end() {} };
    await serveSeo({ method:'GET' }, res, prefix + path, db);
    assert.equal(res.status, 404);
    assert.equal(res.headers['X-Robots-Tag'], 'noindex');
    const invalid = await seoDocument(prefix + hill.path, db, 'invalid');
    assert.match(invalid, /noindex,follow/u);
  }
  const sitemap = { writeHead() {}, end(body) { this.body = body; } };
  await serveSeo({ method:'GET' }, sitemap, '/sitemap.xml', db);
  assert.ok(sitemap.body.includes(hill.path));
  assert.ok(!sitemap.body.includes(path));
});

test('removed gift concepts and Little Elf have no storefront listing or product content', async () => {
  for (const id of ['gift-visit','gift-season','gift-personal','elf-hat']) {
    assert.equal(catalogProducts.some(product => product.id === id), false);
    for (const prefix of ['', '/ru', '/uk']) {
      const path = prefix + '/producto/' + seoProductSlugs[id];
      let code;
      const response = { writeHead(status) { code = status; }, end(body) { this.body = body; } };
      await serveSeo({ method: 'GET', url: path }, response, path);
      assert.equal(code, 410, path);
      assert.doesNotMatch(response.body, /Little Elf|в гости с подарком|его особенный день|праздник с хвостиком/i);
    }
  }
});

test('litter and tray landings list their own products in each language', async () => {
  const landings = [
    ['/catalogo/gatos/arena', 'yagu-2170005', 'yagu-9235142'],
    ['/catalogo/gatos/areneros', 'yagu-9235142', 'yagu-2170005']
  ];
  for (const [path, includedId, excludedId] of landings) {
    for (const lang of ['es','ru','uk']) {
      const current = storefrontHref(path, lang);
      const html = await seoDocument(current);
      assert.doesNotMatch(html, /noindex/u);
      assert.ok(html.includes(`href="https://catmandog.es${current}"`), current);
      assert.ok(html.includes(`href="${storefrontHref(productHref(includedId), lang)}"`), current);
      assert.ok(!html.includes(`href="${storefrontHref(productHref(excludedId), lang)}"`), current);
      assert.ok([...html.matchAll(/<a class="article-card" href="[^"]*\/producto\//gu)].length >= 9, current);
      const delivery = html.match(/<p class="lead" data-litter-delivery[^>]*>(.*?)<\/p>/u);
      assert.equal(Boolean(delivery), path.endsWith('/arena'), current);
      if (delivery) {
        assert.match(delivery[1], /17:00/u);
        assert.ok(delivery[1].includes(`href="${storefrontHref('/#/info/delivery', lang)}"`), current);
      }
    }
  }
});

test('cat food storefronts localize each route and link only eligible delivery variants', async () => {
  const catFood = { category: 'Корм', pet: 'cat', price_confirmed: true,
    sale_status: 'available', availability: 'on_hand', stock_quantity: 0 };
  const rows = [
    { ...catFood, product_id: 'rc-sterilised', variant_id: 'dry-delivery', name: 'Royal Canin Sterilised 37',
      food_type: 'dry', source_price_cents: 1590, brand: 'Royal Canin', label: '2 kg' },
    { ...catFood, product_id: 'rc-kitten-jelly', variant_id: 'wet-delivery', name: 'Royal Canin Kitten',
      food_type: 'wet', source_price_cents: 149, brand: 'Royal Canin', label: '85 g' },
    { ...catFood, product_id: 'rc-sterilised', variant_id: 'dry-unavailable', name: 'Royal Canin Sterilised 37',
      food_type: 'dry', source_price_cents: 990, sale_status: 'unavailable' },
    { ...catFood, product_id: 'rc-kitten-jelly', variant_id: 'treat', name: 'Treat',
      category: 'Лакомства', food_type: 'wet', source_price_cents: 249 }
  ];
  const db = { async query(sql) {
    return { rows: sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ? rows : [] };
  } };
  const sitemap = { writeHead() {}, end(body) { this.body = body; } };
  await serveSeo({ method: 'GET' }, sitemap, '/sitemap.xml', db);
  for (const language of ['es', 'ru', 'uk']) {
    for (const basePath of [catFoodPath, valenciaCatFoodPath]) {
      const path = storefrontHref(basePath, language);
      const html = await seoDocument(path, db);
      assert.ok(html.includes(`<html lang="${language}">`), path);
      assert.ok(html.includes(`rel="canonical" href="https://catmandog.es${path}"`), path);
      assert.ok(sitemap.body.includes(`<loc>https://catmandog.es${path}</loc>`), path);
      assert.doesNotMatch(html, /noindex/u);
      for (const lang of ['es', 'ru', 'uk'])
        assert.ok(html.includes(`hreflang="${lang}" href="https://catmandog.es${storefrontHref(basePath, lang)}"`));
      assert.match(html, /data-listing-sku="dry-delivery/u);
      assert.match(html, /data-listing-sku="wet-delivery/u);
      assert.doesNotMatch(html, /data-listing-sku="dry-unavailable|data-listing-sku="treat/u);
      const main = html.match(/<main id="app"[^>]*>([\s\S]*?)<\/main>/u)[1];
      assert.equal(main.includes('17:00'), basePath === valenciaCatFoodPath);
      const navigation = main.match(/<nav class="catalog-food-links"[^>]*>([\s\S]*?)<\/nav>/u)[1];
      assert.match(navigation, /#cat-food-dry/);
      assert.match(navigation, /#cat-food-wet/);
      assert.doesNotMatch(navigation.replaceAll(`href="${path}#`, 'href="#'), /href="\//u);
    }
    for (const path of ['/catalogo', '/selecciones/gatos', '/selecciones/perros',
      '/catalogo/gatos/pienso-seco', '/catalogo/gatos/comida-humeda', '/catalogo/perros/pienso-seco']) {
      const html = await seoDocument(storefrontHref(path, language));
      const main = html.match(/<main id="app"[^>]*>([\s\S]*?)<\/main>/u)[1];
      const footer = html.match(/<footer class="footer">[\s\S]+?<\/footer>/u)?.[0];
      assert.doesNotMatch(main, /catalog-food-links/u, path);
      for (const target of [catFoodPath, valenciaCatFoodPath, dogFoodPath, kittenFoodPath]) {
        assert.ok(footer?.includes(`href="${storefrontHref(target, language)}"`), path);
      }
    }
  }
});

test('dog food and Royal Canin kitten storefronts expose localized, buyable selections and category links', async () => {
  const available = { category: 'Корм', price_confirmed: true, source_price_cents: 1590,
    sale_status: 'available', availability: 'on_hand', stock_quantity: 0 };
  const rows = [
    { ...available, pet: 'dog', food_type: 'dry', product_id: 'rc-labrador-adult-3kg',
      variant_id: 'dog-dry', name: 'Royal Canin Labrador Retriever Adult' },
    { ...available, pet: 'dog', food_type: 'wet', product_id: 'rc-labrador-adult-wet-140g',
      variant_id: 'dog-wet', name: 'Royal Canin Labrador Retriever Adult en salsa' },
    { ...available, pet: 'cat', food_type: 'dry', product_id: 'rc-kitten',
      variant_id: 'kitten-dry', name: 'Royal Canin Kitten Sterilised' },
    { ...available, pet: 'cat', food_type: 'wet', product_id: 'rc-kitten-jelly',
      variant_id: 'kitten-wet', name: 'Royal Canin Kitten en gelatina' },
    { ...available, pet: 'cat', food_type: 'wet', product_id: 'royalcanin-04439e9c',
      variant_id: 'kitten-unavailable', name: 'Royal Canin Kitten Sterilised en gelatina', sale_status: 'unavailable' },
    { ...available, pet: 'cat', food_type: 'dry', product_id: 'rc-sterilised',
      variant_id: 'adult-cat', name: 'Royal Canin Sterilised 37' }
  ];
  const db = { async query(sql) {
    return { rows: sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ? rows : [] };
  } };
  const sitemap = { writeHead() {}, end(body) { this.body = body; } };
  await serveSeo({ method: 'GET' }, sitemap, '/sitemap.xml', db);

  for (const language of ['es', 'ru', 'uk']) {
    const href = path => storefrontHref(path, language);
    for (const [path, included, excluded] of [
      [dogFoodPath, /data-listing-sku="dog-dry[\s\S]*data-listing-sku="dog-wet/u, /data-listing-sku="kitten-|data-listing-sku="adult-cat/u],
      [kittenFoodPath, /data-listing-sku="kitten-dry[\s\S]*data-listing-sku="kitten-wet/u, /data-listing-sku="dog-|data-listing-sku="adult-cat|data-listing-sku="kitten-unavailable/u]
    ]) {
      const current = href(path);
      const html = await seoDocument(current, db);
      assert.ok(html.includes(`<html lang="${language}">`), current);
      assert.ok(html.includes(`rel="canonical" href="https://catmandog.es${current}"`), current);
      assert.ok(sitemap.body.includes(`<loc>https://catmandog.es${current}</loc>`), current);
      for (const lang of ['es', 'ru', 'uk'])
        assert.ok(html.includes(`hreflang="${lang}" href="https://catmandog.es${storefrontHref(path, lang)}"`));
      assert.doesNotMatch(html, /noindex/u);
      assert.match(html, included);
      assert.doesNotMatch(html, excluded);
      assert.match(html, /15,90/u);
      if (path === dogFoodPath) {
        assert.match(html, /17:00/u);
        assert.ok(html.includes(`href="${href(dryDogFoodPath)}"`));
      }
    }
    for (const path of ['/', '/catalogo']) {
      const html = await seoDocument(href(path), db);
      const footer = html.match(/<footer class="footer">[\s\S]+?<\/footer>/u)?.[0];
      assert.ok(footer, href(path));
      for (const target of [catFoodPath, dogFoodPath, '/catalogo/gatos/arena'])
        assert.ok(footer.includes(`href="${href(target)}"`), `${href(path)} → ${href(target)}`);
      const main = html.match(/<main id="app"[^>]*>[\s\S]+?<\/main>/u)?.[0];
      assert.ok(main, href(path));
      for (const target of [catFoodPath, dogFoodPath, valenciaCatFoodPath,
        ...seoCategories.filter(category => category.indexable).map(category => category.path)]) {
        assert.ok(footer.includes(`href="${href(target)}"`), href(target));
        assert.ok(!main.includes(`href="${href(target)}"`), href(target));
      }
      if (path === '/catalogo') {
        const dogHtml = await seoDocument(href(path), db, null, 'pet=dog');
        const dogMain = dogHtml.match(/<main id="app"[^>]*>[\s\S]+?<\/main>/u)?.[0];
        assert.ok(dogMain, href(path));
        assert.doesNotMatch(dogMain, /catalog-food-links|pet-tabs|catalog-initial-directory|%D0%9D%D0%B0%D0%BF%D0%BE%D0%BB%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D1%8C/iu);
        assert.match(dogMain, /pet=dog/u);
      }
    }
    for (const [page, target] of [
      [journalPath(language, 'choosing-cat-food'), catFoodPath]
    ]) {
      const html = await seoDocument(href(page), db);
      assert.ok(html.includes(`href="${href(target)}"`), page);
    }
  }
});

test('toy, window shelf and cat grooming pages publish only buyable products for their intent in all languages', async () => {
  const available = { pet: 'cat', price_confirmed: true,
    source_price_cents: 1590, sale_status: 'available', availability: 'on_hand', stock_quantity: 0 };
  const rows = [
    { ...available, product_id: 'yagu-M0295-studio', variant_id: 'cat-shampoo',
      name: 'Menforsan shampoo', source_price_cents: 791 },
    { ...available, product_id: 'yagu-7510082-studio', variant_id: 'cat-nail-scissors',
      name: 'Duvo+ nail scissors', source_price_cents: 1299 },
    { ...available, pet: 'dog', product_id: 'yagu-7510074-studio', variant_id: 'dog-nail-clippers',
      name: 'Duvo+ dog nail clippers' },
    { ...available, product_id: 'tc-84ace3f3f7', variant_id: 'cat-malt-paste', name: 'GimCat Malt-Soft' },
    { ...available, product_id: 'cmd-market-009', variant_id: 'textile-lint-roller', name: 'Lint roller' },
    { ...available, pet: 'dog', product_id: 'yagu-7514503-activity', variant_id: 'dog-ball', name: 'Duvo+ ball',
      source_price_cents: 500 },
    { ...available, pet: 'dog', product_id: 'yagu-7571307-studio', variant_id: 'dog-unavailable', name: 'Duvo+ bull',
      sale_status: 'unavailable' },
    { ...available, pet: 'dog', product_id: 'dog-yagu-harness-blue', variant_id: 'dog-harness', name: 'Yagu harness' },
    { ...available, pet: 'dog', product_id: 'yagu-7515987-studio', variant_id: 'dog-lick-mat', name: 'Duvo+ lick mat' },
    { ...available, product_id: 'yagu-7517019', variant_id: 'cat-mice', name: 'Duvo+ mice' },
    { ...available, product_id: 'yagu-7517019', variant_id: 'cat-mice-second', name: 'Duvo+ mice' },
    { ...available, product_id: 'yagu-7517046', variant_id: 'cat-unavailable', name: 'Duvo+ wand', sale_status: 'unavailable' },
    { ...available, product_id: 'yagu-misi-pana', variant_id: 'cat-bed', name: 'Yagu Misi Pana' },
    { ...available, product_id: 'cats-atelier-sh-w-f75-g', variant_id: 'window-75', name: 'Cat’s Atelier Flat 75',
      source_price_cents: 15500 },
    { ...available, product_id: 'cats-atelier-sh-m-da100', variant_id: 'wall-shelf', name: 'Cat’s Atelier wall shelf' },
    { ...available, product_id: 'cats-atelier-co-m-60', variant_id: 'shelf-cover', name: 'Cat’s Atelier shelf cover' },
    { ...available, product_id: 'yagu-duvo-balcony-net', variant_id: 'balcony-net', name: 'Duvo+ balcony net' }
  ];
  const db = { async query(sql) {
    return { rows: sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ? rows : [] };
  } };
  const sitemap = { writeHead() {}, end(body) { this.body = body; } };
  await serveSeo({ method: 'GET' }, sitemap, '/sitemap.xml', db);

  for (const language of ['es', 'ru', 'uk']) {
    const home = await seoDocument(storefrontHref('/', language));
    const [main, footer] = ['main', 'footer'].map(tag => home.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?</${tag}>`, 'u'))[0]);
    for (const [path, included, excluded, timing, price] of [
      [catToysPath, /data-listing-sku="cat-mice"/u, /cat-mice-second|cat-unavailable|cat-bed|window-75|balcony-net|dog-ball/u, /17:00/u, /15,90/u],
      [catWindowShelvesPath, /data-listing-sku="window-75"/u, /cat-mice|cat-unavailable|cat-bed|balcony-net|wall-shelf|shelf-cover|dog-ball/u, /Cat’s Atelier/u, /155,00/u],
      [dogToysPath, /data-listing-sku="dog-ball"/u, /dog-unavailable|dog-harness|dog-lick-mat|cat-mice|window-75/u, /17:00/u, /5,00/u],
      [catGroomingPath, /data-listing-sku="cat-shampoo"[\s\S]*data-listing-sku="cat-nail-scissors"/u,
        /dog-nail-clippers|cat-malt-paste|textile-lint-roller|data-listing-sku="dog-ball/u, /17:00/u, /7,91[\s\S]+12,99/u]
    ]) {
      const current = storefrontHref(path, language);
      const html = await seoDocument(current, db);
      assert.ok(footer.includes(`href="${current}"`), current);
      assert.ok(!main.includes(`href="${current}"`), current);
      assert.ok(html.includes(`rel="canonical" href="https://catmandog.es${current}"`), current);
      assert.ok(sitemap.body.includes(`<loc>https://catmandog.es${current}</loc>`), current);
      for (const alternate of ['es', 'ru', 'uk'])
        assert.ok(html.includes(`hreflang="${alternate}" href="https://catmandog.es${storefrontHref(path, alternate)}"`));
      assert.doesNotMatch(html, /noindex/u);
      assert.match(html, included);
      assert.doesNotMatch(html, excluded);
      assert.match(html, timing);
      assert.match(html, price);
      if (path === catWindowShelvesPath) assert.doesNotMatch(html, /24-48|2-4/u);
    }
  }
});

test('cat fountain storefront only shows published HeyboPet models and other brands', async () => {
  const available = { pet: 'cat', price_confirmed: true, source_price_cents: 5490,
    sale_status: 'available', availability: 'on_hand', stock_quantity: 0 };
  const rows = [
    { ...available, product_id: 'heybopet-hb-pwfs-s30s', variant_id: 'heybopet-hb-pwfs-s30s-white',
      name: 'HeyboPet fountain', stock_quantity: 2 },
    { ...available, product_id: 'heybopet-hb-pwfs-s30s', variant_id: 'heybopet-hb-pwfs-s30s-black', name: 'HeyboPet fountain' },
    { ...available, product_id: 'heybopet-faucet-fountain', variant_id: 'request-fountain',
      name: 'HeyboPet faucet', sale_status: 'preorder', source_price_cents: 3495 },
    { ...available, product_id: 'heybopet-app-fountain', variant_id: 'unavailable-fountain',
      name: 'HeyboPet app', sale_status: 'unavailable' },
    { ...available, product_id: 'heybopet-pwf-filters-3', variant_id: 'heybopet-pwf-filters-3-box',
      name: 'HeyboPet PWF', source_price_cents: 699, stock_quantity: 3 },
    { ...available, product_id: 'yagu-7815320', variant_id: 'ebi-filter',
      name: 'EBI Mango / Cascade', source_price_cents: 720 },
    { ...available, product_id: 'heybopet-feeder', variant_id: 'feeder', name: 'HeyboPet feeder' }
  ];
  const db = { async query(sql) {
    return { rows: sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ? rows : [] };
  } };
  const sitemap = { writeHead() {}, end(body) { this.body = body; } };
  await serveSeo({ method: 'GET' }, sitemap, '/sitemap.xml', db);

  for (const language of ['es', 'ru', 'uk']) {
    const path = storefrontHref(catFountainsPath, language);
    const html = await seoDocument(path, db);
    const home = await seoDocument(storefrontHref('/', language));
    assert.ok(home.match(/<footer[\s\S]+?<\/footer>/u)?.[0].includes(`href="${path}"`), path);
    assert.ok(!home.match(/<main[\s\S]+?<\/main>/u)?.[0].includes(`href="${path}"`), path);
    assert.ok(html.includes(`rel="canonical" href="https://catmandog.es${path}"`));
    assert.ok(sitemap.body.includes(`<loc>https://catmandog.es${path}</loc>`));
    for (const alternate of ['es', 'ru', 'uk'])
      assert.ok(html.includes(`hreflang="${alternate}" href="https://catmandog.es${storefrontHref(catFountainsPath, alternate)}"`));
    const sections = [...html.matchAll(/<section class="cat-food-shelf" aria-labelledby="accessory-(\w+)-title">([\s\S]+?)<\/section>/gu)];
    assert.deepEqual(sections.map(([, id, body]) => [id, [...body.matchAll(/data-listing-sku="([^"]+)"/gu)].map(match => match[1])]), [
      ['stock', ['heybopet-hb-pwfs-s30s-white']], ['filters', ['heybopet-pwf-filters-3-box', 'ebi-filter']]
    ]);
    assert.doesNotMatch(html, /noindex|heybopet-hb-pwfs-s30s-black|request-fountain|unavailable-fountain|data-listing-sku="feeder/u);
    assert.match(sections[0][2], /54,90/u);
    assert.match(sections[1][2], /6,99[\s\S]+7,20/u);
  }
});

test('both dog ORIJEN filter URLs show the same complete list in each locale', async () => {
  const available = { category: 'Корм', food_type: 'dry', price_confirmed: true, source_price_cents: 2499,
    sale_status: 'available', availability: 'on_hand', stock_quantity: 0 };
  const rows = [
    { ...available, product_id: 'dog-orijen-original', variant_id: 'original-variant',
      name: 'Orijen Original Dog', pet: 'dog', brand: 'Orijen' },
    { ...available, product_id: 'cmd-source-6d56f8fb416a81c4', variant_id: 'red-variant',
      name: 'ORIJEN Regional Red', pet: 'dog', brand: 'ORIJEN' },
    { ...available, product_id: 'acana-adult-dog', variant_id: 'acana-variant',
      name: 'ACANA Adult Dog', pet: 'dog', brand: 'ACANA' },
    { ...available, product_id: 'orijen-original', variant_id: 'cat-variant',
      name: 'Orijen Original Cat', pet: 'cat', brand: 'Orijen' }
  ];
  const db = { async query(sql) {
    return { rows: sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ? rows : [] };
  } };
  for (const language of ['es', 'ru', 'uk']) {
    const path = storefrontHref('/catalogo', language);
    const cardIds = async params => [...(await seoDocument(path, db, null, params))
      .matchAll(/class="cat-food-ssr-product" data-product-id="([^"]+)"/gu)]
      .map(match => match[1]).sort();
    const expected = ['cmd-source-6d56f8fb416a81c4', 'dog-orijen-original'];
    assert.deepEqual(await cardIds('pet=dog&group=dry-food&brand=Orijen'), expected);
    assert.deepEqual(await cardIds('pet=dog&group=dry-food&brand=ORIJEN'), expected);
    assert.deepEqual(await cardIds('pet=dog&group=dry-food&brand=ACANA'), ['acana-adult-dog']);
    assert.deepEqual(await cardIds('pet=cat&group=dry-food&brand=Orijen'), ['orijen-original']);
  }
});

test('Spanish food titles and H1 translate wet-food textures even on request-only pages', async () => {
  const packs = catalogProducts.filter(p => p.name.endsWith(' - в соусе'));
  assert.ok(packs.some(p => p.brand === 'Advance'));
  assert.ok(packs.some(p => p.id.startsWith('hills-')));
  for (const pack of packs) {
    const path = productHref(pack.id);
    const html = await seoDocument(path);
    for (const tag of ['title','h1']) {
      const value = html.match(new RegExp('<'+tag+'[^>]*>(.*?)</'+tag+'>'))?.[1];
      assert.match(value,/en salsa/u,path);
      assert.doesNotMatch(value,/\p{Script=Cyrillic}/u,path);
    }
    assert.match(await seoDocument('/ru'+path), /<h1[^>]*>[^<]*в соусе/u, path);
  }
});

test('gift landings serve distinct, linked and localized HTML before JavaScript', async () => {
  const titles = new Set();
  for (const pet of ['gatos','perros']) {
    for (const prefix of ['', '/ru', '/uk']) {
      const path = prefix + '/regalos/' + pet;
      const html = await seoDocument(path);
      assert.ok(html.includes('rel="canonical" href="https://catmandog.es' + path + '"'));
      for (const l of ['es','ru','uk']) assert.ok(html.includes('hreflang="' + l + '" href="https://catmandog.es' + (l==='es'?'':'/'+l) + '/regalos/' + pet + '"'));
      assert.doesNotMatch(html, /#\/gift-boxes|noindex|src="undefined"/u);
      assert.equal(html.match(/<h1\b/gu)?.length, 1);
      titles.add(html.match(/<title>(.*?)<\/title>/u)[1]);
      const links = [...html.matchAll(/class="giftbox-landing-card" href="([^"]+)"/gu)].map(m=>m[1]);
      assert.equal(new Set(links).size,2);
      assert.match(html, /property="og:image" content="https:\/\/catmandog\.es\/media\//u);
      const mains = new Set();
      for (const link of links) {
        assert.ok(link.startsWith(prefix+'/producto/catmandog-casita-regalo-'+pet.slice(0,-1)+'-'));
        const detail = await seoDocument(link);
        const src = detail.match(/<main[^>]*>[\s\S]*?<img src="([^"]+)"/u)[1];
        assert.ok(detail.includes('property="og:image" content="https://catmandog.es'+src+'"'));
        mains.add(src);
      }
      assert.equal(mains.size,2);
    }
  }
  assert.equal(titles.size,6);
});
