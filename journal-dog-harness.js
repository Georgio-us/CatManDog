import { dogHarnessSpanish } from './journal-dog-harness-es.js';
import { dogHarnessEnglish } from './journal-dog-harness-en.js';
import { dogHarnessRussian } from './journal-dog-harness-ru.js';
import { dogHarnessUkrainian } from './journal-dog-harness-uk.js';

const sources = [
  ['https://www.dogstrust.org.uk/dog-advice/training/outdoors/harness-training', 'Dogs Trust', 'Выбор шлейки и приучение', 'Cómo elegir y presentar el arnés', 'Вибір шлеї та привчання', "How to choose and introduce a harness"],
  ['https://vcahospitals.com/know-your-pet/collar-and-harness-options-for-dogs', 'VCA', 'Типы шлеек и посадка', 'Tipos de arnés y ajuste', 'Види шлей і посадка', "Types of harness and adjustment"],
  ['https://vcahospitals.com/know-your-pet/controlling-pulling-on-walks', 'VCA', 'Крепление поводка и ходьба без натяжения', 'Anclajes y paseos con correa floja', 'Кріплення повідця й ходьба без натягу', "Attachment points and loose-lead walking"],
  ['https://doi.org/10.1080/10888705.2023.2259796', 'Williams et al.', 'Влияние конструкции шлейки на шаг', 'Efecto del diseño del arnés sobre la marcha', 'Вплив конструкції шлеї на ходу', "Effect of harness design on gait"],
  ['https://ruffwear.com/blogs/explored/the-size-is-right-how-to-measure-for-your-dogs-gear', 'Ruffwear', 'Как измерить обхват груди', 'Cómo medir el contorno del pecho', 'Як виміряти обхват грудей', "How to measure the contour of the chest"],
  ['https://heyzine.com/flip-book/2fca30a7bd.html#page/47', 'Grupo Yagu', 'Размеры Confort Acolchado', 'Tallas de Confort Acolchado', 'Розміри Confort Acolchado', "Confort Acolchado sizes"]
];

const copy = { en: dogHarnessEnglish, es: dogHarnessSpanish, ru: dogHarnessRussian, uk: dogHarnessUkrainian };
const details = {
  en: {
    section: "Walks and travel",
    cover: "Dog walking on a lead in a harness",
    photo: "A flexible tape measures the contour of a standing dog’s chest",
    caption: "Measure the chest contour with the standing dog",
    confort: "View sizes of the blue Yagu Confort harness",
    reflectante: "View Yagu Petral Reflectante Aqua T1",
    travel: "How to prepare a trip with your pet",
    progress: { label: "{checked} of {total} steps completed", reset: "Reset" }
  },
  es: {
    section: 'Paseos y viajes',
    cover: 'Un perro pasea con arnés y la correa floja',
    photo: 'Una cinta flexible mide el contorno del pecho de un perro de pie',
    caption: 'Mide el contorno del pecho con el perro de pie',
    confort: 'Ver las tallas de Yagu Confort Acolchado Azul',
    reflectante: 'Ver Yagu Petral Reflectante Aqua T1',
    travel: 'Cómo preparar un viaje con tu mascota',
    progress: { label: 'Completados {checked} de {total} puntos', reset: 'Restablecer' }
  },
  ru: {
    section: 'Прогулки и поездки',
    cover: 'Собака идёт в прогулочной шлейке на свободном поводке',
    photo: 'Мягкая лента охватывает грудную клетку стоящей собаки за передними лапами',
    caption: 'Измеряйте грудную клетку на стоящей собаке',
    confort: 'Посмотреть размеры Yagu Confort Acolchado Azul',
    reflectante: 'Посмотреть шлейку Yagu Petral Reflectante Aqua T1',
    travel: 'Как подготовить питомца к поездке',
    progress: { label: 'Проверено {checked} из {total} пунктов', reset: 'Сбросить' }
  },
  uk: {
    section: 'Прогулянки й подорожі',
    cover: 'Собака йде в прогулянковій шлеї на ненатягнутому повідці',
    photo: 'М’яка стрічка охоплює груди собаки за передніми лапами',
    caption: 'Вимірюйте обхват грудей, коли собака стоїть',
    confort: 'Переглянути розміри Yagu Confort Acolchado Azul',
    reflectante: 'Переглянути шлею Yagu Petral Reflectante Aqua T1',
    travel: 'Як підготувати улюбленця до подорожі',
    progress: { label: 'Перевірено {checked} з {total} пунктів', reset: 'Скинути' }
  }
};

export function dogHarnessPreview(language) {
  const article = copy[language];
  const localized = details[language];
  const links = {
    confort: { productId: 'dog-yagu-harness-blue', label: localized.confort },
    reflectante: { productId: 'yagu-1126841-studio', variantId: 'yagu-1126841-studio', label: localized.reflectante },
    travel: { articleId: 'travel', label: localized.travel }
  };
  const localeIndex = ['ru', 'es', 'uk', 'en'].indexOf(language);
  return {
    ...article,
    id: 'choosing-dog-harness',
    section: localized.section,
    datePublished: '2026-11-28',
    dateModified: '2026-12-06',
    cover: { src: '/media/journal/dog-walking-in-harness.webp', alt: localized.cover },
    relatedIds: ['flea-tick-valencia', 'travel'],
    checklistId: 'harness-fit',
    checklistProgress: localized.progress,
    sections: article.sections.map(section => ({
      ...section,
      ...(section.id === 'measure' ? {
        photo: { src: '/media/journal/measuring-dog-chest.webp', alt: localized.photo, caption: localized.caption }
      } : {}),
      blocks: section.blocks.map(([kind, value]) => kind === 'links' ? [kind, [links[value]]] : [kind, value])
    })),
    sources: sources.map(([url, name, ...labels]) => ({ url, label: name + ' - ' + labels[localeIndex] }))
  };
}
