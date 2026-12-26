import { fleaTickSpanish } from './journal-flea-tick-es.js';
import { fleaTickEnglish } from './journal-flea-tick-en.js';
import { fleaTickRussian } from './journal-flea-tick-ru.js';
import { fleaTickUkrainian } from './journal-flea-tick-uk.js';

const sources = [
  ['https://www.esccap.es/guias-esccap/guia-no3-control-de-ectoparasitos-en-perros-y-gatos/', 'ESCCAP España', 'Контроль наружных паразитов', 'Control de ectoparásitos', 'Контроль зовнішніх паразитів', "Control of ectoparasites"],
  ['https://www.esccap.es/guias-esccap/guia-no5-control-de-enfermedades-transmitidas-por-vectores-en-perros-y-gatos/', 'ESCCAP España', 'Лейшманиоз и дирофиляриоз', 'Leishmaniosis y filariosis', 'Лейшманіоз і дирофіляріоз', "Leishmaniosis and filariasis"],
  ['https://www.san.gva.es/documents/d/salut-publica/recomendaciones_control_-vectorial_flebotomos_es', 'Generalitat Valenciana', 'Рекомендации по контролю флеботомусов', 'Recomendaciones para el control de flebotomos', 'Рекомендації щодо контролю флеботомусів', "Recommendations for the control of sand flies"],
  ['https://cimavet.aemps.es/cimavet/pdfs/es/ft/1556%20ESP/FT_1556%20ESP.pdf', 'AEMPS / CIMA Vet', 'Предупреждение о перметрине и контакте с кошками', 'Precauciones sobre la permetrina y el contacto con gatos', 'Застереження щодо перметрину й контакту з котами', "Precautions on permethrin and contact with cats"],
  ['https://cimavet.aemps.es/cimavet/pdfs/es/p/2348%20ESP/P_2348%20ESP.pdf', 'AEMPS / CIMA Vet', 'Пример сроков действия ошейника для кошек', 'Ejemplo de duración de un collar para gatos', 'Приклад тривалості дії нашийника для котів', "How long a cat collar protects against parasites"],
  ['https://cimavet.aemps.es/cimavet/publico/detalle.html?nregistro=EU%2F2%2F13%2F158%2F004', 'AEMPS / CIMA Vet', 'Пример инструкции к жевательным таблеткам', 'Ejemplo de prospecto de un comprimido masticable', 'Приклад інструкції до жувальних таблеток', "Example of package leaflet for a chewable tablet"],
  ['https://vcahospitals.com/know-your-pet/ticks-in-cats', 'VCA Animal Hospitals', 'Как удалить клеща', 'Cómo retirar una garrapata', 'Як видалити кліща', "How to remove a tick"],
  ['https://vcahospitals.com/resources/preventive-dog/parasites/how-to-check-your-pet-for-fleas', 'VCA Animal Hospitals', 'Как распознать блох и где они развиваются', 'Cómo detectar pulgas y dónde se desarrollan', 'Як виявити бліх і де вони розвиваються', "How to detect fleas and where they develop"],
  ['https://vcahospitals.com/know-your-pet/flea', 'VCA Animal Hospitals', 'Контроль блох у кошек и дома', 'Control de pulgas en gatos y en casa', 'Контроль бліх у котів і вдома', "Flea control in cats and at home"],
  ['https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/fleas-source-torment-your-cat', 'Cornell Feline Health Center', 'Блохи и аллергический дерматит', 'Pulgas y dermatitis alérgica', 'Блохи й алергічний дерматит', "Flea allergy dermatitis"]
];

const copy = { en: fleaTickEnglish, es: fleaTickSpanish, ru: fleaTickRussian, uk: fleaTickUkrainian };
const details = {
  en: {
    section: "Health",
    coverAlt: "A person checks the hair behind his dog's ear after a walk",
    clinicLink: "Veterinary clinics in Valencia",
    protectionLink: "Approved parasite treatments in Spain",
    dateLabel: "Next treatment date",
    buttonLabel: "Save the treatment date in the calendar",
    eventTitle: "Next parasite treatment"
  },
  es: {
    section: 'Salud',
    coverAlt: 'Una persona revisa el pelo detrás de la oreja de su perro después del paseo',
    clinicLink: 'Clínicas veterinarias en València',
    protectionLink: 'Tabla de antiparasitarios autorizados en España',
    dateLabel: 'Fecha del próximo tratamiento',
    buttonLabel: 'Guardar la fecha del tratamiento en el calendario',
    eventTitle: 'Próximo tratamiento antiparasitario'
  },
  ru: {
    section: 'Здоровье',
    coverAlt: 'Хозяин осматривает шерсть за ухом собаки после прогулки',
    clinicLink: 'Ветеринарные клиники Валенсии',
    protectionLink: 'Таблицы средств от паразитов, разрешённых в Испании',
    dateLabel: 'Дата следующей обработки',
    buttonLabel: 'Сохранить дату обработки в календарь',
    eventTitle: 'Следующая обработка от паразитов'
  },
  uk: {
    section: 'Здоров’я',
    coverAlt: 'Власник оглядає шерсть за вухом собаки після прогулянки',
    clinicLink: 'Ветеринарні клініки Валенсії',
    protectionLink: 'Таблиці засобів від паразитів, дозволених в Іспанії',
    dateLabel: 'Дата наступної обробки',
    buttonLabel: 'Зберегти дату обробки в календар',
    eventTitle: 'Наступна обробка від паразитів'
  }
};

export function fleaTickPreview(language) {
  const article = copy[language];
  const { section, coverAlt, clinicLink, protectionLink, dateLabel, buttonLabel, eventTitle } = details[language];
  const clinic = { href: '/#/useful/clinics', label: clinicLink };
  const protection = { href: 'https://www.esccap.es/tablas-de-antiparasitarios/', label: protectionLink };
  const localeIndex = ['ru', 'es', 'uk', 'en'].indexOf(language);
  return {
    ...article,
    id: 'flea-tick-valencia',
    section,
    datePublished: '2026-11-28',
    dateModified: '2026-12-06',
    cover: { src: '/media/journal/checking-dog-for-ticks.webp', alt: coverAlt },
    relatedIds: ['cat-neutering', 'choosing-dog-harness'],
    sections: article.sections.map(section => {
      if (section.id === 'formats') return { ...section, links: [protection] };
      if (section.id === 'safe-prevention') return { ...section, links: [clinic] };
      return section;
    }),
    checklistId: 'parasite-protection',
    calendar: { dateLabel, buttonLabel, eventTitle, filename: 'catmandog-parasite-treatment.ics', eventType: 'parasite-treatment' },
    sources: sources.map(([url, name, ...labels]) => ({ url, label: name + ' - ' + labels[localeIndex] }))
  };
}
