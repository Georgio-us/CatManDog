const links = {
  'choosing-cat-food': [
    ['/catalogo/gatos/comida', { en: "See dry and wet food for cats", es: 'Ver comida seca y húmeda para gatos', ru: 'Смотреть сухой и влажный корм для кошек', uk: 'Переглянути сухий і вологий корм для котів' }]
  ],
  home: [
    ['/producto/heybopet-besprovodnoi-fontan-3-l', { en: "Cordless water fountain", es: 'Fuente inalámbrica para el rincón de agua', ru: 'Беспроводная поилка для зоны с водой', uk: 'Бездротова поїлка для зони з водою' }],
    ['/producto/duvo-square-tunnel-kogtetochka', { en: "Cat tunnel with scratching surface", es: 'Túnel rascador para descansar y rascar', ru: 'Туннель-когтеточка для отдыха и заточки когтей', uk: 'Тунель-кігтеточка для відпочинку й точіння кігтів' }]
  ],
  play: [
    ['/producto/duvo-pelota-premios-gato', { en: "Treat dispenser ball for cats", es: 'Pelota dispensadora de premios para gatos', ru: 'Мячик для лакомств для кошек', uk: 'М’ячик для ласощів для котів' }],
    ['/catalogo/gatos/premios', { en: "Cat treats", es: 'Premios para gatos', ru: 'Лакомства для кошек', uk: 'Ласощі для котів' }],
    ['/producto/duvo-cana-pompom-gato', { en: "Duvo+ Pompom cat wand", es: 'Caña de juego Duvo+ Pompom', ru: 'Игровая удочка Duvo+ Pompom', uk: 'Ігрова вудочка Duvo+ Pompom' }]
  ],
  travel: [
    ['/producto/yagu-mochila-sorolla', { en: "Yagu Sorolla pet carrier backpack", es: 'Mochila de transporte Yagu Sorolla', ru: 'Рюкзак-переноска Yagu Sorolla', uk: 'Рюкзак-переноска Yagu Sorolla' }]
  ]
};

const headings = { en: "In the catalogue", es: 'En el catálogo', ru: 'В каталоге', uk: 'У каталозі' };

export function journalCatalogLinks(id, language, escape, publicHref = url => url) {
  const entries = links[id];
  if (!entries) return '';
  const items = entries.map(([url, labels]) => `<li><a data-journal-next="catalog" href="${escape(publicHref(url, language))}">${escape(labels[language])}</a></li>`).join('');
  return `<section class="editorial-section"><h2>${headings[language]}</h2><ul>${items}</ul></section>`;
}
