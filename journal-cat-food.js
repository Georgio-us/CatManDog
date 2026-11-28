const sources = [
  ['WSAVA - выбор корма и оценка этикетки', 'WSAVA - cómo elegir un alimento y leer la etiqueta', 'https://wsava.org/wp-content/uploads/2021/04/Selecting-a-pet-food-for-your-pet-updated-2021_WSAVA-Global-Nutrition-Toolkit.pdf'],
  ['FEDIAF - нормы питательных веществ', 'FEDIAF - niveles recomendados de nutrientes', 'https://europeanpetfood.org/self-regulation/nutritional-guidelines/'],
  ['AAHA - питание, порции и упитанность', 'AAHA - nutrición, raciones y condición corporal', 'https://www.aaha.org/wp-content/uploads/2021/06/new-2021-aaha-nutrition-and-weight-management-guidelines-with-ref.pdf'],
  ['Royal Canin - Persian Adult', 'Royal Canin - Persian Adult', 'https://www.royalcanin.com/es/cats/products/retail-products/persian-adult-2552'],
  ['Royal Canin - Maine Coon Adult', 'Royal Canin - Maine Coon Adult', 'https://www.royalcanin.com/es/cats/products/retail-products/maine-coon-adult-2550'],
  ['Royal Canin - Sphynx Adult', 'Royal Canin - Sphynx Adult', 'https://www.royalcanin.com/es/cats/products/retail-products/sphynx-adult-2556'],
  ['Royal Canin - Kitten Sterilised', 'Royal Canin - Kitten Sterilised', 'https://www.royalcanin.com/es/cats/products/retail-products/kitten-sterilised-2562'],
  ['Royal Canin - Sterilised 37', 'Royal Canin - Sterilised 37', 'https://www.royalcanin.com/es/cats/products/retail-products/--2537'],
  ['LEONARDO - Finest Selection Pure Chicken', 'LEONARDO - Finest Selection Pure Chicken', 'https://es.leonardo-catfood.com/leonardo-finest-selection-puro-en-pollo-16-x-85-g-es'],
  ['VCA - выбор текстуры и формата', 'VCA - texturas y formatos de alimento', 'https://vcahospitals.com/know-your-pet/dry-canned-or-semi-moist-food-choices-for-cats'],
  ['VCA - постепенный переход на другой корм', 'VCA - transición gradual a otro alimento', 'https://vcahospitals.com/resources/adult/everything-you-need-to-know-about-switching-your-pet-to-adult-wellness-food'],
  ['VCA - признаки боли в зубах', 'VCA - señales de dolor dental', 'https://vcahospitals.com/roberts/know-your-pet/dental-pain-in-cats'],
  ['VOHC - продукты с подтверждённым действием на налёт или камень', 'VOHC - productos aceptados para placa o sarro', 'https://vohc.org/accepted-products/'],
  ['Cornell - потеря аппетита у кошек', 'Cornell - pérdida de apetito en gatos', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/anorexia']
];

const copy = {
  ru: {
    section: 'Питание',
    title: 'Как выбрать корм для кошки и когда его менять',
    summary: 'Что дают породные рецептуры, как выбирать гранулы и когда менять вкус или состав рациона',
    intro: 'Перс спокойно ест обычный корм для взрослых кошек, а крупный мейн-кун выбирает мелкие гранулы. Оба варианта возможны. Название породы на пачке помогает понять, зачем производитель сделал корм таким, но выбрать рацион проще, если сначала посмотреть на возраст, здоровье и то, как конкретный кот ест из своей миски.',
    coverAlt: 'Персидская кошка ест сухой корм из неглубокой миски на кухне',
    sections: [
      {
        id: 'start',
        title: 'С чего начать выбор',
        paragraphs: [
          'Проверьте, что корм полнорационный и предназначен для нужного возраста. На испанской упаковке ищите alimento completo или pienso completo. Котёнку нужен корм для роста, здоровому взрослому коту подходит полнорационный корм для взрослых. Если ветеринар назначил диету, например при заболевании почек или для проверки пищевой реакции, согласуйте с ним замену, новые вкусы и лакомства. Породная линейка относится к повседневному кормлению.',
          'После стерилизации взрослому коту может требоваться меньше энергии. Если вес растёт, посмотрите, сколько калорий он получает вместе с паучами и лакомствами, и обсудите порцию с ветеринаром. Линейка для стерилизованных может быть удобной, если её калорийность и размер порции вам подходят. У котёнка после операции сохраняются потребности роста. Например, Royal Canin Kitten Sterilised рассчитан на котят от 6 до 12 месяцев, а Sterilised 37 предназначен для взрослых.'
        ],
        links: [
          { label: 'Royal Canin Kitten Sterilised', productId: 'rc-kitten' },
          { label: 'Royal Canin Sterilised 37', productId: 'rc-sterilised' }
        ]
      },
      {
        id: 'nutrients',
        title: 'Что смотреть в составе и на этикетке',
        paragraphs: [
          'У рациона несколько задач. Белки дают аминокислоты, а таурин кошка тоже должна получать с пищей. Жиры дают энергию и нужные жирные кислоты, например арахидоновую. Кальций и фосфор важны в определённом соотношении, особенно во время роста. Витамин A, цинк и йод нужны в достаточном количестве. Для повседневного выбора практичнее искать полнорационность и подходящую калорийность, чем пытаться оценить баланс по одному ингредиенту.',
          'На пачке бывают указаны растительные добавки, например экстракт розмарина или полифенолы из растений. У отдельного компонента может быть своя роль в конкретной рецептуре. Само слово «фитонутриенты» ничего не говорит о том, сколько в порции таурина, кальция или энергии. Если сравниваете влажный корм с сухим, учитывайте воду: белок в процентах на пачке удобнее сопоставлять на сухое вещество или на одинаковое количество калорий. Если важного показателя на этикетке нет, запросите его у производителя.'
        ]
      },
      {
        id: 'breed-recipes',
        title: 'Что меняется в породных рецептурах',
        subsections: [
          {
            title: 'Персидская кошка',
            paragraphs: ['Royal Canin Persian Adult выпускают с миндалевидной гранулой. По описанию производителя, её форма облегчает захват при короткой морде. В составе также есть смесь волокон, включая псиллиум, и жирные кислоты. Если перс легко подбирает привычные гранулы, ест достаточно и держит здоровый вес, оставлять обычный полнорационный рацион вполне разумно. Если коту трудно захватывать корм, можно попробовать другую форму или полнорационный влажный паштет.'],
            links: [{ label: 'Royal Canin Persian Adult', productId: 'rc-persian' }]
          },
          {
            title: 'Мейн-кун',
            paragraphs: ['Royal Canin Maine Coon Adult рассчитан на взрослых котов от 15 месяцев. В этой формуле производитель использует крупную кубическую гранулу и заявляет, что она рассчитана на более крупную челюсть. Можно попробовать её, если коту удобнее захватывать и разгрызать такую форму. Размер тела сам по себе не подсказывает, какая гранула окажется удобной.'],
            links: [{ label: 'Royal Canin Maine Coon Adult', productId: 'rc-maine-coon' }]
          },
          {
            title: 'Сфинкс',
            paragraphs: ['У Royal Canin Sphynx Adult отличие касается и питательности: производитель указывает 23% жира и описывает продукт как высококалорийный. Если сфинкс хорошо себя чувствует на обычном корме и сохраняет здоровую упитанность, более калорийная формула ему может не понадобиться. Решение зависит от порции, активности и динамики веса.'],
            links: [{ label: 'Как выбрать корм для сфинкса', articleId: 'sphynx-food-label' }]
          }
        ]
      },
      {
        id: 'texture',
        title: 'Как понять, удобны ли гранулы',
        paragraphs: [
          'Понаблюдайте, как кот берёт корм: легко ли подбирает его, часто ли роняет и доедает ли порцию. Некоторые кошки проглатывают часть гранул целиком. Ради звука хруста увеличивать размер не нужно. Если кот вдруг стал ронять корм, жуёт одной стороной, пускает слюни или отказывается от привычных сухих гранул, запишитесь на осмотр. Причиной может быть боль во рту.',
          'Крупная гранула сама по себе не подтверждает пользу для зубов. Если цель именно стоматологическая, посмотрите, какие конкретные продукты прошли оценку VOHC по налёту или зубному камню, и обсудите уход с ветеринаром.'
        ]
      },
      {
        id: 'examples',
        title: 'Что попробовать в двух обычных ситуациях',
        paragraphs: [
          'Взрослый перс охотно ест привычные гранулы, но вы хотите предложить ему влажный корм. Для пробы можно взять один пауч полнорационного паштета для взрослых, например LEONARDO Pure Chicken. Если кот ест его охотно и нормально переносит, часть обычной порции можно заменить влажным кормом, ориентируясь на калории. Привычные гранулы при этом вполне могут остаться частью рациона.',
          'У взрослого мейн-куна вес начал расти, а к форме привычных гранул вопросов нет. Сначала взвесьте то, что попадает в миску за день, и учтите угощения. Иногда достаточно уточнить порцию привычного корма с ветеринаром. Если нужна другая рецептура, сравнивайте калорийность и удобство отмерять порцию.'
        ],
        links: [{ label: 'LEONARDO Pure Chicken', productId: 'leonardo-wet-pure-chicken' }]
      },
      {
        id: 'transition',
        title: 'Можно ли чередовать вкусы и как часто',
        paragraphs: [
          'У здорового взрослого кота можно сохранять один подходящий рацион годами, пока соответствуют возраст, здоровье и потребности. Обязательного графика смены кормов нет. Можно спокойно пробовать другой вкус или текстуру, если оба корма полнорационные и подходят по возрасту. Например, кот может есть сухой корм утром, а влажный вечером. Считайте калории обоих и уменьшайте одну часть порции, если добавили другую.',
          'При замене основного рациона начните с небольшого количества нового корма и увеличивайте его долю постепенно, обычно за 7-14 дней. В этот период меняйте по одному продукту и смотрите на аппетит, стул и самочувствие. Не нужно вводить новый рецепт каждый день. Если новинка не понравилась, оставьте доступ к привычному корму. Если кот отказывается и от знакомой еды, свяжитесь с ветеринаром.'
        ]
      }
    ],
    takeaway: {
      title: 'Что проверить у полки и дома',
      items: ['Полнорационный ли корм и подходит ли он по возрасту и состоянию здоровья?', 'Удобно ли коту подбирать корм и сколько калорий он съедает за день?', 'Если меняете рацион, можете ли ввести один новый продукт и понаблюдать за реакцией?']
    }
  },
  es: {
    section: 'Alimentación',
    title: 'Cómo elegir la comida de tu gato y cuándo cambiarla',
    summary: 'Qué aportan las fórmulas para razas, cómo valorar las croquetas y cuándo probar otro sabor o receta',
    intro: 'Un persa come sin problema un pienso normal para adultos y un maine coon grande prefiere las croquetas pequeñas. Las dos cosas son posibles. La raza que aparece en la bolsa explica para qué se diseñó una receta. Para decidir si le irá bien a tu gato, empieza por su edad, su salud y lo que ves cuando come.',
    coverAlt: 'Gato persa comiendo pienso en un cuenco bajo en el suelo de la cocina',
    sections: [
      {
        id: 'start',
        title: 'Por dónde empezar',
        paragraphs: [
          'Comprueba que sea un alimento completo para la etapa de vida de tu gato. Busca «alimento completo» o «pienso completo». Un gatito necesita un producto formulado para el crecimiento. Un adulto sano puede comer un alimento de mantenimiento para adultos. Si el veterinario ha pautado una dieta, por ejemplo para una enfermedad renal o para investigar una reacción alimentaria, consulta antes de cambiarla o añadir premios. Las recetas para razas se destinan a la alimentación diaria.',
          'Tras la esterilización, un gato adulto puede necesitar menos energía. Si gana peso, revisa las calorías de todo lo que come, incluidos los sobres y los premios. Una fórmula para adultos esterilizados puede encajar si su densidad energética y la ración se ajustan al gato. Un gatito esterilizado sigue creciendo. Royal Canin Kitten Sterilised, por ejemplo, está dirigido a gatitos de 6 a 12 meses, mientras que Sterilised 37 es para adultos.'
        ],
        links: [
          { label: 'Royal Canin Kitten Sterilised', productId: 'rc-kitten' },
          { label: 'Royal Canin Sterilised 37', productId: 'rc-sterilised' }
        ]
      },
      {
        id: 'nutrients',
        title: 'Qué aportan los ingredientes y qué dice la etiqueta',
        paragraphs: [
          'Cada nutriente cumple una función. Las proteínas aportan aminoácidos. Los gatos también necesitan obtener taurina de la dieta. Las grasas aportan energía y ácidos grasos esenciales, como el araquidónico. El calcio y el fósforo deben guardar una proporción adecuada, especialmente durante el crecimiento. También necesitan cantidades adecuadas de vitamina A, zinc y yodo. En la tienda es más práctico comprobar la etapa de vida y el aporte energético que intentar juzgar el equilibrio de toda la fórmula por un solo ingrediente.',
          'Algunas etiquetas destacan ingredientes de origen vegetal, como extracto de romero o polifenoles. Un ingrediente puede tener una función dentro de la receta. La palabra «fitonutrientes» por sí sola dice poco sobre la taurina, los minerales o la energía de la ración. Si comparas proteína entre un húmedo y un seco, ten en cuenta el agua: compara sobre materia seca o por la misma cantidad de calorías. Puedes pedir al fabricante los datos que no aparezcan publicados.'
        ]
      },
      {
        id: 'breed-recipes',
        title: 'Qué cambia en las fórmulas para razas',
        subsections: [
          {
            title: 'Gato persa',
            paragraphs: ['Royal Canin Persian Adult tiene una croqueta con forma de almendra. El fabricante explica que facilita la prensión en gatos de hocico corto. La fórmula contiene también una mezcla de fibras, entre ellas el psyllium, y ácidos grasos. Si tu persa recoge bien sus croquetas habituales, come lo suficiente y se mantiene en un peso saludable, puede seguir con su alimento completo. Si le cuesta coger las croquetas, prueba otra forma o un paté completo.'],
            links: [{ label: 'Royal Canin Persian Adult', productId: 'rc-persian' }]
          },
          {
            title: 'Maine coon',
            paragraphs: ['Royal Canin Maine Coon Adult va dirigido a gatos de 15 meses en adelante. El fabricante utiliza una croqueta grande y cúbica, diseñada para una mandíbula más grande. Puedes probarla si ves que tu gato recoge y mastica esa forma con más facilidad. El tamaño del gato por sí solo dice poco sobre la croqueta que le resultará más cómoda.'],
            links: [{ label: 'Royal Canin Maine Coon Adult', productId: 'rc-maine-coon' }]
          },
          {
            title: 'Gato esfinge',
            paragraphs: ['En Royal Canin Sphynx Adult cambia también el aporte nutricional: el fabricante declara un 23% de grasa y describe la receta como muy calórica. Un esfinge que se encuentra bien con su comida habitual y se mantiene en buena condición puede seguir con ella. Decide con la ración, su actividad y la evolución del peso en mente.'],
            links: [{ label: 'Cómo elegir comida para un gato esfinge', articleId: 'sphynx-food-label' }]
          }
        ]
      },
      {
        id: 'texture',
        title: 'Cómo saber si le resultan cómodas las croquetas',
        paragraphs: [
          'Mira cómo recoge el alimento, si se le cae con frecuencia y si termina la porción. Algunos gatos tragan parte de las croquetas enteras. Aumentar el tamaño solo para que se oiga el crujido no es necesario. Si de repente deja caer la comida, mastica de un lado, babea o rechaza el pienso que comía antes, pide una revisión. Podría tener dolor en la boca.',
          'El tamaño de una croqueta por sí solo no acredita un beneficio dental. Si buscas ayuda para controlar la placa o el sarro, consulta qué productos específicos han pasado la evaluación del VOHC y habla con el veterinario sobre el cuidado de los dientes.'
        ]
      },
      {
        id: 'examples',
        title: 'Dos situaciones frecuentes al elegir',
        paragraphs: [
          'Tu persa adulto come sus croquetas habituales con gusto y quieres probar un formato húmedo. Puedes llevarte un solo sobre de un paté completo para adultos, como LEONARDO Pure Chicken. Si lo come bien y lo tolera, puedes sustituir parte de su ración habitual por el húmedo, teniendo en cuenta las calorías. Las croquetas que ya conoce pueden seguir formando parte de su alimentación.',
          'Tu maine coon adulto ha empezado a ganar peso y recoge bien sus croquetas. Pesa primero lo que le sirves en todo el día y apunta los premios. A veces basta con revisar la ración con el veterinario. Si necesitas otra receta, compara el aporte energético y la facilidad para pesar la porción.'
        ],
        links: [{ label: 'LEONARDO Pure Chicken', productId: 'leonardo-wet-pure-chicken' }]
      },
      {
        id: 'transition',
        title: 'Cuándo probar otro sabor o cambiar de receta',
        paragraphs: [
          'Un gato adulto sano puede seguir durante años con un alimento que le sienta bien, siempre que siga encajando con su edad y sus necesidades. No hay un calendario obligatorio para cambiarlo. También puedes probar otro sabor o textura si ambos alimentos son completos y adecuados para su etapa. Por ejemplo, puede comer pienso por la mañana y húmedo por la noche. Suma las calorías de las dos raciones y ajusta una si aumentas la otra.',
          'Para sustituir la comida principal, empieza con una cantidad pequeña del nuevo alimento y aumenta su proporción poco a poco, normalmente a lo largo de 7 a 14 días. Introduce un producto cada vez y observa el apetito, las heces y cómo se encuentra. No hace falta estrenar receta todos los días. Si no quiere la novedad, deja a su alcance su comida habitual. Si también deja de comer esa comida, consulta con el veterinario.'
        ]
      }
    ],
    takeaway: {
      title: 'Qué comprobar en la tienda y en casa',
      items: ['¿Es completo y adecuado para su edad y su estado de salud?', '¿Recoge la comida con facilidad y cuántas calorías toma al día?', 'Si cambias el alimento, ¿puedes introducir uno cada vez y observar cómo le sienta?']
    }
  }
};

export function catFoodPreview(language) {
  const article = copy[language];
  return {
    ...article,
    id: 'choosing-cat-food',
    cover: { src: '/media/journal/persian-at-bowl.webp', alt: article.coverAlt },
    relatedIds: ['sphynx-food-label', 'cat-water-intake'],
    sources: sources.map(([ru, es, url]) => ({ url, label: language === 'es' ? es : ru }))
  };
}
