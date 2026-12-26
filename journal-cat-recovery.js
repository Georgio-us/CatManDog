import { catRecoveryRussian } from './journal-cat-recovery-ru.js';
import { catRecoverySpanish } from './journal-cat-recovery-es.js';
import { catRecoveryEnglish } from './journal-cat-recovery-en.js';
import { catRecoveryUkrainian } from './journal-cat-recovery-uk.js';

const sources = [
  { label: 'VCA Animal Hospitals - Surgical Discharge Instructions for Cats', url: 'https://vcahospitals.com/know-your-pet/surgical-discharge-instructions-for-cats' },
  { label: 'ASPCA - Caring for Your Cat After Surgery', url: 'https://www.aspca.org/sites/default/files/en_-_caring_for_your_cat_after_surgery_5.2023.pdf' },
  { label: 'AAHA / AAFP - Feline Life Stage Guidelines', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10812130/' },
  { label: 'AAHA / AAFP - Body condition and feeding adjustments', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10845473/' },
  { label: 'Cornell Feline Health Center - Feeding Your Cat', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feeding-your-cat' },
  { label: 'Cornell Feline Health Center - Feline Lower Urinary Tract Disease', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-lower-urinary-tract-disease' },
  { label: 'WSAVA - Feeding Treats to Your Cat', url: 'https://wsava.org/wp-content/uploads/2024/06/Feeding-treats-to-your-cat-v2.pdf' },
  { label: 'Royal Canin - Kitten Sterilised', url: 'https://www.royalcanin.com/es/cats/products/retail-products/kitten-sterilised-2562' },
  { label: 'Royal Canin - Kitten Sterilised in Jelly', url: 'https://www.royalcanin.com/es/cats/products/retail-products/kitten-sterilised-chunks-in-jelly-1072' },
  { label: 'Royal Canin - Kitten in Jelly', url: 'https://www.royalcanin.com/es/cats/products/retail-products/kitten--chunks-in-jelly-4150' },
  { label: 'Royal Canin - Sterilised in Gravy', url: 'https://www.royalcanin.com/es/cats/products/retail-products/sterilised-gravy-4095' },
  { label: 'ACANA - First Feast', url: 'https://emea.acana.com/es-ES/para-gatos/eu-aca-first-feast-cat.html' },
  { label: 'ACANA - Indoor Entrée', url: 'https://emea.acana.com/es-ES/para-gatos/eu-aca-indoor-entree-cat.html' },
  { label: 'ORIJEN - Kitten', url: 'https://emea.orijenpetfoods.com/es-ES/cats/cat-food/eu-ori-ns-ori-kitten.html' },
  { label: 'LEONARDO - Adult Light & Sterilised', url: 'https://es.leonardo-catfood.com/leonardo-adult-light-sterilised-1-8-kg' },
  { label: 'LEONARDO - Finest Selection Pure Chicken', url: 'https://es.leonardo-catfood.com/leonardo-finest-selection-puro-en-pollo-16-x-85-g-es' },
  { label: 'INABA - Churu Kitten Chicken Recipe', url: 'https://inabafoods-europe.com/product/churu-kitten-chicken-recipe/' }
];

const mainProducts = [
  { productId: 'rc-kitten', variantId: 'rc-kitten-400g', name: 'Royal Canin Kitten Sterilised', weight: 400 },
  {
    productId: 'royalcanin-04439e9c', variantId: 'royalcanin-04439e9c-85g', weight: 85,
    name: { ru: 'Royal Canin Kitten Sterilised в желе', en: "Royal Canin Kitten Sterilised in Jelly", es: 'Royal Canin Kitten Sterilised en gelatina', uk: 'Royal Canin Kitten Sterilised у желе' }
  },
  { productId: 'leonardo-light', variantId: 'leonardo-light-1800g', name: 'LEONARDO Adult Light & Sterilised', weight: 1800 },
  { productId: 'leonardo-wet-pure-chicken', variantId: 'leonardo-wet-pure-chicken-85g', name: 'LEONARDO Finest Selection Pure Chicken', weight: 85 }
];

const links = {
  clinics: [
    { href: '/#/useful/clinics', label: { ru: 'Ветеринарные клиники Валенсии', en: "Veterinary clinics in Valencia", es: 'Clínicas veterinarias en València', uk: 'Ветеринарні клініки Валенсії' } }
  ],
  foodGuide: [
    { articleId: 'choosing-cat-food', label: { ru: 'Как выбрать корм для кошки и когда его менять', en: "How to choose your cat's food and when to change it", es: 'Cómo elegir la comida de tu gato y cuándo cambiarla', uk: 'Як обрати корм для кішки й коли його змінювати' } }
  ],
  kittenAlternatives: [
    { productId: 'rc-kitten', variantId: 'rc-kitten-2000g', label: { ru: 'Royal Canin Kitten Sterilised · 2 кг', en: "Royal Canin Kitten Sterilised · 2 kg", es: 'Royal Canin Kitten Sterilised · 2 kg', uk: 'Royal Canin Kitten Sterilised · 2 кг' } },
    { productId: 'rc-kitten-jelly', variantId: 'rc-kitten-jelly-85g', label: { ru: 'Royal Canin Kitten в желе · 85 г', en: "Royal Canin Kitten in Jelly · 85 g", es: 'Royal Canin Kitten en gelatina · 85 g', uk: 'Royal Canin Kitten у желе · 85 г' } },
    { productId: 'acana-first-feast', variantId: 'acana-first-feast-340g', label: { ru: 'ACANA First Feast · 340 г и другие фасовки', en: "ACANA First Feast · 340 g and other formats", es: 'ACANA First Feast · 340 g y otros formatos', uk: 'ACANA First Feast · 340 г та інші фасування' } },
    { productId: 'orijen-kitten', variantId: 'orijen-kitten-340g', label: { ru: 'ORIJEN Kitten · 340 г и другие фасовки', en: "ORIJEN Kitten · 340 g and other formats", es: 'ORIJEN Kitten · 340 g y otros formatos', uk: 'ORIJEN Kitten · 340 г та інші фасування' } }
  ],
  adultAlternatives: [
    { productId: 'acana-indoor', variantId: 'acana-indoor-1800g', label: { ru: 'ACANA Indoor Entrée · 1,8 кг', en: "ACANA Indoor Entrée · 1.8 kg", es: 'ACANA Indoor Entrée · 1,8 kg', uk: 'ACANA Indoor Entrée · 1,8 кг' } }
  ],
  adultWet: [
    { productId: 'rc-wet', variantId: 'rc-wet-85g', label: { ru: 'Royal Canin Sterilised в соусе · 85 г', en: "Royal Canin Sterilised in Gravy · 85 g", es: 'Royal Canin Sterilised en salsa · 85 g', uk: 'Royal Canin Sterilised у соусі · 85 г' } }
  ],
  treat: [
    { productId: 'tc-713f42fb9a', variantId: 'tc-713f42fb9a-stick', label: { ru: 'Churu Kitten с курицей · 1 тюбик 14 г', en: "Churu Kitten chicken · 1 tube of 14 g", es: 'Churu Kitten de pollo · 1 tubo de 14 g', uk: 'Churu Kitten з куркою · 1 тюбик 14 г' } }
  ],
  neutering: [
    { articleId: 'cat-neutering', label: { ru: 'Стерилизация кошек и кастрация котов', en: "Spaying and neutering cats", es: 'Esterilización de gatas y castración de gatos', uk: 'Стерилізація кішок і кастрація котів' } }
  ]
};

const copy = { ru: catRecoveryRussian, en: catRecoveryEnglish, es: catRecoverySpanish, uk: catRecoveryUkrainian };
const category = { ru: 'Здоровье', en: "Health", es: 'Salud', uk: 'Здоров’я' };
const coverAlt = {
  ru: 'Полосатая кошка в серой послеоперационной попоне наклонилась к миске с кормом',
  en: "Cat in a recovery suit beside a food bowl",
  es: 'Gata atigrada con un body posoperatorio gris inclinada hacia un cuenco de comida',
  uk: 'Смугаста кішка в сірій післяопераційній попоні нахилилася до миски з кормом'
};

export function catRecoveryArticle(language) {
  const article = copy[language];
  const products = mainProducts.map(({ productId, variantId, name, weight }) => ({
    productId, variantId, name: typeof name === 'string' ? name : name[language],
    size: weight === 1800 ? (language === 'en' ? "1.8 kg" : language === 'es' ? '1,8 kg' : '1,8 кг') : weight + (language === 'en' ? ' g' : language === 'es' ? ' g' : ' г')
  }));
  const localLinks = group => links[group].map(({ label, ...link }) => ({ ...link, label: label[language] }));
  return {
    ...article,
    id: 'cat-neutering-recovery',
    section: category[language],
    datePublished: '2026-12-06',
    cover: { src: '/media/journal/cat-home-aftercare.webp', alt: coverAlt[language], width: 1440, height: 960 },
    relatedIds: ['cat-neutering', 'choosing-cat-food', 'cat-water-intake'],
    checklistId: 'recovery-at-home',
    sections: article.sections.map((section, index) => ({
      ...section,
      blocks: [
        ...section.blocks.map(([kind, value]) => {
          if (kind === 'links') return [kind, localLinks(value)];
          if (kind === 'products') return [kind, products];
          return [kind, value];
        }),
        ...(index === 0 ? [['links', localLinks('neutering')]] : [])
      ]
    })),
    sources
  };
}
