import { dogSets, dogCopy, dogContents } from './dog-gifts.js';

// Own assembled products. The customer selects the contents at checkout.
const photo = (file, alt) => ({
  src: `/media/gift-box-2026-11-28/${file}`,
  alt,
  presentation: 'editorial'
});

const mixedGallery = [
  photo('house-front-black-ribbon-light-v4.webp', 'Casita regalo llena y cerrada con lazo negro'),
  photo('mixed-house-and-contents-light-v4.webp', 'Casita regalo junto a una posible combinación de productos'),
  photo('mixed-contents-only-light-v4.webp', 'Ejemplo de contenido con Churu, dos sobres y dos ratones'),
  photo('mixed-house-side-spill-light-v4.webp', 'Casita de lado con productos a la vista')
];

const churuGallery = [
  photo('house-front-green-ribbon-light-v4.webp', 'Casita regalo llena y cerrada con lazo verde'),
  photo('churu-house-side-spill-light-v4.webp', 'Casita de lado con sticks Churu a la vista'),
  photo('house-three-quarter-black-ribbon-light-v4.webp', 'Casita regalo con lazo negro vista en tres cuartos')
];

export const giftBoxProducts = [
  {
    id: 'cmd-gift-box-mix',
    name: 'Casita regalo para gatos - Churu, sobres y juguete',
    brand: 'CatManDog', category: 'Подарочные наборы', pet: 'cat',
    price: 14.99, priceStatus: 'confirmed', saleStatus: 'available',
    availabilityStatus: 'source_on_demand', sourceOrderable: true,
    isReal: true, catalogHidden: true, giftBoxType: 'mixed',
    image: mixedGallery[0], landingImage: mixedGallery[1], gallery: mixedGallery,
    sizes: ['1 set'], optionLabel: 'Contenido',
    description: 'Una casita regalo para gatos con un paquete Churu de cuatro sticks, dos sobres de comida húmeda y un juguete pequeño. Puedes cambiar cada componente.',
    details: [
      'Set preparado por CatManDog en una caja de regalo con forma de casita',
      'Cuatro sticks Churu, dos sobres y un juguete pequeño',
      'Elige el sabor de Churu, cada sobre y el juguete'
    ],
    localized: {
      ru: {
        name: 'Подарочный домик для кота - лакомство, паучи и игрушка',
        cartLabel: 'Churu + 2 пауча + игрушка',
        description: 'Подарочный домик для кота с упаковкой Churu из четырёх стиков, двумя паучами влажного корма и небольшой игрушкой. Каждый компонент можно выбрать.',
        details: ['Подарочная коробка-домик CatManDog', 'Четыре стика Churu, два пауча и одна небольшая игрушка', 'Выберите вкус Churu, каждый пауч и игрушку']
      },
      en: {
        name: "Gift house for cats - Churu, pouches and toy",
        cartLabel: "Churu + 2 pouches + toy",
        description: "A cat house with a pack of four Churu sticks, two wet food pouches and a small toy. You can change each component.",
        details: ["Set prepared by CatManDog in a house-shaped gift box",
          "Four Churu sticks, two pouches and a small toy",
          "Choose the Churu flavour, each pouch and a toy"]
      },
      es: {
        name: 'Casita regalo para gatos - Churu, sobres y juguete',
        cartLabel: 'Churu + 2 sobres + juguete',
        description: 'Una casita regalo para gatos con un paquete Churu de cuatro sticks, dos sobres de comida húmeda y un juguete pequeño. Puedes cambiar cada componente.',
        details: ['Set preparado por CatManDog en una caja de regalo con forma de casita',
          'Cuatro sticks Churu, dos sobres y un juguete pequeño',
          'Elige el sabor de Churu, cada sobre y el juguete']
      },
      uk: {
        name: 'Подарунковий будиночок для кота - Churu, паучі та іграшка',
        cartLabel: 'Churu + 2 паучі + іграшка',
        description: 'Подарунковий будиночок для кота з упаковкою Churu із чотирьох стіків, двома паучами вологого корму та маленькою іграшкою. Кожен компонент можна обрати.',
        details: ['Набір CatManDog у подарунковій коробці у формі будиночка',
          'Чотири стіки Churu, два паучі та одна невелика іграшка',
          'Оберіть смак Churu, кожен пауч та іграшку']
      }
    }
  },
  {
    id: 'cmd-gift-box-churu-12',
    name: 'Casita regalo para gatos - 12 sticks Churu',
    brand: 'CatManDog', category: 'Подарочные наборы', pet: 'cat',
    price: 14.99, priceStatus: 'confirmed', saleStatus: 'available',
    availabilityStatus: 'source_on_demand', sourceOrderable: true,
    isReal: true, catalogHidden: true, giftBoxType: 'churu_only',
    image: churuGallery[0], landingImage: churuGallery[1], gallery: churuGallery,
    sizes: ['1 set'], optionLabel: 'Sabores',
    description: 'Una casita regalo con doce sticks Churu individuales y un juguete Duvo+ a elegir. Combina cuatro sabores para prepararla a tu gusto.',
    details: [
      'Set preparado por CatManDog en una caja de regalo con forma de casita',
      'Contiene 12 sticks Churu individuales y un juguete Duvo+ a elegir',
      'Puedes combinar cuatro sabores'
    ],
    localized: {
      ru: {
        name: 'Подарочный домик для кота - 12 стиков Churu',
        cartLabel: '12 стиков Churu + игрушка',
        description: 'Подарочный домик с двенадцатью отдельными стиками Churu и игрушкой Duvo+ на выбор. Можно сочетать четыре вкуса.',
        details: ['Подарочная коробка-домик CatManDog', 'Внутри 12 отдельных стиков Churu и одна игрушка Duvo+ на выбор', 'Четыре вкуса можно сочетать']
      },
      en: {
        name: "Gift house for cats - 12 Churu sticks",
        cartLabel: "12 Churu sticks + toy",
        description: "A small gift house with twelve individual Churu sticks and a Duvo+ toy to choose from. Combine four flavours to prepare it to your liking.",
        details: ["Set prepared by CatManDog in a house-shaped gift box",
          "Contains 12 individual Churu sticks and a Duvo+ toy to choose from",
          "You can combine four flavours"]
      },
      es: {
        name: 'Casita regalo para gatos - 12 sticks Churu',
        cartLabel: '12 sticks Churu + juguete',
        description: 'Una casita regalo con doce sticks Churu individuales y un juguete Duvo+ a elegir. Combina cuatro sabores para prepararla a tu gusto.',
        details: ['Set preparado por CatManDog en una caja de regalo con forma de casita',
          'Contiene 12 sticks Churu individuales y un juguete Duvo+ a elegir',
          'Puedes combinar cuatro sabores']
      },
      uk: {
        name: 'Подарунковий будиночок для кота - 12 стіків Churu',
        cartLabel: '12 стіків Churu + іграшка',
        description: 'Подарунковий будиночок із дванадцятьма окремими стіками Churu та іграшкою Duvo+ на вибір. Можна поєднати чотири смаки.',
        details: ['Набір CatManDog у подарунковій коробці у формі будиночка',
          'Містить 12 окремих стіків Churu та одну іграшку Duvo+ на вибір',
          'Чотири смаки можна поєднати']
      }
    }
  }
];

for (const [index,id] of Object.keys(dogSets).entries()) {
  const localized = Object.fromEntries(Object.entries(dogCopy).map(([lang,c])=>[lang,{
    name: c[0]+' - '+(index?'Play':'Classic'), cartLabel:c[3],
    description:{
      en: ["The set starts with lamb and salmon strips, a pouch of Mini Adult and a blue cotton bone.", "The house includes chicken and wild boar strips, chicken with pumpkin and a Trixie rope toy."],
      es:['La combinación inicial reúne tiras de cordero y salmón, un sobre Mini Adult y un hueso de algodón azul. ', 'La casita incluye de partida tiras de pollo y jabalí, pollo con calabaza y una cuerda Trixie. '],
      ru:['В стартовом наборе полоски с ягнёнком и лососем, пауч Mini Adult и голубая хлопковая косточка. ', 'В основе набора полоски с курицей и кабаном, пауч с курицей и тыквой и канат Trixie. '],
      uk:['У початковому наборі смужки з ягням і лососем, пауч Mini Adult та блакитна бавовняна кісточка. ', 'В основі набору смужки з куркою та кабаном, пауч із куркою та гарбузом і канат Trixie. ']
    }[lang][index]+c[8], details:[...dogContents(dogSets[id],lang),c[9]]
  }]));
  const landingImage = {src:'/media/dog-gift/'+(index?'second':'set')+'.webp',alt:localized.es.name,presentation:'editorial'};
  const gallery = [landingImage,mixedGallery[0],churuGallery[2]];
  giftBoxProducts.push({
    id, ...localized.es, localized, brand:'CatManDog', category:'Подарочные наборы', pet:'dog',
    price:14.99,priceStatus:'confirmed',saleStatus:'available',availabilityStatus:'source_on_demand',
    sourceOrderable:true,isReal:true,catalogHidden:true,giftBoxType:id,
    image:gallery[0], landingImage, gallery, sizes:['1 set'], optionLabel:'Contenido'
  });
}
