import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PassThrough } from 'node:stream';
import { once } from 'node:events';
import { serveStatic } from '../server/http.js';

test('homepage HTML uses the same responsive hero photos as the interactive homepage', async () => {
  const response = new PassThrough();
  const chunks = [];
  response.on('data', chunk => chunks.push(chunk));
  response.writeHead = status => assert.equal(status, 200);
  const finished = once(response, 'finish');

  await serveStatic({ method: 'GET' }, response, '/');
  await finished;

  const html = Buffer.concat(chunks).toString('utf8');
  const initialHero = html.match(/<section class="hero hero-studio-center"[^>]*>[\s\S]*?<\/section>/u)?.[0];
  const app = await readFile(new URL('../app.js', import.meta.url), 'utf8');
  const interactiveHero = app.match(/<section class="hero hero-studio-center">[\s\S]*?<\/section>/u)?.[0];
  const heroSources = markup => Array.from(
    markup.matchAll(/(?:src|srcset)="([^"]+)"/gu), match => match[1]
  );

  assert.ok(initialHero);
  assert.ok(interactiveHero);
  assert.deepEqual(heroSources(initialHero), heroSources(interactiveHero));
  assert.deepEqual(heroSources(initialHero), [
    '/storefront-media/hero-studio-white-mobile.webp',
    '/storefront-media/hero-studio-white-desktop.webp'
  ]);
  assert.doesNotMatch(html, /hero-happy\.png/u);
});
