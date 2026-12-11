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
    description: 'Una casita regalo con doce sticks Churu individuales y un ratón de juguete Duvo+. Combina cuatro sabores para prepararla a tu gusto.',
    details: [
      'Set preparado por CatManDog en una caja de regalo con forma de casita',
      'Contiene 12 sticks Churu individuales y un ratón de juguete Duvo+',
      'Puedes combinar cuatro sabores'
    ],
    localized: {
      ru: {
        name: 'Подарочный домик для кота - 12 стиков Churu',
        cartLabel: '12 стиков Churu + игрушка-мышка',
        description: 'Подарочный домик с двенадцатью отдельными стиками Churu и игрушкой-мышкой Duvo+. Можно сочетать четыре вкуса.',
        details: ['Подарочная коробка-домик CatManDog', 'Внутри 12 отдельных стиков Churu и одна игрушка-мышка Duvo+', 'Четыре вкуса можно сочетать']
      },
      es: {
        name: 'Casita regalo para gatos - 12 sticks Churu',
        cartLabel: '12 sticks Churu + un ratón de juguete',
        description: 'Una casita regalo con doce sticks Churu individuales y un ratón de juguete Duvo+. Combina cuatro sabores para prepararla a tu gusto.',
        details: ['Set preparado por CatManDog en una caja de regalo con forma de casita',
          'Contiene 12 sticks Churu individuales y un ratón de juguete Duvo+',
          'Puedes combinar cuatro sabores']
      },
      uk: {
        name: 'Подарунковий будиночок для кота - 12 стіків Churu',
        cartLabel: '12 стіків Churu + іграшка-мишка',
        description: 'Подарунковий будиночок із дванадцятьма окремими стіками Churu та іграшкою-мишкою Duvo+. Можна поєднати чотири смаки.',
        details: ['Набір CatManDog у подарунковій коробці у формі будиночка',
          'Містить 12 окремих стіків Churu та одну іграшку-мишку Duvo+',
          'Чотири смаки можна поєднати']
      }
    }
  }
];
