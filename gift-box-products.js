// Own assembled products. These remain private drafts until the component list,
// availability and order payload have been reviewed with the owner.
const photo = (file, alt) => ({
  src: `/media/gift-box-2026-11-28/${file}`,
  alt,
  presentation: 'editorial'
});

const mixedGallery = [
  photo('mixed-house-and-contents-light-v4.webp', 'Casita regalo junto a una posible combinación de productos'),
  photo('house-front-black-ribbon-light-v4.webp', 'Casita regalo llena y cerrada con lazo negro'),
  photo('mixed-contents-only-light-v4.webp', 'Ejemplo de contenido con Churu, dos sobres y dos ratones'),
  photo('mixed-house-side-spill-light-v4.webp', 'Casita de lado con productos a la vista')
];

const churuGallery = [
  photo('churu-house-side-spill-light-v4.webp', 'Casita de lado con sticks Churu a la vista'),
  photo('house-front-green-ribbon-light-v4.webp', 'Casita regalo llena y cerrada con lazo verde'),
  photo('house-three-quarter-black-ribbon-light-v4.webp', 'Casita regalo con lazo negro vista en tres cuartos')
];

export const giftBoxProducts = [
  {
    id: 'cmd-gift-box-mix',
    name: 'Casita regalo para gatos - Churu, sobres y juguete',
    brand: 'CatManDog', category: 'Подарочные наборы', pet: 'cat',
    price: 14.99, priceStatus: 'confirmed', saleStatus: 'unavailable',
    availabilityStatus: 'pending', sourceOrderable: false,
    isReal: true, catalogHidden: true, giftBoxType: 'mixed',
    image: mixedGallery[0], gallery: mixedGallery,
    sizes: ['1 set'], optionLabel: 'Contenido',
    description: 'Una pequeña casita de regalo que se prepara según los gustos de tu gato. Esta versión incluye un paquete de cuatro sticks Churu, dos sobres de comida húmeda y un juguete pequeño. Antes de abrir los pedidos confirmaremos las opciones disponibles y el contenido exacto.',
    details: [
      'Set preparado por CatManDog en una caja de regalo con forma de casita',
      'Cuatro sticks Churu, dos sobres y un juguete pequeño',
      'Los sabores y el juguete de las fotos son ejemplos; las opciones definitivas están por confirmar'
    ],
    localized: {
      ru: {
        name: 'Подарочный домик для кота - лакомство, паучи и игрушка',
        description: 'Небольшой подарочный домик для кота, который можно собрать под его вкусы. В выбранный вариант войдут упаковка Churu из четырёх стиков, два пауча влажного корма и небольшая игрушка. Перед оформлением покажем точный состав каждого элемента.',
        details: ['Собственный сборный набор CatManDog в подарочной коробке-домике', 'Четыре стика Churu, два пауча и одна небольшая игрушка', 'Показанные вкусы и игрушка - пример; окончательный список выбора уточняется']
      },
      es: {
        name: 'Casita regalo para gatos - Churu, sobres y juguete',
        description: 'Una pequeña casita de regalo que se prepara según los gustos de tu gato. Esta versión incluye un paquete de cuatro sticks Churu, dos sobres de comida húmeda y un juguete pequeño. Antes de abrir los pedidos confirmaremos las opciones disponibles y el contenido exacto.',
        details: ['Set preparado por CatManDog en una caja de regalo con forma de casita',
          'Cuatro sticks Churu, dos sobres y un juguete pequeño',
          'Los sabores y el juguete de las fotos son ejemplos; las opciones definitivas están por confirmar']
      },
      uk: {
        name: 'Подарунковий будиночок для кота - Churu, паучі та іграшка',
        description: 'Невеликий подарунковий будиночок, який можна зібрати за смаками кота. До цього варіанта входять упаковка з чотирьох стіків Churu, два паучі вологого корму та маленька іграшка. Перед відкриттям замовлень підтвердимо доступні варіанти й точний склад.',
        details: ['Набір CatManDog у подарунковій коробці у формі будиночка',
          'Чотири стіки Churu, два паучі та одна невелика іграшка',
          'Смаки та іграшка на фото - приклад; остаточні варіанти ще уточнюються']
      }
    }
  },
  {
    id: 'cmd-gift-box-churu-12',
    name: 'Casita regalo para gatos - 12 sticks Churu',
    brand: 'CatManDog', category: 'Подарочные наборы', pet: 'cat',
    price: 14.99, priceStatus: 'confirmed', saleStatus: 'unavailable',
    availabilityStatus: 'pending', sourceOrderable: false,
    isReal: true, catalogHidden: true, giftBoxType: 'churu_only',
    image: churuGallery[0], gallery: churuGallery,
    sizes: ['1 set'], optionLabel: 'Sabores',
    description: 'Una casita regalo con doce sticks Churu individuales. La idea es combinar sabores para preparar el contenido que prefiera tu gato. La fotografía muestra una presentación posible; antes de abrir los pedidos confirmaremos los sabores disponibles.',
    details: [
      'Set preparado por CatManDog en una caja de regalo con forma de casita',
      'Contiene 12 sticks Churu individuales',
      'La lista de sabores disponibles y la forma de elegirlos están por confirmar'
    ],
    localized: {
      ru: {
        name: 'Подарочный домик для кота - 12 стиков Churu',
        description: 'Подарочный домик, наполненный двенадцатью отдельными стиками Churu. Вкусы можно будет сочетать при сборке набора. Фотография показывает вариант оформления, а точный состав выбранных вкусов будет указан перед заказом.',
        details: ['Собственный сборный набор CatManDog в подарочной коробке-домике', 'Внутри 12 отдельных стиков Churu', 'Перечень доступных вкусов и порядок выбора уточняются']
      },
      es: {
        name: 'Casita regalo para gatos - 12 sticks Churu',
        description: 'Una casita regalo con doce sticks Churu individuales. La idea es combinar sabores para preparar el contenido que prefiera tu gato. La fotografía muestra una presentación posible; antes de abrir los pedidos confirmaremos los sabores disponibles.',
        details: ['Set preparado por CatManDog en una caja de regalo con forma de casita',
          'Contiene 12 sticks Churu individuales',
          'La lista de sabores disponibles y la forma de elegirlos están por confirmar']
      },
      uk: {
        name: 'Подарунковий будиночок для кота - 12 стіків Churu',
        description: 'Подарунковий будиночок із дванадцятьма окремими стіками Churu. Смаки можна буде поєднати за вподобаннями кота. Фотографія показує один із варіантів оформлення; перед відкриттям замовлень підтвердимо доступні смаки.',
        details: ['Набір CatManDog у подарунковій коробці у формі будиночка',
          'Містить 12 окремих стіків Churu',
          'Перелік смаків і спосіб їх вибору ще уточнюються']
      }
    }
  }
];
