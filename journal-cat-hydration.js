const media = '/media/journal';
const whiteFountain = { productId: 'heybopet-hb-pwfs-s30s', variantId: 'heybopet-hb-pwfs-s30s-white' };
const sources = [
  ['Cornell - вода из еды и признаки обезвоживания', 'Cornell - agua procedente de la comida y signos de deshidratación', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/hydration'],
  ['International Cat Care - как организовать питьевые места', 'International Cat Care - cómo preparar los puntos de agua', 'https://icatcare.org/resources/cat-carer-guide-encouraging-your-cat-to-drink.pdf'],
  ['Robbins и соавторы - сравнение миски и двух типов фонтанчиков', 'Robbins y colaboradores - comparación de un cuenco y dos tipos de fuente', 'https://journals.sagepub.com/doi/abs/10.1177/1098612X18803753'],
  ['Cornell - болезни нижних мочевыводящих путей', 'Cornell - enfermedades de las vías urinarias bajas', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-lower-urinary-tract-disease'],
  ['Cornell - диабет и изменения жажды', 'Cornell - diabetes y cambios en la sed', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-diabetes'],
  ['Cornell - хроническая болезнь почек', 'Cornell - enfermedad renal crónica', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/chronic-kidney-disease'],
  ['LEONARDO - влажность Finest Selection Pure Chicken', 'LEONARDO - humedad de Finest Selection Pure Chicken', 'https://es.leonardo-catfood.com/leonardo-finest-selection-puro-en-pollo-16-x-85-g-es']
];

const copy = {
  ru: {
    section: 'Здоровье',
    title: 'Почему кошка мало пьёт и как понять, хватает ли ей воды',
    summary: 'Как посчитать воду в корме, подобрать место для миски и распознать изменения, с которыми лучше обратиться к ветеринару',
    intro: 'Вечером вы поднимаете миску, а она почти такая же полная, как утром. Кошка могла попить, пока вас не было рядом, или получить заметную часть воды с влажным кормом. Посмотрите, что она ест, где ещё может пить и как ведёт себя в лотке. Эти наблюдения помогут понять, можно ли спокойно поэкспериментировать с поилкой или пора звонить в клинику.',
    coverAlt: 'Полосатая кошка пьёт воду из неглубокой миски на кухонном полу',
    sections: [
      {
        id: 'food-water',
        title: 'Сколько воды приходит с едой',
        paragraphs: [
          'Вода поступает и с питьём, и с пищей. Кошка, которая ест влажный корм, может реже подходить к миске, чем кошка на сухом. Для приблизительного расчёта найдите на пачке «влажность» или humedad и умножьте съеденный вес на эту долю. В пауче LEONARDO Pure Chicken весом 85 г с влажностью 80% содержится около 68 мл воды, если кошка съела его целиком. В 50 г гранул при условной влажности 10% будет около 5 мл. Это пример расчёта, а не две равнозначные порции.',
          'Когда добавляете влажный корм к сухому, проверьте, что он полнорационный, и пересчитайте калории обеих частей. Можно предложить небольшую порцию нового корма отдельно и посмотреть, понравится ли текстура. Свежая питьевая вода должна оставаться доступной постоянно. Если питомец на назначенной диете, обсудите смену формата с врачом.'
        ],
        links: [{ label: 'Влажный корм LEONARDO Pure Chicken', productId: 'leonardo-wet-pure-chicken' }]
      },
      {
        id: 'daily-water',
        title: 'Есть ли суточная норма',
        paragraphs: [
          'Ветеринарный центр Корнеллского университета приводит ориентир примерно 50 мл воды на килограмм здорового веса в сутки. Для кошки весом 4 кг это около 200 мл из всех источников, включая корм. Эту цифру удобно использовать, чтобы понять порядок величины. Она не показывает, сколько должно исчезнуть именно из миски. Потребность отдельной кошки зависит от рациона, условий и состояния здоровья.',
          'Представьте два обычных дня. В первый кошка ест влажный корм и почти не подходит к воде при вас. Во второй получает больше гранул и чаще пьёт из миски. Такое различие может быть связано с едой. Если рацион и условия те же, а миска внезапно опустошается быстрее и комки в лотке стали крупнее, это уже повод связаться с ветеринаром.'
        ]
      },
      {
        id: 'bowls',
        title: 'Куда поставить миски',
        paragraphs: [
          'Начните с привычных маршрутов кошки. Поставьте дополнительную миску там, где она уже спокойно проводит время. Подойдёт тихое место подальше от лотка, стиральной машины и двери, которой постоянно пользуются. Миску с водой можно поставить в одной комнате с кормом, оставив между ними расстояние. Пожилой кошке удобнее поилка на уровне пола, если ей трудно прыгать.',
          'Если дома несколько кошек, разведите миски по разным комнатам. Ориентир International Cat Care - по одной на кошку и ещё одна запасная. Три миски в одном коридоре мало помогают, если его перекрывает другой питомец. Предложите широкую устойчивую миску и посмотрите, пользуется ли ею кошка. Ежедневно обновляйте воду и мойте миску, а при попадании корма или мусора сделайте это раньше.'
        ]
      },
      {
        id: 'fountain',
        title: 'Обычная миска и беспроводной фонтанчик',
        paragraphs: [
          'Кошка может обходить свою миску и при этом пить из вашего стакана, ловить струю в раковине или слизывать капли в ванне. Некоторые добираются и до унитаза. Держите крышку закрытой и предложите чистую питьевую воду там, где кошка охотно останавливается. Интерес к раковине может подсказать, что стоит попробовать движущуюся воду, а интерес к стакану - что кошке удобнее другое место или другая ёмкость. Если кошка ест влажный корм, она может получать заметную часть воды с едой и редко подходить к миске.',
          'Белый беспроводной Heybo Pet HB-PWFS-S30S в нашем каталоге вмещает 3 л и работает от аккумулятора. В режиме с датчиком движения струя включается, когда кошка подходит. Поилку можно поставить в тихом месте без розетки поблизости. Если кошка охотно пользуется фонтанчиком или дома несколько питомцев, можно поставить второй в другой комнате. Обычную миску оставьте доступной: у кошки будет выбор, а у вас - запасной источник воды на время зарядки или мойки.',
          'В небольшом исследовании Robbins и коллег среднее потребление воды у здоровых кошек было сопоставимым при обычной миске, циркулирующей воде и падающей струе. У отдельных кошек были свои предпочтения. Дайте своей кошке время освоиться, посмотрите, из чего она пьёт, и подберите места с учётом её привычек. Меняйте воду, мойте детали и заменяйте фильтр по инструкции производителя.'
        ],
        photo: {
          src: media + '/water-bowl-and-heybo-fountain.webp',
          alt: 'Обычная керамическая миска и белый беспроводной фонтанчик Heybo Pet с металлическим резервуаром',
          caption: 'Обычная миска и белый беспроводной Heybo Pet HB-PWFS-S30S'
        },
        links: [
          { label: 'Белый беспроводной фонтанчик Heybo Pet 3 л с датчиком движения', ...whiteFountain }
        ]
      },
      {
        id: 'observe',
        title: 'Что можно проверить дома',
        paragraphs: [
          'Если кошка ведёт себя как обычно, сравните несколько типичных дней. При одной кошке и известном числе мисок можно утром наливать отмеренную воду и через сутки измерять остаток. Записывайте, сколько долили, и отмечайте пролитое. Испарение, общая миска с собакой и вода из крана ограничивают точность. Такой дневник поможет объяснить ветеринару, что изменилось.',
          'Параллельно отмечайте, сколько влажного корма съедено, как часто кошка ходит в лоток и изменился ли привычный размер комков наполнителя. Это наблюдения за её обычным режимом. По одному дню или одной миске нельзя определить, обезвожена ли кошка. Если пробуете улучшить питьевые места, меняйте за раз что-то одно: расположение, миску или тип поилки.'
        ]
      },
      {
        id: 'vet',
        title: 'Когда позвонить ветеринару',
        subsections: [
          {
            title: 'Питьё или мочеиспускание заметно изменились',
            paragraphs: ['Запишитесь на осмотр, если кошка стала пить заметно больше обычного, чаще мочится или оставляет более крупные комки, особенно если одновременно худеет. Воду при этом не ограничивайте. Если она меньше ест и пьёт, стала вялой либо у неё повторяются рвота или диарея, свяжитесь с ветеринаром в тот же день. Сухие дёсны и выраженная слабость могут сопровождать обезвоживание.']
          },
          {
            title: 'Кошка тужится, а мочи почти нет',
            paragraphs: ['Частые попытки в лотке с каплями мочи или совсем без неё требуют срочной ветеринарной помощи, особенно у котов. Это может быть закупорка мочеиспускательного канала. Если кажется, что питомец просто не может сходить по-большому, но вы не уверены, выходит ли моча, всё равно сразу звоните в клинику. В такой ситуации домашние наблюдения и новый фонтанчик подождут.']
          }
        ],
        links: [{ label: 'Ветеринарные клиники Валенсии', href: '/#/useful/clinics' }]
      }
    ],
    takeaway: {
      title: 'Что проверить сегодня',
      items: ['Есть ли свежая вода там, где кошке удобно пить?', 'Сколько воды она получает с влажным кормом?', 'Изменились ли питьё, аппетит или посещения лотка?']
    }
  },
  es: {
    section: 'Salud',
    title: 'Por qué mi gato bebe poco y cómo saber si toma suficiente agua',
    summary: 'Cómo contar el agua de la comida, elegir dónde poner el cuenco y reconocer cambios que merecen una consulta veterinaria',
    intro: 'Al recoger el cuenco por la noche, lo encuentras casi tan lleno como por la mañana. Puede que tu gato haya bebido cuando no lo veías o que reciba parte del agua con su comida húmeda. Mira qué come, a qué otros puntos de agua tiene acceso y cómo usa el arenero. Esas pistas ayudan a decidir si puedes probar otra forma de ofrecerle agua o si conviene llamar a la clínica.',
    coverAlt: 'Gato atigrado bebiendo agua de un cuenco bajo en el suelo de la cocina',
    sections: [
      {
        id: 'food-water',
        title: 'Cuánta agua aporta la comida',
        paragraphs: [
          'El gato recibe agua tanto de lo que bebe como de lo que come. Si toma alimento húmedo, puede acercarse menos al cuenco que si come pienso seco. Para hacerte una idea, busca «humedad» en el envase y multiplica el peso que ha comido por ese porcentaje. Un sobre de LEONARDO Pure Chicken de 85 g, con un 80% de humedad, aporta unos 68 ml de agua si lo come entero. En 50 g de croquetas con un 10% hipotético de humedad hay unos 5 ml. El ejemplo sirve para calcular el agua: las dos porciones no son equivalentes.',
          'Si añades húmedo al pienso, comprueba que sea un alimento completo y cuenta las calorías de las dos partes. Puedes ofrecer una pequeña porción aparte para ver si le gusta la textura. Déjale siempre agua fresca disponible. Si sigue una dieta prescrita, consulta con su veterinario antes de cambiar de formato.'
        ],
        links: [{ label: 'Alimento húmedo LEONARDO Pure Chicken', productId: 'leonardo-wet-pure-chicken' }]
      },
      {
        id: 'daily-water',
        title: '¿Hay una cantidad diaria orientativa?',
        paragraphs: [
          'El centro de salud felina de la Universidad de Cornell da como referencia unos 50 ml de agua por kilo de peso saludable al día. Para un gato de 4 kg son unos 200 ml de todas las fuentes, incluida la comida. La cifra sirve para hacerse una idea de la cantidad total. Lo que desaparece del cuenco depende de la comida, el ambiente y el estado de salud del gato.',
          'Imagina dos días normales. El primero come húmedo y casi no lo ves acercarse al agua. El segundo come más pienso y bebe más veces del cuenco. La diferencia puede deberse al formato. Si la dieta y el ambiente siguen igual, pero el cuenco se vacía de repente mucho antes y los grumos son más grandes, consulta con el veterinario.'
        ]
      },
      {
        id: 'bowls',
        title: 'Dónde colocar los cuencos',
        paragraphs: [
          'Fíjate en los recorridos habituales de tu gato. Coloca un cuenco adicional en un sitio donde ya pase tiempo tranquilo, lejos del arenero, la lavadora y las puertas de paso. El agua puede estar en la misma habitación que la comida, dejando espacio entre ambos cuencos. Si le cuesta saltar, resulta más accesible un bebedero a nivel del suelo.',
          'Cuando conviven varios gatos, reparte los cuencos por distintas habitaciones. International Cat Care propone uno por gato y otro adicional como punto de partida. Tres cuencos en el mismo pasillo sirven de poco si otro animal bloquea el paso. Prueba un cuenco ancho que no se mueva y observa si lo usa. Renueva el agua y lava el cuenco a diario, o antes si han caído restos de comida o suciedad.'
        ]
      },
      {
        id: 'fountain',
        title: 'Un cuenco normal y una fuente inalámbrica',
        paragraphs: [
          'Tu gato puede pasar de largo ante su cuenco y aun así beber de tu vaso, acercarse al chorro del lavabo o lamer gotas de la bañera. Algunos incluso intentan beber del inodoro. Mantén la tapa cerrada y ofrécele agua potable limpia en un sitio donde le guste estar. Si busca el grifo, quizá merezca la pena probar agua en movimiento. Si prefiere tu vaso, prueba otro recipiente o ubicación. Si come húmedo, puede recibir una parte importante del agua con la comida y acercarse menos al cuenco.',
          'La fuente inalámbrica blanca Heybo Pet HB-PWFS-S30S de nuestro catálogo tiene un depósito de 3 litros y una batería recargable. En el modo con sensor de movimiento, el chorro se activa al acercarse el gato. Puedes ponerla en una zona tranquila sin un enchufe cerca. Si tu gato la usa a gusto o convives con varios animales, puedes colocar una segunda en otra habitación. Deja también el cuenco habitual para que pueda elegir y tenga agua mientras cargas o limpias la fuente.',
          'En un estudio pequeño de Robbins y colaboradores, el consumo medio fue similar con un cuenco de agua quieta, agua en circulación y un chorro que caía. Algunos gatos mostraron preferencias individuales. Dale tiempo para explorar y observa qué opción usa. Renueva el agua, limpia las piezas y cambia el filtro según las instrucciones del fabricante.'
        ],
        photo: {
          src: media + '/water-bowl-and-heybo-fountain.webp',
          alt: 'Un cuenco de cerámica y una fuente inalámbrica blanca Heybo Pet con depósito metálico',
          caption: 'Cuenco de agua y fuente inalámbrica blanca Heybo Pet HB-PWFS-S30S'
        },
        links: [
          { label: 'Fuente inalámbrica blanca Heybo Pet de 3 l con sensor de movimiento', ...whiteFountain }
        ]
      },
      {
        id: 'observe',
        title: 'Qué puedes observar en casa',
        paragraphs: [
          'Si tu gato se comporta como siempre, compara varios días normales. Con un solo gato y un número conocido de cuencos, puedes servir una cantidad medida por la mañana y medir cuánto queda al día siguiente. Anota cuánto has añadido y si se ha derramado agua. La evaporación, compartir el cuenco con un perro o beber del grifo limitan la precisión. Un registro así puede ayudar a explicar al veterinario qué ha cambiado.',
          'Anota también cuánto húmedo ha comido, con qué frecuencia usa el arenero y si los grumos de arena han cambiado de tamaño. Estas pistas describen su rutina habitual. Un solo día o un solo cuenco no bastan para saber si está deshidratado. Si quieres mejorar sus puntos de agua, prueba un cambio cada vez: el lugar, el cuenco o el tipo de bebedero.'
        ]
      },
      {
        id: 'vet',
        title: 'Cuándo llamar al veterinario',
        subsections: [
          {
            title: 'Ha cambiado cuánto bebe o cuánto orina',
            paragraphs: ['Pide cita si bebe claramente más que antes, orina con más frecuencia o deja grumos más grandes, sobre todo si también pierde peso. No le restrinjas el agua. Si come y bebe menos, está decaído o tiene vómitos o diarrea repetidos, contacta con el veterinario ese mismo día. Las encías secas y una debilidad marcada pueden acompañar a la deshidratación.']
          },
          {
            title: 'Hace fuerza y apenas sale orina',
            paragraphs: ['Si va al arenero repetidamente y solo salen unas gotas o nada, necesita atención veterinaria urgente, especialmente si es macho. Puede tener una obstrucción urinaria. Si parece estreñido y no tienes claro si está orinando, llama de inmediato a la clínica. Las observaciones en casa y la prueba de una fuente pueden esperar.']
          }
        ],
        links: [{ label: 'Clínicas veterinarias en Valencia', href: '/#/useful/clinics' }]
      }
    ],
    takeaway: {
      title: 'Qué revisar hoy',
      items: ['¿Tiene agua fresca en un sitio cómodo y tranquilo?', '¿Cuánta agua recibe con la comida húmeda?', '¿Ha cambiado cuánto bebe, cuánto come o cómo usa el arenero?']
    }
  }
};

export function catHydrationPreview(language) {
  const article = copy[language];
  return {
    ...article,
    id: 'cat-water-intake',
    cover: { src: media + '/cat-drinking-water.webp', alt: article.coverAlt },
    relatedIds: ['choosing-cat-food', 'home'],
    sources: sources.map(([ru, es, url]) => ({ url, label: language === 'es' ? es : ru }))
  };
}
