import test from 'node:test';
import assert from 'node:assert/strict';

import { storefrontHref, storefrontLanguage } from '../storefront-language-routes.js';

test('public URL sets language independently of a previous preference', () => {
  assert.equal(storefrontLanguage('/producto/royal-canin-sterilised-37', '', 'ru'), 'es');
  assert.equal(storefrontLanguage('/uk/selecciones/gatos', '', 'ru'), 'uk');
  assert.equal(storefrontLanguage('/ru/', '#/checkout', 'uk'), 'ru');
  assert.equal(storefrontLanguage('/', '#/checkout', 'uk'), 'uk');
  assert.equal(storefrontHref('/ru/producto/churu-kuritsa?variant=one&utm_source=test', 'uk'),
    '/uk/producto/churu-kuritsa?variant=one&utm_source=test');
  assert.equal(storefrontHref('/uk/revista/play', 'es'), '/revista/play');
  assert.equal(storefrontHref('/admin', 'uk'), '/admin');
});

for (const language of ['ru', 'uk', 'es']) {
  globalThis.localStorage = { getItem: () => 'ru' };
  globalThis.location = { pathname: storefrontHref('/revista', language), search: '' };
  const current = await import(`../locale.js?route-preference-${language}`);
  test(`${language} opens on its stable public links`, () => {
    assert.equal(current.locale(), language);
    if (language === 'es') {
      assert.equal(current.translate('Самовывоз'), 'Recogida');
      assert.equal(current.translate('Добавить товары'), 'Añadir productos');
      assert.equal(current.translate('Без промокода'), 'Quitar código promocional');
      assert.equal(current.translate('Промокод SUISSAVECINOS10'), 'Código promocional SUISSAVECINOS10');
      assert.equal(current.translate('Duvo+ · 350 г · около 10 штук'), 'Duvo+ · 350 g · unas 10 unidades');
      assert.equal(current.translate('На следующем шаге проверьте данные. Оплата станет доступна после включения приёма заказов.'),
        'En el siguiente paso, revisa los datos. El pago estará disponible cuando aceptemos pedidos.');
    }
    if (language === 'uk') {
      assert.equal(current.translate('Без промокода'), 'Без промокоду');
      assert.equal(current.translate('Промокод SUISSAVECINOS10'), 'Промокод SUISSAVECINOS10');
      assert.equal(current.translate('Duvo+ · 350 г · около 10 штук'), 'Duvo+ · 350 г · близько 10 штук');
      assert.equal(current.translate('Выбрано: Сухий корм'), 'Обрано: Сухий корм');
      assert.equal(current.translate('На следующем шаге проверьте данные. Оплата станет доступна после включения приёма заказов.'),
        'На наступному кроці перевірте дані. Оплата стане доступною після запуску приймання замовлень.');
    }
  });
}


for (const [lang, path] of [['es', '/revista/play'], ['ru', '/ru/zhurnal/igry-s-pitomtsem'], ['uk', '/uk/zhurnal/ihry-z-ulublentsem']]) {
  globalThis.localStorage = { getItem: () => lang === 'ru' ? 'uk' : 'ru' };
  globalThis.location = { pathname: path, search: '', hash: '', assign: value => { globalThis.switchDestination = value; } };
  const current = await import(`../locale.js?journal-language-${lang}`);
  test(`journal URL selects ${lang} regardless of saved language`, () => {
    assert.equal(current.locale(), lang);
    globalThis.location.pathname = path;
    current.setLocale('es');
    assert.equal(globalThis.switchDestination, '/revista/play');
  });
}
