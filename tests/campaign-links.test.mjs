import test from 'node:test';
import assert from 'node:assert/strict';
import { campaignLink, serveCampaignLink, listCampaignClicks } from '../server/campaign-links.js';
import { visitCampaign } from '../server/visit-analytics.js';
import { visitAlertText } from '../server/telegram.js';
import { linksStatsText } from '../server/telegram-stats.js';

function response() {
  return { status: null, headers: null, ended: false,
    writeHead(status, headers) { this.status = status; this.headers = headers; },
    end() { this.ended = true; } };
}

test('first Telegram placement has separate short links for site and Instagram', () => {
  const site = campaignLink('/go/tg-vlc-01-w1-site');
  const instagram = campaignLink('/go/tg-vlc-01-w1-instagram');
  assert.equal(site.id, instagram.id);
  assert.equal(site.destination, 'site');
  assert.equal(instagram.destination, 'instagram');
  assert.match(site.url, /utm_source=telegram.*utm_campaign=tg-vlc-01-w1/);
  assert.equal(instagram.url, 'https://www.instagram.com/catmandog.es/');
  assert.equal(campaignLink('/go/unknown'), null);
});

test('TikTok profile has separate tracked links for site and Instagram', () => {
  const site = campaignLink('/go/tiktok-profile-site');
  const instagram = campaignLink('/go/tiktok-profile-instagram');
  assert.equal(site.id, 'tiktok-profile');
  assert.equal(instagram.id, 'tiktok-profile');
  assert.equal(site.destination, 'site');
  assert.equal(instagram.destination, 'instagram');
  assert.equal(site.url,
    '/?utm_source=tiktok&utm_medium=organic_social&utm_campaign=tiktok-profile');
  assert.equal(instagram.url, 'https://www.instagram.com/catmandog.es/');
});

test('second short-link pair has a distinct campaign identifier', () => {
  const firstSite = campaignLink('/go/tg-vlc-01-w1-site');
  const secondSite = campaignLink('/go/tg-vlc-02-w1-site');
  const secondInstagram = campaignLink('/go/tg-vlc-02-w1-instagram');
  assert.notEqual(firstSite.id, secondSite.id);
  assert.equal(secondSite.id, secondInstagram.id);
  assert.match(secondSite.url, /utm_campaign=tg-vlc-02-w1/);
});

test('Suïssa and forum links track distinct unpaid placements and destinations', async () => {
  const writes = [];
  const db = { async query(_sql, params) { writes.push(params); return { rows: [] }; } };
  for (const [id, name] of [['tg-vlc-03-w1', 'Suïssa'], ['tg-vlc-04-w1', 'forum']]) {
    const site = campaignLink(`/go/${id}-site`);
    const instagram = campaignLink(`/go/${id}-instagram`);
    assert.equal(site.id, id, name);
    assert.equal(instagram.id, id, name);
    assert.equal(site.url,
      `/?utm_source=telegram&utm_medium=organic_social&utm_campaign=${id}`);
    assert.equal(instagram.url, 'https://www.instagram.com/catmandog.es/');
    const result = response();
    await serveCampaignLink(db, { method: 'GET', headers: { 'user-agent': 'Safari' } },
      result, `/go/${id}-site`);
    assert.equal(result.status, 302);
  }
  assert.deepEqual(writes, [['tg-vlc-03-w1', 'site'], ['tg-vlc-04-w1', 'site']]);
});

test('Spain-wide Ukrainian group has its own tracked site and Instagram links', () => {
  const site = campaignLink('/go/tg-es-01-w1-site');
  const instagram = campaignLink('/go/tg-es-01-w1-instagram');
  assert.equal(site.id, 'tg-es-01-w1');
  assert.equal(instagram.id, 'tg-es-01-w1');
  assert.equal(site.url,
    '/?utm_source=telegram&utm_medium=organic_social&utm_campaign=tg-es-01-w1');
  assert.equal(instagram.url, 'https://www.instagram.com/catmandog.es/');
});

test('human opens are counted by destination, preview bots and HEAD requests are not', async () => {
  const writes = [];
  const db = { async query(sql, params) { writes.push(params); return { rows: [] }; } };
  const site = response();
  assert.equal(await serveCampaignLink(db, { method: 'GET', headers: { 'user-agent': 'Safari' } },
    site, '/go/tg-vlc-01-w1-site'), true);
  assert.equal(site.status, 302);
  assert.match(site.headers.Location, /^\/\?utm_source=telegram/);
  assert.deepEqual(writes, [['tg-vlc-01-w1', 'site']]);

  const instagram = response();
  await serveCampaignLink(db, { method: 'GET', headers: { 'user-agent': 'Chrome' } },
    instagram, '/go/tg-vlc-01-w1-instagram');
  assert.equal(instagram.headers.Location, 'https://www.instagram.com/catmandog.es/');
  assert.deepEqual(writes[1], ['tg-vlc-01-w1', 'instagram']);

  await serveCampaignLink(db, { method: 'GET', headers: { 'user-agent': 'TelegramBot' } },
    response(), '/go/tg-vlc-01-w1-site');
  await serveCampaignLink(db, { method: 'HEAD', headers: {} },
    response(), '/go/tg-vlc-01-w1-site');
  assert.equal(writes.length, 2);
});

test('owner report returns counts from the campaign link table', async () => {
  const db = { async query(sql) {
    assert.match(sql, /campaign_link_clicks/);
    return { rows: [{ campaign_id: 'tg-vlc-01-w1', destination: 'site', clicks: 3 }] };
  } };
  assert.equal((await listCampaignClicks(db))[0].clicks, 3);
});

test('Pet Connect site link is counted and named in Telegram visit alerts and reports', async () => {
  const id = 'tg-vlc-05-w1';
  const writes = [];
  const db = { async query(sql, params) {
    if (sql.startsWith('INSERT')) {
      writes.push(params);
      return { rows: [] };
    }
    assert.ok(params[0].includes(id));
    return { rows: [{ campaign_id: id, destination: 'site', today: 1, total: 1 }] };
  } };
  const result = response();
  await serveCampaignLink(db, { method: 'GET', headers: { 'user-agent': 'Safari' } },
    result, `/go/${id}-site`);
  assert.equal(result.status, 302);
  assert.deepEqual(writes, [[id, 'site']]);
  assert.equal(campaignLink(`/go/${id}-instagram`), null);
  const { searchParams } = new URL(result.headers.Location, 'https://catmandog.es');
  assert.equal(searchParams.get('utm_medium'), 'paid_social');
  const campaignId = visitCampaign({
    platform: searchParams.get('utm_source'), campaignId: searchParams.get('utm_campaign')
  });
  assert.equal(campaignId, id);
  assert.match(visitAlertText({ source: 'telegram', campaignId }), /Ссылка: Pet Connect · tg-vlc-05-w1/);
  assert.match(await linksStatsText(db),
    /Pet Connect · tg-vlc-05-w1\nСайт: 1 сегодня · 1 всего\nВизиты с согласием: 1 сегодня/);
});
