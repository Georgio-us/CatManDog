const links = {
  home: [
    ['/producto/heybopet-besprovodnoi-fontan-3-l', { es: 'Fuente inalámbrica para el rincón de agua', ru: 'Беспроводная поилка для зоны с водой', uk: 'Бездротова поїлка для зони з водою' }],
    ['/producto/duvo-square-tunnel-kogtetochka', { es: 'Túnel rascador para descansar y rascar', ru: 'Туннель-когтеточка для отдыха и заточки когтей', uk: 'Тунель-кігтеточка для відпочинку й точіння кігтів' }]
  ],
  play: [
    ['/producto/duvo-pelota-premios-gato', { es: 'Pelota dispensadora de premios para gatos', ru: 'Мячик для лакомств для кошек', uk: 'М’ячик для ласощів для котів' }],
    ['/catalogo/gatos/premios', { es: 'Premios para gatos', ru: 'Лакомства для кошек', uk: 'Ласощі для котів' }],
    ['/producto/duvo-cana-pompom-gato', { es: 'Caña de juego Duvo+ Pompom', ru: 'Игровая удочка Duvo+ Pompom', uk: 'Ігрова вудочка Duvo+ Pompom' }]
  ],
  'choosing-cat-food': [
    ['/catalogo/gatos/pienso-seco', { es: 'Pienso seco para gatos', ru: 'Сухой корм для кошек', uk: 'Сухий корм для котів' }],
    ['/catalogo/gatos/comida-humeda', { es: 'Comida húmeda para gatos', ru: 'Влажный корм для кошек', uk: 'Вологий корм для котів' }]
  ],
  travel: [
    ['/producto/yagu-mochila-sorolla', { es: 'Mochila de transporte Yagu Sorolla', ru: 'Рюкзак-переноска Yagu Sorolla', uk: 'Рюкзак-переноска Yagu Sorolla' }]
  ]
};

const headings = { es: 'En el catálogo', ru: 'В каталоге', uk: 'У каталозі' };

export function journalCatalogLinks(id, language, escape, publicHref = url => url) {
  const entries = links[id];
  if (!entries) return '';
  const items = entries.map(([url, labels]) => `<li><a data-journal-next="catalog" href="${escape(publicHref(url, language))}">${escape(labels[language])}</a></li>`).join('');
  return `<section class="editorial-section"><h2>${headings[language]}</h2><ul>${items}</ul></section>`;
}
