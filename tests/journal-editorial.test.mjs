import test from 'node:test';
import assert from 'node:assert/strict';
import { journalLanguages, journalPath } from '../journal-routes.js';
import { journalArticles, renderJournalArticle } from '../journal-ui.js';

test('all journal pages have independent feedback and a relevant localized next step', () => {
  for (const language of journalLanguages) {
    for (const article of journalArticles(language)) {
      const html = renderJournalArticle(article, language);
      assert.ok(html.includes('data-journal-feedback="' + article.id + '"'));
      assert.match(html, /data-journal-next="article"/u);
      assert.match(html, /≈ \d+/u);
      for (const [, path] of html.matchAll(/data-journal-next="article" href="([^"]+)"/gu)) {
        assert.notEqual(path, journalPath(language, article.id));
        assert.ok(journalArticles(language).some(other => path === journalPath(language, other.id)));
      }
    }
  }
});

test('sterilization pages link to the real carrier and keep one discharge checklist', () => {
  for (const language of journalLanguages) {
    const article = journalArticles(language).find(item => item.id === 'cat-neutering');
    const html = renderJournalArticle(article, language);
    assert.deepEqual([...html.matchAll(/data-journal-sku="([^"]+)"/gu)].map(match => match[1]), ['cmd-market-008']);
    assert.match(html, /angelpet-transportin-blando-gris-y-rosa-008\?variant=cmd-market-008/u);
    assert.match(html, language === 'en' ? /€230/u : /230 €/u);
    assert.equal([...html.matchAll(/data-journal-check="/gu)].length, 5);
    assert.doesNotMatch(html, /Gulliver|Yommy|Leonardo Adult|data-journal-print/u);
    assert.equal(html.includes('<blockquote lang="es">'), language === 'uk');
  }
});

test('Russian sterilization article renders the supplied long-form text and reading estimate', () => {
  const article = journalArticles('ru').find(item => item.id === 'cat-neutering');
  const html = renderJournalArticle(article, 'ru');
  assert.match(html, /<h1>Стерилизация кошек и кастрация котов<\/h1>/u);
  assert.match(html, /Когда записываться, чем отличаются операции, сколько закладывать на визит и что уточнить перед выпиской/u);
  assert.match(html, /≈ 7 мин чтения/u);
  assert.match(html, /А если кот или кошка уже взрослые\?/u);
  assert.match(html, /Три фразы на испанском/u);
  assert.match(html, /Сохранил\(а\) круглосуточный или экстренный номер клиники/u);
  assert.match(html, /Кабинете питомца CatManDog/u);
  assert.match(html, /<\/strong> - до первой течки/u);
  assert.match(html, /Ley 7\/2023 требует стерилизовать кошек и котов до шести месяцев/u);
  assert.ok(html.includes('https://www.boe.es/eli/es/l/2023/03/28/7/con#a26'));
  assert.match(html, /<h3>Интерактивная памятка перед выпиской из клиники<\/h3><p>Когда забираете питомца/u);
  assert.match(html, /Почему лучше успеть до первой течки\.<\/strong> Операция/u);
  assert.match(html, /Миф про «первые роды для здоровья»\.<\/strong> Беременность/u);
  assert.match(html, /Надёжная переноска с удобным доступом:<\/strong> переноски/u);
  assert.match(html, /Не давайте человеческие лекарства\.<\/strong> Парацетамол/u);
  assert.doesNotMatch(html, /\[БЛОК:/u);
  assert.equal([...html.matchAll(/<tbody><tr>/gu)].length, 1);
});

test('cat food article offers the verified sizes and a localized order checklist', () => {
  for (const language of journalLanguages) {
    const article = journalArticles(language).find(item => item.id === 'choosing-cat-food');
    const html = renderJournalArticle(article, language);
    assert.deepEqual([...html.matchAll(/data-journal-sku="([^"]+)"/gu)].map(match => match[1]), [
      'acana-first-feast-1800g', 'orijen-kitten-1800g', 'rc-kitten-jelly-85g', 'acana-indoor-1800g', 'leonardo-light-1800g', 'leonardo-wet-pure-chicken-85g'
    ]);
    assert.match(html, /orijen-kitten\?variant=orijen-kitten-340g/u);
    assert.match(html, /royal-canin-kitten-zhele\?variant=rc-kitten-jelly-85g/u);
    assert.match(html, /acana-first-feast\?variant=acana-first-feast-340g/u);
    assert.match(html, /leonardo-finest-selection-pure-chicken\?variant=leonardo-wet-pure-chicken-85g/u);
    assert.equal([...html.matchAll(/data-journal-check="/gu)].length, 4);
    assert.ok(html.includes('href="' + journalPath(language, 'cat-neutering') + '"'));
    assert.doesNotMatch(html, /Royal Canin Kitten Sterilised|ORIJEN Fit|data-journal-print/u);
  }
});

test('all hydration localizations render the full article and its interactive blocks', () => {
  const sectionIds = ['daily-water', 'observe', 'bowls', 'food-water', 'mistakes'];
  const skuIds = ['heybopet-hb-pwfs-s30s-white', 'leonardo-wet-pure-chicken-85g', 'rc-kitten-jelly-85g', 'rc-wet-85g'];
  const representativeCopy = {
    en: ['A quick check for signs of dehydration', 'I’ve added complete wet food'],
    es: ['Cómo comprobar en 10 segundos', 'He añadido comida húmeda completa'],
    ru: ['Как за 10 секунд проверить', 'Добавил(а) в рацион полнорационный влажный корм'],
    uk: ['Як за 10 секунд перевірити', 'Додав(-ла) до раціону повнораціонний вологий корм']
  };
  for (const language of journalLanguages) {
    const article = journalArticles(language).find(({ id }) => id === 'cat-water-intake');
    const html = renderJournalArticle(article, language);
    assert.deepEqual(article.sections.map(({ id }) => id), sectionIds);
    assert.deepEqual([...html.matchAll(/data-journal-sku="([^"]+)"/gu)].map(match => match[1]), skuIds);
    const table = article.sections.find(({ id }) => id === 'food-water').blocks.find(([kind]) => kind === 'table')[1];
    assert.deepEqual(table.map(row => row.length), [3, 3, 3, 3]);
    assert.match(html, /data-journal-list="water-at-home"/u);
    assert.equal([...html.matchAll(/data-journal-check="/gu)].length, 5);
    assert.ok(html.includes('data-journal-next="article" href="' + journalPath(language, 'choosing-cat-food') + '"'));
    assert.match(html, /data-journal-profile href="(?:\/ru|\/uk|\/en)?\/#\/account"/u);
    assert.match(html, /data-journal-feedback="cat-water-intake"/u);
    for (const text of representativeCopy[language]) assert.ok(html.includes(text));
    assert.doesNotMatch(html, /\[БЛОК:|data-journal-print/u);
  }
});

test('all cat food translations preserve the full article structure and localized links', () => {
  const shape = article => article.sections.map(section => [
    section.id,
    section.blocks.map(([kind, value]) => [kind, Array.isArray(value) ? value.length : 1])
  ]);
  const titles = {
    en: 'Choosing cat food and knowing when to switch',
    es: 'Cómo elegir el alimento de tu gato y cuándo hace falta cambiarlo',
    ru: 'Как выбрать корм для кошки и когда его действительно нужно менять',
    uk: 'Як обрати корм для кішки й коли його справді варто змінити'
  };
  const labels = {
    en: ['What to check before placing the order', 'Sources'],
    es: ['Qué comprobar antes de hacer el pedido', 'Fuentes'],
    ru: ['Что проверить перед заказом', 'Источники'],
    uk: ['Що перевірити перед замовленням', 'Джерела']
  };
  const baseline = shape(journalArticles('ru').find(item => item.id === 'choosing-cat-food'));
  for (const language of journalLanguages) {
    const article = journalArticles(language).find(item => item.id === 'choosing-cat-food');
    const html = renderJournalArticle(article, language);
    const [checklist, sources] = labels[language];
    const account = language === 'es' ? '/#/account' : '/' + language + '/#/account';
    assert.deepEqual(shape(article), baseline);
    assert.ok(article.wordCount > 1200, language);
    assert.ok(html.includes('<h1>' + titles[language] + '</h1>'));
    assert.match(html, /<table class="journal-table">.*<tbody>(?:<tr>.*?<\/tr>){3}<\/tbody>/u);
    for (const id of ['sphynx-food-label', 'cat-water-intake', 'cat-neutering']) {
      assert.ok(html.includes('data-journal-next="article" href="' + journalPath(language, id) + '"'));
    }
    const orderedModules = [
      'data-journal-list="food-order"><legend>' + checklist,
      'data-journal-profile href="' + account + '"',
      'data-journal-feedback="choosing-cat-food"',
      '<h2>' + sources + '</h2>'
    ];
    let position = -1;
    for (const module of orderedModules) {
      const next = html.indexOf(module);
      assert.ok(next > position, module);
      position = next;
    }
    assert.doesNotMatch(html, /\[БЛОК:|data-journal-print/u);
  }
});

test('the recovery guide keeps the full content, exact catalogue variants and checklist in all three languages', () => {
  const productIds = ['rc-kitten-400g', 'royalcanin-04439e9c-85g', 'leonardo-light-1800g', 'leonardo-wet-pure-chicken-85g'];
  const emergencyCopy = {
    en: 'go to an emergency vet immediately',
    ru: 'сразу езжайте в дежурную клинику',
    es: 'acude de inmediato a urgencias veterinarias',
    uk: 'негайно їдьте в чергову клініку'
  };
  for (const language of journalLanguages) {
    const article = journalArticles(language).find(({ id }) => id === 'cat-neutering-recovery');
    const html = renderJournalArticle(article, language);
    assert.deepEqual(article.sections.map(({ id }) => id), ['recovery-calendar', 'incision', 'feeding', 'catalog-choices', 'weight']);
    const table = article.sections[0].blocks.find(([kind]) => kind === 'table')[1];
    assert.deepEqual(table.map(row => row.length), [3, 3, 3, 3, 3]);
    const fullCopy = article.sections.flatMap(section => section.blocks)
      .filter(([kind]) => kind !== 'links' && kind !== 'products')
      .map(([, value]) => value).flat(2).join(' ');
    assert.ok(fullCopy.split(/\s+/u).length > 1200, language);
    assert.ok(html.includes(emergencyCopy[language]), language);
    assert.deepEqual([...html.matchAll(/data-journal-sku="([^"]+)"/gu)].map(match => match[1]), productIds);
    assert.match(html, /churu-kitten-kuritsa\?variant=tc-713f42fb9a-stick/u);
    assert.match(html, /data-journal-list="recovery-at-home"/u);
    assert.equal([...html.matchAll(/data-journal-check="/gu)].length, 5);
    assert.match(html, /data-journal-profile href="(?:\/ru|\/uk|\/en)?\/#\/account"/u);
    assert.match(html, /data-journal-feedback="cat-neutering-recovery"/u);
    assert.ok(html.includes('data-journal-next="article" href="' + journalPath(language, 'cat-neutering') + '"'));
    const neutering = journalArticles(language).find(({ id }) => id === 'cat-neutering');
    assert.ok(renderJournalArticle(neutering, language).includes('data-journal-next="article" href="' +
      journalPath(language, 'cat-neutering-recovery') + '"'));
    assert.doesNotMatch(html, /\[БЛОК:|data-journal-print/u);
  }
});

test('the established parasite guide has a full local checklist and treatment calendar in all languages', () => {
  for (const language of journalLanguages) {
    const article = journalArticles(language).find(({ id }) => id === 'flea-tick-valencia');
    const html = renderJournalArticle(article, language);
    assert.deepEqual(article.sections.map(({ id }) => id), ['local-risk', 'formats', 'safe-prevention', 'ticks', 'home-cleaning']);
    const table = article.sections[1].blocks.find(([kind]) => kind === 'table')[1];
    assert.deepEqual(table.map(row => row.length), [4, 4, 4, 4, 4]);
    assert.match(html, /data-journal-list="parasite-protection"/u);
    assert.match(html, /data-calendar-file="catmandog-parasite-treatment\.ics"/u);
    assert.match(html, /data-calendar-event="parasite-treatment"/u);
    assert.equal([...html.matchAll(/data-journal-check="/gu)].length, 5);
    assert.match(html, /data-journal-profile href="(?:\/ru|\/uk|\/en)?\/#\/account"/u);
    assert.match(html, /data-journal-feedback="flea-tick-valencia"/u);
    assert.ok(html.includes('data-journal-next="article" href="' + journalPath(language, 'cat-neutering') + '"'));
    assert.ok(html.includes('data-journal-next="article" href="' + journalPath(language, 'choosing-dog-harness') + '"'));
    assert.doesNotMatch(html, /data-add-variant|ВСТАВИТЬ|data-journal-print/u);
  }
});

test('all harness guide translations link to the right Yagu models and have a six-step checklist', () => {
  for (const language of journalLanguages) {
    const article = journalArticles(language).find(({ id }) => id === 'choosing-dog-harness');
    const html = renderJournalArticle(article, language);
    assert.deepEqual(article.sections.map(({ id }) => id), ['measure', 'design', 'walking-fit', 'backing-out', 'getting-used', 'catalog-options']);
    assert.equal(article.sections[1].blocks.find(([kind]) => kind === 'table')[1].length, 6);
    assert.match(html, /data-journal-list="harness-fit"/u);
    assert.equal([...html.matchAll(/data-journal-check="/gu)].length, 6);
    assert.match(html, /<progress value="0" max="6"><\/progress>/u);
    assert.match(html, /data-journal-check-reset disabled/u);
    assert.match(html, /\/producto\/yagu-arnes-confort-acolchado-azul"/u);
    assert.match(html, /\/producto\/yagu-petral-reflectante-shleika\?variant=yagu-1126841-studio"/u);
    assert.ok(html.includes('data-journal-next="article" href="' + journalPath(language, 'travel') + '"'));
    assert.ok(html.includes('data-journal-next="article" href="' + journalPath(language, 'flea-tick-valencia') + '"'));
    assert.match(html, /measuring-dog-chest\.webp/u);
    assert.doesNotMatch(html, /data-journal-print|data-add-variant/u);
  }
});

test('English article links, product labels and checklist placeholders survive localisation', () => {
  const articles = journalArticles('en');
  const render = id => renderJournalArticle(articles.find(article => article.id === id), 'en');
  const harness = render('choosing-dog-harness');
  assert.match(harness, /of (?:6|\{total\}) steps completed/u);
  assert.match(render('cat-neutering-recovery'), /ACANA First Feast/u);
  const sphynx = render('sphynx-food-label');
  assert.match(sphynx, /ACANA Indoor Entrée/u);
  assert.match(sphynx, /LEONARDO Finest Selection Pure Chicken/u);
  for (const article of articles) {
    const html = renderJournalArticle(article, 'en');
    assert.doesNotMatch(html, /\{ \}|\){4,}|First Invoicing|Jell-O|\bundefined\b|\[object Object\]/u, article.id);
  }
});
