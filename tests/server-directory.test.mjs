import test from 'node:test';
import assert from 'node:assert/strict';
import { seoDocument } from '../server/seo.js';

test('live directories omit withdrawn items even when present in the static SEO list', async () => {
  const db = { query: async () => ({rows:[]}) };
  for (const prefix of ['', '/ru', '/uk']) {
    for (const path of ['/catalogo', '/catalogo/gatos/areneros','/selecciones/gatos']) {
      const url = prefix + path;
      const before = await seoDocument(url);
      const after = await seoDocument(url, db);
      assert.match(before, /href="[^"]*\/producto\//, url);
      assert.doesNotMatch(after, /href="[^"]*\/producto\//, url);
    }
  }
});
