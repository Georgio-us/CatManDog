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
    assert.match(html, /230 €/u);
    assert.equal([...html.matchAll(/data-journal-check="/gu)].length, 5);
    assert.doesNotMatch(html, /Gulliver|Yommy|Leonardo Adult|data-journal-print/u);
    assert.equal(html.includes('<blockquote lang="es">'), language !== 'es');
  }
});
