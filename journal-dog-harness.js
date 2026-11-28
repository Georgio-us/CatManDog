const media = '/media/journal';
const sources = [
  ['Dogs Trust - выбор шлейки и приучение', 'Dogs Trust - cómo elegir y presentar el arnés', 'https://www.dogstrust.org.uk/dog-advice/training/outdoors/harness-training'],
  ['VCA - типы шлеек и безопасность посадки', 'VCA - tipos de arnés y seguridad del ajuste', 'https://vcahospitals.com/know-your-pet/collar-and-harness-options-for-dogs'],
  ['VCA - крепления поводка и прогулка без натяжения', 'VCA - anclajes y paseos con correa floja', 'https://vcahospitals.com/know-your-pet/controlling-pulling-on-walks'],
  ['Williams и соавторы - влияние конструкции шлейки на шаг', 'Williams y colaboradores - efecto del diseño del arnés sobre la marcha', 'https://doi.org/10.1080/10888705.2023.2259796'],
  ['Ruffwear - как измерить обхват груди', 'Ruffwear - cómo medir el contorno del pecho', 'https://ruffwear.com/blogs/explored/the-size-is-right-how-to-measure-for-your-dogs-gear']
];

const copy = {
  ru: {
    section: 'Прогулки и поездки',
    title: 'Как выбрать шлейку для собаки и проверить посадку',
    summary: 'Какие мерки снять, как проверить свободу шага и что делать, если собака пятится',
    intro: 'Шлейка может аккуратно выглядеть на стоящей собаке, а на прогулке сдвигаться к горлу или задевать локти. Бывает и наоборот: ремни кажутся свободными на глаз, но после регулировки хорошо держатся. Примерку удобнее разбить на три проверки: мерки перед покупкой, шаг на свободном поводке и посадка, если собака делает шаг назад.',
    coverAlt: 'Собака идёт в прогулочной шлейке на свободном поводке',
    sections: [
      {
        id: 'measure',
        title: 'Снимите мерки до покупки',
        paragraphs: [
          'Попросите собаку спокойно встать на все четыре лапы. Мягкой лентой измерьте обхват грудной клетки в самом широком месте, обычно сразу за передними лапами. Лента прилегает к шерсти без натяжения. Если таблица модели просит обхват шеи, измерьте и его там, где по схеме производителя проходит передняя часть шлейки. У разных моделей это место может отличаться от положения ошейника.',
          'Запишите мерки в сантиметрах и сверяйте их с таблицей конкретной модели. Размеры S или T2 у разных шлеек могут сильно отличаться. Если грудь попадает в одну строку таблицы, а шея в другую, уточните диапазоны регулировки либо примерьте обе. У щенка мерки стоит периодически перепроверять. Слишком свободная шлейка «на вырост» легче сдвигается, когда собака резко меняет направление.'
        ],
        photo: {
          src: media + '/measuring-dog-chest.webp',
          alt: 'Мягкая лента охватывает грудную клетку стоящей собаки за передними лапами',
          caption: 'Измеряйте грудную клетку на стоящей собаке'
        }
      },
      {
        id: 'design',
        title: 'Выберите конструкцию под вашу прогулку',
        subsections: [
          {
            title: 'Ремни и застёжки',
            paragraphs: ['Для обычных прогулок ищите модель, которая регулируется по корпусу и не мешает собаке шагать. У Y-образной шлейки ремни сходятся спереди на груди. Это удобная отправная точка для примерки, но посадку всё равно проверяют на конкретной собаке. В исследовании с 66 собаками эффект разных шлеек на походку зависел от строения тела. Если собака не любит просовывать голову, попробуйте модель, которая застёгивается и у шеи.']
          },
          {
            title: 'Куда цеплять поводок',
            paragraphs: ['Кольцо на спине удобно, когда собака уже спокойно идёт на поводке. Переднее крепление, если оно предусмотрено, помогает мягко перенаправить собаку к вам. Проверьте, не перекашивается ли при этом шлейка и не проходит ли поводок под передней лапой. Если собака тянет, отрабатывайте ходьбу на свободном поводке с поощрением. Плавная смена направления и награда за несколько спокойных шагов полезнее постоянного натяжения.']
          }
        ]
      },
      {
        id: 'walking-fit',
        title: 'Проверьте посадку стоя и в движении',
        paragraphs: [
          'Застегните все пряжки и проверьте, что передняя часть лежит на груди, а ремень вокруг корпуса находится за локтями. Между ремнём и телом должен свободно проходить хотя бы палец. Точный зазор сверяйте с инструкцией модели. Ремень не должен врезаться при вдохе, а шлейка не должна свободно прокручиваться по корпусу.',
          'Дайте собаке пройти несколько шагов на свободном поводке, повернуться в обе стороны и опустить голову. Сбоку видно, укорачивает ли она шаг передними лапами. Посмотрите, не трётся ли ремень о подмышки и не ползёт ли передняя часть к горлу. После первой короткой прогулки снимите шлейку и осмотрите кожу. Покраснение, заломы шерсти и попытки чесать одно и то же место помогают понять, где стоит поправить ремень или сменить модель.'
        ]
      },
      {
        id: 'backing-out',
        title: 'Что проверить, если собака пятится',
        paragraphs: [
          'Слишком широкое отверстие у шеи или свободный ремень корпуса могут позволить собаке выскользнуть задним ходом. Проверяйте это дома или на закрытой площадке. Держите поводок свободно и наблюдайте, если собака сама делает шаг назад. Не тяните её в противоположную сторону. Если шлейка заметно едет к голове, а локоть начинает выходить из петли, отрегулируйте ремни и повторите спокойную примерку.',
          'Для собак, которые регулярно пятятся или уже выскальзывали, можно примерить шлейку с дополнительным задним ремнём. Такие модели бывают полезны собакам с глубокой грудью и более узкой талией. Подберите её так, чтобы задний ремень не давил на живот и собака могла двигаться свободно. Если обычная шлейка всё время сползает даже после регулировки, попробуйте другую форму. Перед прогулкой проверьте пряжки, швы и карабин поводка.'
        ]
      },
      {
        id: 'getting-used',
        title: 'Как приучить собаку к новой шлейке',
        paragraphs: [
          'Если собака отходит при виде шлейки, начните дома. Положите её на пол и дайте собаке подойти самой. Поощрите спокойный интерес. В следующий раз поднимите шлейку и предложите лакомство рядом с отверстием для головы. Когда собака спокойно подаётся вперёд, ненадолго застегните шлейку, поощрите её и снимите. Постепенно увеличивайте время, пока она не сможет сделать в ней несколько обычных шагов без напряжения.',
          'Если собака замирает, пригибается или пытается уйти, сделайте паузу и вернитесь к шагу, на котором ей было спокойно. Когда примерка уже проходит легко, начните с короткого знакомого маршрута. После прогулки снимите шлейку, если не можете присматривать за собакой: ремни могут зацепиться за мебель или выступы. После стирки и по мере роста собаки проверяйте регулировку снова.'
        ]
      },
      {
        id: 'catalog-options',
        title: 'Две прогулочные шлейки в каталоге CatManDog',
        subsections: [
          {
            title: 'Yagu Confort Acolchado Azul',
            paragraphs: ['Синяя модель с мягкой подкладкой. Её стоит посмотреть, если вам нужна прогулочная шлейка и важно, чтобы широкие участки ремней не натирали. В карточке для вариантов T2, T3 и T4 указаны мерки. Сверьте и шею, и грудь, а после регулировки проверьте, не задевает ли шлейка локоть при шаге.'],
            links: [{ label: 'Размеры Yagu Confort Acolchado Azul', productId: 'dog-yagu-harness-blue' }]
          },
          {
            title: 'Yagu Petral Reflectante Aqua',
            paragraphs: ['Светоотражающие элементы могут помочь заметить собаку при свете фар или фонаря. Эта карточка показывает вариант Aqua T1. Проверьте мерки перед заказом, а на примерке посмотрите, не смещаются ли ремни, когда собака поворачивается. Если собака уже выскальзывала из шлейки, сначала решите задачу посадки и только потом выбирайте по видимости или цвету.'],
            links: [{ label: 'Шлейка Yagu Petral Reflectante Aqua T1', productId: 'yagu-1126841-studio' }]
          }
        ]
      }
    ],
    takeaway: {
      title: 'Проверка перед выходом',
      items: ['Мерки совпадают с таблицей выбранной модели', 'Собака свободно шагает, поворачивается и опускает голову', 'Ремни на месте при шаге назад, пряжки и карабин закрыты']
    }
  },
  es: {
    section: 'Paseos y viajes',
    title: 'Cómo elegir un arnés para perros y comprobar el ajuste',
    summary: 'Qué medir, cómo comprobar que el perro anda con libertad y qué hacer si retrocede',
    intro: 'Un arnés puede parecer bien colocado cuando el perro está quieto y, al salir, deslizarse hacia la garganta o rozarle los codos. También puede parecer holgado a simple vista y asentarse bien después de regularlo. Haz tres comprobaciones: toma medidas antes de comprar, observa el paso con la correa floja y revisa qué ocurre si el perro da un paso hacia atrás.',
    coverAlt: 'Perro caminando con un arnés de paseo y la correa floja',
    sections: [
      {
        id: 'measure',
        title: 'Qué medir antes de comprar',
        paragraphs: [
          'Pide al perro que se quede tranquilo de pie sobre las cuatro patas. Con una cinta flexible, mide la parte más ancha de la caja torácica, normalmente justo detrás de las patas delanteras. La cinta debe tocar el pelo sin apretar. Si la tabla pide también el contorno del cuello, mídelo donde el fabricante indica que va la parte delantera del arnés. Ese punto puede quedar a una altura distinta de la del collar.',
          'Anota las dos medidas en centímetros y usa la guía del modelo elegido. Una S o una T2 pueden representar medidas diferentes según el arnés. Si el pecho entra en una talla y el cuello en otra, comprueba los márgenes de regulación o prueba las dos. Si es un cachorro, vuelve a medirlo a medida que crece. Un arnés demasiado holgado se desplaza con más facilidad cuando el perro cambia de dirección.'
        ],
        photo: {
          src: media + '/measuring-dog-chest.webp',
          alt: 'Una cinta de medir rodea el pecho de un perro de pie detrás de las patas delanteras',
          caption: 'Mide el contorno del pecho con el perro de pie'
        }
      },
      {
        id: 'design',
        title: 'Qué diseño encaja con vuestros paseos',
        subsections: [
          {
            title: 'Cintas y hebillas',
            paragraphs: ['Para el paseo de diario, busca un modelo que se regule alrededor del cuerpo y permita al perro andar con soltura. En un arnés en Y, las cintas se unen delante sobre el pecho. Es una opción para probar y comprobar cómo le sienta a tu perro. En un estudio con 66 perros, el efecto de distintos arneses sobre la marcha varió con la constitución del animal. Si le incomoda meter la cabeza, prueba un modelo que también se abroche en el cuello.']
          },
          {
            title: 'Dónde enganchar la correa',
            paragraphs: ['La anilla dorsal resulta práctica cuando el perro ya camina con calma. Si el modelo tiene un anclaje delantero, puede ayudarte a redirigirlo suavemente hacia ti. Comprueba que el arnés no se gire y que la correa no quede bajo una pata delantera. Si tira, practica andar con la correa floja y recompensa varios pasos tranquilos. Un cambio suave de dirección y un premio ayudan a practicar sin mantener la correa tensa.']
          }
        ]
      },
      {
        id: 'walking-fit',
        title: 'Comprueba el ajuste de pie y al caminar',
        paragraphs: [
          'Cierra todas las hebillas. Revisa que la parte delantera se apoye en el pecho y que la cinta que rodea el cuerpo quede detrás de los codos. Deberías poder pasar al menos un dedo cómodamente por debajo de la cinta. Consulta las instrucciones del modelo para confirmar la holgura. La cinta no debe apretar cuando respira ni quedar tan suelta que el arnés pueda girar alrededor del cuerpo.',
          'Deja que dé unos pasos con la correa floja, gire hacia ambos lados y baje la cabeza. Desde un lado puedes ver si acorta el paso de las patas delanteras. Fíjate en si la cinta roza las axilas o la parte delantera sube hacia la garganta. Tras el primer paseo corto, quítaselo y revisa la piel. El enrojecimiento, el pelo aplastado y el rascado repetido pueden indicar dónde corregir el ajuste o si conviene probar otro modelo.'
        ]
      },
      {
        id: 'backing-out',
        title: 'En qué fijarse si tu perro retrocede',
        paragraphs: [
          'Con una abertura de cuello demasiado grande o una cinta del cuerpo demasiado floja, un perro puede salirse al retroceder. Compruébalo en casa o en un recinto cerrado. Mantén la correa floja y observa si da un paso atrás por sí mismo. Evita tirar en la dirección contraria. Si el arnés se desliza claramente hacia la cabeza o el codo empieza a salir, regula las cintas y repite la prueba con calma.',
          'Si tu perro retrocede a menudo o ya se ha salido del arnés, prueba un diseño con una cinta trasera adicional. Puede encajar en perros de pecho profundo y cintura más estrecha. Ajusta la cinta de forma que no presione el abdomen y el perro pueda moverse con soltura. Si el arnés habitual sigue deslizándose después de regularlo, prueba otra forma. Antes de salir, revisa las hebillas, las costuras y el mosquetón.'
        ]
      },
      {
        id: 'getting-used',
        title: 'Cómo acostumbrar al perro al arnés',
        paragraphs: [
          'Si se aparta cuando ve el arnés, empieza en casa. Déjalo en el suelo para que se acerque por su cuenta y premia el interés tranquilo. La próxima vez, levántalo y ofrece un premio cerca de la abertura de la cabeza. Cuando se acerque con calma, abróchalo unos segundos, prémialo y quítaselo. Aumenta el tiempo poco a poco hasta que pueda dar varios pasos a gusto.',
          'Si se queda quieto, se encoge o intenta alejarse, haz una pausa y vuelve al paso en el que estaba cómodo. Cuando tolere bien el arnés, empieza por una vuelta corta y conocida. Tras el paseo, quítaselo si no puedes supervisarlo: las cintas pueden engancharse en muebles o salientes. Comprueba el ajuste de nuevo si lavas el arnés o si el perro está creciendo.'
        ]
      },
      {
        id: 'catalog-options',
        title: 'Dos arneses de paseo del catálogo CatManDog',
        subsections: [
          {
            title: 'Yagu Confort Acolchado Azul',
            paragraphs: ['Modelo azul con acolchado. Puedes valorarlo si buscas un arnés de paseo con zonas anchas y suaves en contacto con el cuerpo. La ficha recoge medidas para las tallas T2, T3 y T4. Comprueba tanto el cuello como el pecho y, una vez regulado, mira si la cinta toca el codo al caminar.'],
            links: [{ label: 'Tallas de Yagu Confort Acolchado Azul', productId: 'dog-yagu-harness-blue' }]
          },
          {
            title: 'Yagu Petral Reflectante Aqua',
            paragraphs: ['Los detalles reflectantes pueden ayudar a ver al perro cuando les incide la luz de un faro o una linterna. La ficha muestra la variante Aqua T1. Comprueba las medidas antes de pedirlo y fíjate en si las cintas se desplazan al girar. Si tu perro ya se ha salido de otro arnés, resuelve primero el ajuste y valora después el color o la visibilidad.'],
            links: [{ label: 'Arnés Yagu Petral Reflectante Aqua T1', productId: 'yagu-1126841-studio' }]
          }
        ]
      }
    ],
    takeaway: {
      title: 'Qué revisar antes de salir',
      items: ['Las medidas encajan con la tabla del modelo', 'El perro anda, gira y agacha la cabeza con soltura', 'Las cintas siguen en su sitio al retroceder y las hebillas y el mosquetón están cerrados']
    }
  }
};

export function dogHarnessPreview(language) {
  const article = copy[language];
  return {
    ...article,
    id: 'choosing-dog-harness',
    cover: { src: media + '/dog-walking-in-harness.webp', alt: article.coverAlt },
    relatedIds: ['flea-tick-valencia', 'travel'],
    sources: sources.map(([ru, es, url]) => ({ url, label: language === 'es' ? es : ru }))
  };
}
