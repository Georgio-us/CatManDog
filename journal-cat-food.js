const firstFeast = { productId: 'acana-first-feast', variantId: 'acana-first-feast-1800g', name: 'ACANA First Feast', grams: 1800 };
const orijenKitten = { productId: 'orijen-kitten', variantId: 'orijen-kitten-1800g', name: 'ORIJEN Kitten', grams: 1800 };
const kittenJelly = { productId: 'rc-kitten-jelly', variantId: 'rc-kitten-jelly-85g', name: 'Royal Canin Kitten', grams: 85 };
const indoor = { productId: 'acana-indoor', variantId: 'acana-indoor-1800g', name: 'ACANA Indoor Entrée', grams: 1800 };
const light = { productId: 'leonardo-light', variantId: 'leonardo-light-1800g', name: 'LEONARDO Adult Light & Sterilised', grams: 1800 };
const wet = { productId: 'leonardo-wet-pure-chicken', variantId: 'leonardo-wet-pure-chicken-85g', name: 'LEONARDO Finest Selection Pure Chicken', grams: 85 };
const sources = [
  ['https://wsava.org/global-guidelines/global-nutrition-guidelines/', 'WSAVA', 'Как оценить корм и этикетку', 'Cómo evaluar un alimento y su etiqueta', 'Як оцінити корм і прочитати етикетку'],
  ['https://europeanpetfood.org/self-regulation/nutritional-guidelines/', 'FEDIAF', 'Нормы для полнорационных и дополнительных кормов', 'Guías para alimentos completos y complementarios', 'Норми для повнораціонних і додаткових кормів'],
  ['https://vcahospitals.com/pediatric/kitten/nutrition/when-to-switch-kitten-to-adult-food', 'VCA', 'Переход с корма для котят на взрослый', 'Paso del alimento de gatito al de adulto', 'Перехід з корму для кошенят на дорослий'],
  ['https://vcahospitals.com/pediatric/kitten/nutrition/how-to-choose-the-right-kitten-food', 'VCA', 'Поэтапная смена корма', 'Cambio gradual de alimento', 'Поступова зміна корму'],
  ['https://www.aaha.org/resources/2021-aaha-nutrition-and-weight-management-guidelines/', 'AAHA', 'Оценка рациона и контроль веса', 'Evaluación de la dieta y control del peso', 'Оцінка раціону й контроль ваги'],
  ['https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/anorexia', 'Cornell Feline Health Center', 'Потеря аппетита', 'Pérdida de apetito', 'Втрата апетиту'],
  ['https://vcahospitals.com/charles-towne/know-your-pet/dental-pain-in-cats', 'VCA', 'Признаки боли во рту', 'Señales de dolor en la boca', 'Ознаки болю в роті'],
  ['https://emea.acana.com/es-ES/para-gatos/eu-aca-first-feast-cat.html', 'ACANA', 'Этикетка First Feast', 'Ficha de First Feast', 'Етикетка First Feast'],
  ['https://emea.orijenpetfoods.com/es-ES/cats/cat-food/eu-ori-ns-ori-kitten.html', 'ORIJEN', 'Этикетка Kitten', 'Ficha de Kitten', 'Етикетка Kitten'],
  ['https://www.royalcanin.com/es/cats/products/retail-products/kitten--chunks-in-jelly-4150', 'Royal Canin', 'Этикетка Kitten в желе', 'Ficha de Kitten en gelatina', 'Етикетка Kitten у желе'],
  ['https://emea.acana.com/es-ES/para-gatos/eu-aca-indoor-entree-cat.html', 'ACANA', 'Этикетка Indoor Entrée', 'Ficha de Indoor Entrée', 'Етикетка Indoor Entrée'],
  ['https://es.leonardo-catfood.com/leonardo-adult-light-sterilised-1-8-kg', 'LEONARDO', 'Этикетка Adult Light & Sterilised', 'Ficha de Adult Light & Sterilised', 'Етикетка Adult Light & Sterilised'],
  ['https://es.leonardo-catfood.com/leonardo-finest-selection-puro-en-pollo-16-x-85-g-es', 'LEONARDO', 'Этикетка Pure Chicken', 'Ficha de Puro en Pollo', 'Етикетка Pure Chicken']
];

const copy = {
  ru: {
    section: 'Питание',
    title: 'Как выбрать корм для кошки и когда его менять',
    summary: 'Как читать испанскую этикетку, выбрать корм по возрасту, сочетать сухой и влажный и спокойно перейти на новый рацион',
    intro: 'Представьте, что привычного корма в магазине нет. На соседних пачках написано Indoor, Sterilised и Sin cereales. Начните с возраста кошки и оборота упаковки. Если там указано, что корм полнорационный и подходит для её возраста, можно сравнивать порцию, текстуру и цену. Дальше разберём, когда у покупки действительно есть смысл.',
    coverAlt: 'Персидская кошка ест сухой корм из неглубокой миски на кухне',
    sections: [
      {
        id: 'start', title: 'Что искать на испанской упаковке',
        paragraphs: [
          'Alimento completo или pienso completo означает, что корм рассчитан на ежедневное питание кошки указанного возраста. Para gatitos ищите для котят, para gatos adultos - для взрослых. Alimento complementario означает дополнительный корм. Даже если внутри красиво выглядит филе тунца в бульоне, такой продукт подходит как часть рациона, а основу нужно набрать из полнорационного корма.',
          'Дальше посмотрите на таблицу кормления и энергетическую ценность. На упаковке её могут указать в ккал на килограмм или на 100 г. Если сравниваете две пачки по цене, полезно прикинуть, на сколько дней хватит каждой при нужной порции. Например, при 50 г в день мешка 1,8 кг хватит на 36 дней. Это пример расчёта. Порцию для вашей кошки берите из таблицы конкретного продукта и корректируйте по её весу и упитанности.',
          'Список ингредиентов пригодится, когда нужно узнать, какие источники белка есть в рецепте. Первая строка сама по себе мало говорит о полноценности корма. Свежие ингредиенты весят больше за счёт воды, а сухой и влажный корм нельзя напрямую сравнивать по проценту белка на пачке. Надпись sin cereales сообщает, что в рецепте нет злаков. О том, подходит ли он конкретной кошке, больше скажут возраст, калорийность и то, как она ест и переносит корм.'
        ]
      },
      {
        id: 'format', title: 'Сухой, влажный или оба',
        paragraphs: [
          'Сухой корм удобно отмерять кухонными весами. Влажный дают порциями, и с ним кошка получает больше воды с едой. У обоих форматов может быть отметка alimento completo. Для открытого пауча смотрите срок на упаковке. У LEONARDO Pure Chicken производитель указывает до 24 часов в холодильнике.',
          'Если даёте оба вида, считайте общую порцию за день. Допустим, в сухом корме 380 ккал на 100 г, а в порции влажного 70 ккал. Прибавив эту порцию, из привычного количества сухого уберите примерно 18 г. Цифры здесь условные. Для своей миски используйте калорийность обоих кормов и учитывайте лакомства.',
          'Форма гранулы имеет значение, когда кошка с трудом подбирает её из миски. Если ей удобно есть привычный корм и вес стабилен, название породы на упаковке само по себе ничего менять не требует.'
        ],
        links: [{ articleId: 'sphynx-food-label', label: 'Как подобрать корм сфинксу' }, { articleId: 'cat-water-intake', label: 'Почему кошка мало пьёт' }]
      },
      {
        id: 'examples', title: 'Какой корм положить в корзину',
        subsections: [
          { title: 'Котёнок ещё растёт', paragraphs: [
            'ACANA First Feast и ORIJEN Kitten рассчитаны на рост. Если котёнка уже стерилизовали, на пачке всё равно ищите пометку для котят. Для привычного рациона у обеих марок есть 1,8 кг. На пробу берите один рецепт по 340 г. First Feast обойдётся дешевле и доступен под заказ, а для маленького ORIJEN можно проверить самовывоз в карточке.'
          ], products: [firstFeast, orijenKitten], links: [
            { productId: firstFeast.productId, variantId: 'acana-first-feast-340g', label: 'First Feast 340 г на пробу' },
            { productId: orijenKitten.productId, variantId: 'orijen-kitten-340g', label: 'ORIJEN Kitten 340 г на пробу' }
          ] },
          { title: 'Котёнку нужен влажный корм', paragraphs: [
            'Royal Canin Kitten в желе - полнорационный влажный корм для котят от 4 до 12 месяцев. У нас можно взять один пауч 85 г и попробовать текстуру. Если сочетаете его с сухим кормом для котят, учтите калории пауча в общей порции.'
          ], products: [{ ...kittenJelly, name: 'Royal Canin Kitten в желе' }] },
          { title: 'Взрослая кошка живёт дома', paragraphs: [
            'Если ищете повседневный сухой рацион для взрослой домашней кошки, начните с ACANA Indoor Entrée 1,8 кг. Если взрослый кот после стерилизации прибавляет в весе, сначала взвесьте его обычную дневную порцию вместе с лакомствами. Когда нужен менее калорийный рецепт, можно рассмотреть LEONARDO Adult Light & Sterilised 1,8 кг и сверить норму на пачке.',
            'В таблице LEONARDO для взрослой стерилизованной или домашней кошки с идеальным весом 4 кг указано 50 г в день. Это отправная точка для этой рецептуры. Взвесьте порцию, которая реально попадает в миску за сутки. Если кормят двое, отмерьте её в один контейнер на семью, чтобы каждый брал из него.'
          ], products: [indoor, light] },
          { title: 'Добавляете влажный корм взрослой кошке', paragraphs: [
            'LEONARDO Finest Selection Pure Chicken продаётся у нас по одному паучу 85 г. Это полнорационный влажный корм для взрослых кошек. Один пауч удобен, чтобы проверить, нравится ли кошке текстура. Если вводите его в привычный рацион, замените им часть сухого по калориям.'
          ], products: [wet] }
        ]
      },
      {
        id: 'when-to-change', title: 'Когда пора менять корм',
        paragraphs: [
          'Обычные поводы - котёнок закончил расти, изменилась потребность в калориях или привычный корм больше не достать. Если переезжаете в Испанию, оставьте старого корма на время перехода и сфотографируйте этикетку. С новым сравните возраст, калорийность, текстуру и знакомые ингредиенты. Если кошка держит вес и хорошо ест привычный рацион, менять его по календарю не нужно.',
          'Если кошка внезапно роняет гранулы, жуёт одной стороной или пускает слюни, запишитесь на осмотр. Если перестала есть и привычную еду, свяжитесь с клиникой сразу. При назначенной лечебной диете смену корма, добавки и лакомства согласуйте с ветеринаром.'
        ],
        links: [{ articleId: 'cat-neutering', label: 'Что важно в первые часы после стерилизации' }]
      },
      {
        id: 'transition', title: 'Как провести переход за неделю',
        paragraphs: [
          'Начните, пока осталось немного прежнего корма. Пример для здоровой кошки. В первые два дня дайте примерно три четверти привычной суточной порции и четверть новой. На третий и четвёртый день - половину каждой. На пятый и шестой - четверть привычной и три четверти новой. С седьмого дня можно полностью перейти на новый корм, если кошка ест и чувствует себя как обычно.',
          'Доли берите от суточной порции каждого корма. Например, половина от 50 г старого и половина от 60 г нового дадут 25 и 30 г в миске. Вводите один продукт за раз. Если новый вкус не пошёл, предложите привычную еду. Если появились повторная рвота, диарея или отказ от привычной еды, позвоните в клинику.'
        ]
      }
    ],
    takeaway: { title: 'Что проверить перед заказом', items: ['Корм полнорационный и подходит по возрасту', 'Я сверил суточную порцию с учётом паучей и лакомств', 'Выбрал фасовку по порции и знакомству с рецептом', 'Прежнего корма хватит на постепенный переход'] }
  },
  es: {
    section: 'Alimentación',
    title: 'Cómo elegir la comida de tu gato y cuándo cambiarla',
    summary: 'Qué mirar en la etiqueta, cómo elegir según la edad, combinar pienso y comida húmeda y hacer el cambio con calma',
    intro: 'Vas a reponer el pienso de siempre y no lo tienen. En las bolsas de al lado lees Indoor, Sterilised y Sin cereales. Dale la vuelta al envase y busca para qué edad está pensado y si es un alimento completo. A partir de ahí, comparar la ración, la textura y el precio resulta mucho más fácil.',
    coverAlt: 'Gato persa comiendo pienso en un cuenco poco profundo en la cocina',
    sections: [
      {
        id: 'start', title: 'Qué mirar en la etiqueta',
        paragraphs: [
          'Un alimento completo está formulado para cubrir las necesidades diarias del gato en la etapa indicada. Busca para gatitos si todavía está creciendo y para gatos adultos si ya ha completado el crecimiento. Un alimento complementario forma parte de la dieta. Una lata de atún en caldo puede tener muy buena pinta y llevar esa indicación. Reserva ese producto para acompañar una base completa.',
          'Mira la tabla de raciones y el aporte energético, que puede venir en kcal por kilo o por 100 g. Para comparar precios, calcula cuántos días dura cada bolsa con la ración que necesita tu gato. Por ejemplo, a 50 g diarios, una bolsa de 1,8 kg dura 36 días. Usa la tabla del alimento como punto de partida y ajusta la cantidad según el peso y la condición corporal.',
          'La lista de ingredientes sirve para identificar las fuentes de proteína de una receta. El primer ingrediente cuenta poco por sí solo. Los ingredientes frescos pesan más por el agua que contienen y el porcentaje de proteína de un paté no se compara directamente con el de un pienso. Sin cereales describe la receta. Para saber si encaja en el día a día de tu gato, fíjate en la etapa, las calorías y cómo come y tolera el alimento.'
        ]
      },
      {
        id: 'format', title: 'Pienso, comida húmeda o los dos',
        paragraphs: [
          'Es fácil pesar el pienso. La comida húmeda aporta más agua en la propia ración. Los dos formatos pueden ser completos. Para guardar un sobre abierto, sigue el plazo del fabricante. LEONARDO indica un máximo de 24 horas en la nevera para Puro en Pollo.',
          'Si combinas los dos, cuenta la ración del día entero. Supón que tu pienso aporta 380 kcal por 100 g y la porción húmeda aporta 70 kcal. Para añadirla, quitarías unos 18 g del pienso habitual. Son cifras de ejemplo. Haz la cuenta con los valores de tus envases e incluye también los premios.',
          'La forma de la croqueta importa si a tu gato le cuesta recogerla del cuenco. Si come su pienso con facilidad y mantiene el peso, el nombre de una raza en el envase no te obliga a cambiar de receta.'
        ],
        links: [{ articleId: 'sphynx-food-label', label: 'Cómo elegir comida para un gato esfinge' }, { articleId: 'cat-water-intake', label: 'Por qué mi gato bebe poca agua' }]
      },
      {
        id: 'examples', title: 'Qué puedes elegir en CatManDog',
        subsections: [
          { title: 'Un gatito que sigue creciendo', paragraphs: [
            'ACANA First Feast y ORIJEN Kitten son piensos para el crecimiento. Si tu gatito ya está esterilizado, sigue buscando la indicación para gatitos. Las dos recetas tienen bolsa de 1,8 kg para el día a día. Para probar, elige una sola de 340 g. First Feast cuesta menos y está disponible bajo pedido. Si prefieres recogerla, consulta la disponibilidad de la bolsa pequeña de ORIJEN.'
          ], products: [firstFeast, orijenKitten], links: [
            { productId: firstFeast.productId, variantId: 'acana-first-feast-340g', label: 'Probar First Feast en 340 g' },
            { productId: orijenKitten.productId, variantId: 'orijen-kitten-340g', label: 'Probar ORIJEN Kitten en 340 g' }
          ] },
          { title: 'Comida húmeda para un gatito', paragraphs: [
            'Royal Canin Kitten en gelatina es un alimento húmedo completo para gatitos de 4 a 12 meses. Puedes llevarte un solo sobre de 85 g y probar la textura. Si lo combinas con pienso para gatitos, cuenta las calorías del sobre dentro de su ración.'
          ], products: [{ ...kittenJelly, name: 'Royal Canin Kitten en gelatina' }] },
          { title: 'Un gato adulto que vive en casa', paragraphs: [
            'Si buscas un pienso diario para un adulto de interior, puedes empezar por ACANA Indoor Entrée de 1,8 kg. Si tu gato adulto ha ganado peso tras la esterilización, pesa primero todo lo que toma en un día, incluidos los premios. Si necesita una receta menos energética, compara la ración de LEONARDO Adult Light & Sterilised de 1,8 kg.',
            'La tabla de LEONARDO indica 50 g diarios para un gato adulto castrado o de interior cuyo peso ideal es de 4 kg. Tómalo como referencia para esa receta. Si dos personas le dan de comer, podéis pesar la ración del día y dejarla en un solo recipiente para que nadie sirva dos veces sin saberlo.'
          ], products: [indoor, light] },
          { title: 'Una porción húmeda para un adulto', paragraphs: [
            'En CatManDog, LEONARDO Finest Selection Puro en Pollo se vende por sobre de 85 g. Es un alimento húmedo completo para adultos. Con un sobre puedes ver si le gusta la textura. Si lo incorporas a su dieta, sustituye parte del pienso contando las calorías.'
          ], products: [{ ...wet, name: 'LEONARDO Finest Selection Puro en Pollo' }] }
        ]
      },
      {
        id: 'when-to-change', title: 'Cuándo tiene sentido cambiar',
        paragraphs: [
          'Un gatito que ya ha terminado de crecer, un adulto cuyas necesidades de energía han cambiado o una marca que ya no encuentras son motivos para buscar otro alimento. Si te mudas a España, guarda suficiente comida para el cambio y haz una foto de la etiqueta. Cuando busques una alternativa, compara la etapa, las calorías, la textura y los ingredientes conocidos. Si come bien y mantiene su peso, puede seguir con el mismo alimento.',
          'Si empieza a dejar caer las croquetas, mastica de un lado o babea, pide una revisión. Si también deja de comer su alimento habitual, llama a la clínica de inmediato. Si tiene una dieta veterinaria, consulta cualquier cambio de alimento, suplemento o premio con quien se la indicó.'
        ],
        links: [{ articleId: 'cat-neutering', label: 'Qué tener en cuenta al volver a casa tras la esterilización' }]
      },
      {
        id: 'transition', title: 'Cómo hacer el cambio en una semana',
        paragraphs: [
          'Empieza cuando aún quede alimento del anterior. Para un gato sano, puedes servir tres cuartos de la ración habitual y un cuarto de la nueva los dos primeros días. El tercero y el cuarto, mitad de cada una. El quinto y el sexto, un cuarto de la habitual y tres cuartos de la nueva. A partir del séptimo día, puedes dar solo la nueva si sigue comiendo y se encuentra como siempre.',
          'Calcula la fracción sobre la ración diaria de cada alimento. Si una es de 50 g y la otra de 60 g, la mitad de cada una son 25 y 30 g. Introduce un solo producto cada vez. Si rechaza el sabor nuevo, ofrécele su comida habitual. Si vomita repetidamente, tiene diarrea o deja de comer también la de siempre, llama a la clínica.'
        ]
      }
    ],
    takeaway: { title: 'Qué comprobar antes del pedido', items: ['Es un alimento completo y adecuado para su edad', 'He contado la comida húmeda y los premios en la ración diaria', 'El formato encaja con la ración y con lo que ya ha probado', 'Me queda suficiente comida habitual para el cambio'] }
  },
  uk: {
    section: 'Харчування',
    title: 'Як обрати корм для кішки й коли його змінювати',
    summary: 'Як прочитати іспанську етикетку, обрати корм за віком, поєднати сухий і вологий та поступово змінити раціон',
    intro: 'Звичного корму в магазині немає, а на сусідніх пачках написано Indoor, Sterilised і Sin cereales. Переверніть пачку й перевірте, чи корм повнораціонний та для якого віку. Далі вже можна порівняти порцію, текстуру й ціну та вирішити, чи взагалі щось змінювати.',
    coverAlt: 'Перська кішка їсть сухий корм із неглибокої миски на кухні',
    sections: [
      {
        id: 'start', title: 'Що шукати на іспанській упаковці',
        paragraphs: [
          'Alimento completo або pienso completo означає, що корм покриває щоденні потреби кішки на вказаному етапі життя. Для кошенят шукайте para gatitos, для дорослих - para gatos adultos. Alimento complementario означає додатковий корм. Навіть якщо в банці апетитне філе тунця в бульйоні, воно може бути доповненням до повнораціонної основи.',
          'Далі подивіться на таблицю годування й калорійність. Енергію вказують у ккал на кілограм або на 100 г. Коли порівнюєте ціну, порахуйте, на скільки днів вистачить пачки за потрібної порції. Наприклад, за 50 г на день 1,8 кг вистачить на 36 днів. Це приклад, а добову порцію визначайте за таблицею корму з урахуванням ваги й вгодованості.',
          'Список інгредієнтів підкаже, які джерела білка є в рецептурі. Першого рядка замало для оцінки корму. Свіжі інгредієнти важать більше через воду, а відсоток білка у вологому кормі не варто прямо порівнювати з відсотком у сухому. Позначка sin cereales описує рецептуру без зернових. Для щоденного годування спочатку звірте вік, калорійність і те, як кішка їсть та переносить корм.'
        ]
      },
      {
        id: 'format', title: 'Сухий, вологий чи обидва',
        paragraphs: [
          'Сухий корм зручно зважувати. З вологим кішка отримує більше води разом із їжею. Обидва формати можуть бути повнораціонними. Для відкритого пауча звірте строк на упаковці. Для LEONARDO Pure Chicken виробник вказує до 24 годин у холодильнику.',
          'Якщо поєднуєте два формати, рахуйте всю добову порцію. Припустімо, сухий корм дає 380 ккал на 100 г, а порція вологого - 70 ккал. Тоді з добової порції сухого потрібно прибрати приблизно 18 г. Це умовні цифри. Для своєї кішки порахуйте за калорійністю з упаковок і врахуйте ласощі.',
          'Форма гранули має значення, якщо кішці складно підбирати її з миски. Якщо вона легко їсть звичний корм і тримає вагу, сама назва породи на пачці нічого змінювати не вимагає.'
        ],
        links: [{ articleId: 'sphynx-food-label', label: 'Як обрати корм для сфінкса' }, { articleId: 'cat-water-intake', label: 'Чому кішка мало п’є' }]
      },
      {
        id: 'examples', title: 'Що можна обрати в CatManDog',
        subsections: [
          { title: 'Кошеня ще росте', paragraphs: [
            'ACANA First Feast та ORIJEN Kitten призначені для росту. Якщо кошеня вже стерилізували, усе одно шукайте позначку для кошенят. Для звичного раціону в обох є пачки 1,8 кг. Для проби оберіть одну рецептуру по 340 г. First Feast коштує дешевше й доступний під замовлення. Для самовивозу перевірте наявність маленької пачки ORIJEN.'
          ], products: [firstFeast, orijenKitten], links: [
            { productId: firstFeast.productId, variantId: 'acana-first-feast-340g', label: 'Спробувати First Feast у пачці 340 г' },
            { productId: orijenKitten.productId, variantId: 'orijen-kitten-340g', label: 'Спробувати ORIJEN Kitten у пачці 340 г' }
          ] },
          { title: 'Кошеняті потрібен вологий корм', paragraphs: [
            'Royal Canin Kitten у желе - повнораціонний вологий корм для кошенят від 4 до 12 місяців. Можна взяти один пауч 85 г і перевірити, чи подобається текстура. Якщо поєднуєте його із сухим кормом для кошенят, врахуйте калорії пауча в добовій порції.'
          ], products: [{ ...kittenJelly, name: 'Royal Canin Kitten у желе' }] },
          { title: 'Доросла кішка живе вдома', paragraphs: [
            'Для щоденного годування дорослої домашньої кішки можна розглянути ACANA Indoor Entrée 1,8 кг. Якщо після стерилізації дорослий кіт набирає вагу, спочатку зважте все, що він отримує за день, разом із ласощами. Якщо потрібна менш калорійна рецептура, порівняйте порцію LEONARDO Adult Light & Sterilised 1,8 кг.',
            'У таблиці LEONARDO для дорослої стерилізованої або домашньої кішки з ідеальною вагою 4 кг вказано 50 г на день. Це орієнтир саме для цієї рецептури. Якщо кішку годують двоє, зважте добову порцію в одну ємність і беріть звідти, щоб уникнути подвійної вечері.'
          ], products: [indoor, light] },
          { title: 'Додаєте вологий корм дорослій кішці', paragraphs: [
            'LEONARDO Finest Selection Pure Chicken у нас продається по одному паучу 85 г. Це повнораціонний вологий корм для дорослих кішок. Один пауч зручно взяти, щоб перевірити, чи кішці подобається текстура. Якщо додаєте його на щодень, замініть частину сухого корму за калорійністю.'
          ], products: [wet] }
        ]
      },
      {
        id: 'when-to-change', title: 'Коли варто змінити корм',
        paragraphs: [
          'Кошеня закінчило рости, доросла кішка потребує іншої кількості калорій або звичний корм більше не знайти. У цих ситуаціях є сенс переглянути раціон. Якщо переїжджаєте в Іспанію, залиште звичного корму на час переходу й сфотографуйте етикетку. Коли шукатимете заміну, порівняйте вік, калорійність, текстуру та знайомі інгредієнти. Якщо кішка добре їсть і тримає вагу, вона може залишатися на звичному кормі.',
          'Якщо кішка раптом випускає гранули з рота, жує одним боком або пускає слину, запишіться на огляд. Якщо перестала їсти і звичний корм, одразу зателефонуйте в клініку. Якщо призначено лікувальний раціон, погодьте зміни, добавки й ласощі з ветеринаром.'
        ],
        links: [{ articleId: 'cat-neutering', label: 'Що важливо в перші години після стерилізації' }]
      },
      {
        id: 'transition', title: 'Як провести перехід за тиждень',
        paragraphs: [
          'Почніть, поки ще є звичний корм. Для здорової кішки перші два дні можна дати три чверті звичної порції й чверть нової. На третій і четвертий день - половину кожної. На п’ятий і шостий - чверть звичної й три чверті нової. Із сьомого дня можна залишити новий корм, якщо кішка їсть та почувається як завжди.',
          'Частки беріть від добової порції кожного корму. Якщо одна становить 50 г, а друга 60 г, половини дадуть 25 та 30 г у мисці. Вводьте один продукт за раз. Якщо новий смак не сподобався, запропонуйте звичну їжу. За повторного блювання, діареї чи відмови від звичної їжі зателефонуйте в клініку.'
        ]
      }
    ],
    takeaway: { title: 'Що перевірити перед замовленням', items: ['Корм повнораціонний і підходить за віком', 'Я врахував вологий корм і ласощі в добовій порції', 'Фасовка відповідає порції та знайомству зі смаком', 'Звичного корму вистачить на поступовий перехід'] }
  }
};

export function catFoodPreview(language) {
  const article = copy[language];
  const unit = language === 'es' ? ['kg', 'g'] : ['кг', 'г'];
  return {
    ...article,
    id: 'choosing-cat-food',
    dateModified: '2026-12-06',
    cover: { src: '/media/journal/persian-at-bowl.webp', alt: article.coverAlt },
    relatedIds: ['cat-water-intake', 'sphynx-food-label'],
    sections: article.sections.map(section => !section.subsections ? section : {
      ...section,
      subsections: section.subsections.map(item => ({
        ...item,
        products: item.products.map(({ grams, ...product }) => ({
          ...product,
          size: grams >= 1000 ? new Intl.NumberFormat(language).format(grams / 1000) + ' ' + unit[0] : grams + ' ' + unit[1]
        }))
      }))
    }),
    sources: sources.map(([url, name, ...titles]) => ({
      url, label: name + ' - ' + titles[['ru', 'es', 'uk'].indexOf(language)]
    }))
  };
}
