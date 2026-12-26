import { catHydrationRussian } from './journal-cat-hydration-ru.js';
import { catHydrationSpanish } from './journal-cat-hydration-es.js';
import { catHydrationEnglish } from './journal-cat-hydration-en.js';
import { catHydrationUkrainian } from './journal-cat-hydration-uk.js';

const sources = [
    { label: "WSAVA (World Small Animal Veterinary Association) - Water - The Forgotten Nutrient", url: "https://www.vin.com/apputil/content/defaultadv1.aspx?catId=35311&id=5709752&pId=11372" },
    { label: "AAHA (American Animal Hospital Association) - Fluid Therapy Guidelines for Dogs and Cats", url: "https://www.aaha.org/resources/2024-aaha-fluid-therapy-guidelines-for-dogs-and-cats/section-3-fluids-for-replacement-and-maintenance/" },
    { label: "VCA Animal Hospitals - How To Get Your Cat To Drink More Water", url: "https://vcahospitals.com/resources/preventive-cat/nutrition/tips-to-encourage-cats-to-drink-more-water" },
    { label: "Cornell Feline Health Center - Feline Lower Urinary Tract Disease", url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-lower-urinary-tract-disease" },
    { label: "Cornell Feline Health Center - Hydration", url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/hydration" },
];

const products = {
  water: [
    {
      productId: 'heybopet-hb-pwfs-s30s', variantId: 'heybopet-hb-pwfs-s30s-white',
      names: { ru: 'Беспроводной фонтанчик HeyboPet', en: "HeyboPet cordless water fountain", es: 'Fuente inalámbrica HeyboPet', uk: 'Бездротовий фонтанчик HeyboPet' },
      sizes: { ru: 'Белый · 3 л', en: "White · 3 l", es: 'Blanca · 3 l', uk: 'Білий · 3 л' }
    }
  ],
  food: [
    {
      productId: 'leonardo-wet-pure-chicken', variantId: 'leonardo-wet-pure-chicken-85g',
      name: 'LEONARDO Finest Selection Pure Chicken'
    },
    {
      productId: 'rc-kitten-jelly', variantId: 'rc-kitten-jelly-85g',
      names: { ru: 'Royal Canin Kitten в желе', en: "Royal Canin Kitten in Jelly", es: 'Royal Canin Kitten en gelatina', uk: 'Royal Canin Kitten у желе' }
    },
    {
      productId: 'rc-wet', variantId: 'rc-wet-85g',
      names: { ru: 'Royal Canin Sterilised в соусе', en: "Royal Canin Sterilised in Gravy", es: 'Royal Canin Sterilised en salsa', uk: 'Royal Canin Sterilised у соусі' }
    }
  ]
};

const copy = {
  ru: {
    ...catHydrationRussian,
    section: 'Здоровье',
    coverAlt: 'Полосатая кошка пьёт воду из неглубокой миски на кухонном полу'
  },
  en: {
    ...catHydrationEnglish,
    section: "Health",
    coverAlt: "Tabby cat drinking water from a shallow bowl on the kitchen floor"
  },
  es: {
    ...catHydrationSpanish,
    section: 'Salud',
    coverAlt: 'Gato atigrado bebiendo agua de un cuenco bajo en el suelo de la cocina'
  },
  uk: {
    ...catHydrationUkrainian,
    section: 'Здоров’я',
    coverAlt: 'Смугаста кішка п’є воду з неглибокої миски на підлозі'
  }
};

export function catHydrationArticle(language) {
  const article = copy[language];
  return {
    ...article,
    id: 'cat-water-intake',
    cover: { src: '/media/journal/cat-drinking-water.webp', alt: article.coverAlt },
    relatedIds: ['choosing-cat-food', 'home'],
    sections: article.sections.map(section => ({
      ...section,
      blocks: section.blocks.map(([kind, content]) => kind === 'products'
        ? [kind, products[content].map(({ productId, variantId, name, names, sizes }) => ({
          productId, variantId, name: names?.[language] ?? name, size: sizes?.[language] ?? (language === 'en' ? '85 g' : language === 'es' ? '85 g' : '85 г')
        }))]
        : [kind, content])
    })),
    sources
  };
}
