const firstFeast = { productId: 'acana-first-feast', variantId: 'acana-first-feast-1800g', name: 'ACANA First Feast', grams: 1800 };
const orijenKitten = { productId: 'orijen-kitten', variantId: 'orijen-kitten-1800g', name: 'ORIJEN Kitten', grams: 1800 };
const kittenJelly = { productId: 'rc-kitten-jelly', variantId: 'rc-kitten-jelly-85g', name: 'Royal Canin Kitten', grams: 85 };
const indoor = { productId: 'acana-indoor', variantId: 'acana-indoor-1800g', name: 'ACANA Indoor Entrée', grams: 1800 };
const light = { productId: 'leonardo-light', variantId: 'leonardo-light-1800g', name: 'LEONARDO Adult Light & Sterilised', grams: 1800 };
const wet = { productId: 'leonardo-wet-pure-chicken', variantId: 'leonardo-wet-pure-chicken-85g', name: 'LEONARDO Finest Selection Pure Chicken', grams: 85 };
const sources = [
  ['https://wsava.org/global-guidelines/global-nutrition-guidelines/', 'WSAVA', 'Как оценить корм и этикетку', 'Cómo evaluar un alimento y su etiqueta', 'Як оцінити корм і прочитати етикетку', "How to evaluate a food and its label"],
  ['https://europeanpetfood.org/self-regulation/nutritional-guidelines/', 'FEDIAF', 'Нормы для полнорационных и дополнительных кормов', 'Guías para alimentos completos y complementarios', 'Норми для повнораціонних і додаткових кормів', "Guides for complete and complementary foods"],
  ['https://vcahospitals.com/pediatric/kitten/nutrition/when-to-switch-kitten-to-adult-food', 'VCA', 'Переход с корма для котят на взрослый', 'Paso del alimento de gatito al de adulto', 'Перехід з корму для кошенят на дорослий', "Switching from kitten to adult food"],
  ['https://vcahospitals.com/pediatric/kitten/nutrition/how-to-choose-the-right-kitten-food', 'VCA', 'Поэтапная смена корма', 'Cambio gradual de alimento', 'Поступова зміна корму', "Gradual food change"],
  ['https://www.aaha.org/resources/2021-aaha-nutrition-and-weight-management-guidelines/', 'AAHA', 'Оценка рациона и контроль веса', 'Evaluación de la dieta y control del peso', 'Оцінка раціону й контроль ваги', "Diet evaluation and weight control"],
  ['https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/anorexia', 'Cornell Feline Health Center', 'Потеря аппетита', 'Pérdida de apetito', 'Втрата апетиту', "Loss of appetite"],
  ['https://vcahospitals.com/charles-towne/know-your-pet/dental-pain-in-cats', 'VCA', 'Признаки боли во рту', 'Señales de dolor en la boca', 'Ознаки болю в роті', "Signs of pain in the mouth"],
  ['https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-dental-disease', 'Cornell Feline Health Center', 'Болезни зубов у кошек', 'Enfermedad dental felina', 'Хвороби зубів у котів', "Feline dental disease"],
  ['https://vcahospitals.com/ballston-spa/know-your-pet/dry-canned-or-semi-moist-food-choices-for-cats', 'VCA', 'Сухой, влажный и полувлажный корм', 'Alimentos secos, húmedos y semihúmedos', 'Сухий, вологий і напіввологий корм', "Dry, wet and semi-wet food"],
  ['https://emea.acana.com/es-ES/para-gatos/eu-aca-first-feast-cat.html', 'ACANA', 'Этикетка First Feast', 'Ficha de First Feast', 'Етикетка First Feast', "First Feast"],
  ['https://emea.orijenpetfoods.com/es-ES/cats/cat-food/eu-ori-ns-ori-kitten.html', 'ORIJEN', 'Этикетка Kitten', 'Ficha de Kitten', 'Етикетка Kitten', "Kitten"],
  ['https://www.royalcanin.com/es/cats/products/retail-products/kitten--chunks-in-jelly-4150', 'Royal Canin', 'Этикетка Kitten в желе', 'Ficha de Kitten en gelatina', 'Етикетка Kitten у желе', "Kitten in Jelly"],
  ['https://emea.acana.com/es-ES/para-gatos/eu-aca-indoor-entree-cat.html', 'ACANA', 'Этикетка Indoor Entrée', 'Ficha de Indoor Entrée', 'Етикетка Indoor Entrée', "Indoor Entrée"],
  ['https://es.leonardo-catfood.com/leonardo-adult-light-sterilised-1-8-kg', 'LEONARDO', 'Этикетка Adult Light & Sterilised', 'Ficha de Adult Light & Sterilised', 'Етикетка Adult Light & Sterilised', "Adult Light & Sterilised"],
  ['https://es.leonardo-catfood.com/leonardo-finest-selection-puro-en-pollo-16-x-85-g-es', 'LEONARDO', 'Этикетка Pure Chicken', 'Ficha de Puro en Pollo', 'Етикетка Pure Chicken', "Finest Selection Pure Chicken"]
];

const copy = {
  ru: {
    section: 'Питание',
    title: "Как выбрать корм для кошки и когда его действительно нужно менять",
    summary: 'Как читать испанскую этикетку, выбрать корм по возрасту, сочетать сухой и влажный и спокойно перейти на новый рацион',
    intro: "Разбираем без маркетинговой шелухи: что на самом деле означают надписи на испанской упаковке, на какие цифры в составе смотреть, работают ли «породные» формулы, какие корма из каталога CatManDog закрывают разные задачи и как перевести кошку на новый рацион без проблем с желудком.",
    coverAlt: 'Персидская кошка ест сухой корм из неглубокой миски на кухне',
    sections: [
      {
        id: "start",
        title: "Что искать на испанской упаковке вместо рекламных слоганов",
        blocks: [
          ['paragraph', "Когда заходишь в зоомагазин или открываешь каталог в Испании, глаза разбегаются от маркетинговых надписей: *Indoor*, *Sterilised*, *Hairball*, *Sin cereales*, корма для британцев, персов и сфинксов. На практике 80% этих этикеток - маркетинг. Чтобы выбрать нормальный рацион, достаточно проверить четыре конкретных параметра."],
          ['heading', "1. Полнорационность (*Alimento completo*) и возраст"],
          ['paragraph', "Первое, что нужно найти на испанской упаковке, - пометка **Alimento completo** или **Pienso completo** (полнорационный корм). Она означает, что в составе сбалансированы белки, жиры, витамины, кальций, фосфор и таурин (аминокислота, которую кошки не синтезируют сами), и таким кормом можно кормить каждый день без добавок."],
          ['paragraph', "Если на банке или пауче написано **Alimento complementario** (дополнительный корм) - это лакомство или топпинг (например, чистое филе тунца в бульоне), а не основная еда. Кормить им на постоянной основе нельзя: у кошки быстро возникнет дефицит кальция и витаминов."],
          ['paragraph', "Дальше сверяем возрастную маркировку:"],
          ['bullets', [
            "**Para gatitos (Kitten)** - для котят до 10-12 месяцев. Даже если котёнка стерилизовали в 5-6 месяцев, до года ему всё равно нужен корм для роста, а не взрослый *Sterilised* - достаточно просто контролировать суточную порцию по весу.",
            "**Para gatos adultos (Adult)** - для взрослых кошек от 1 до 7 лет.",
            "**Senior / Mature** - для кошек старше 7-8 лет (с акцентом на легкоусвояемый белок и контроль фосфора).",
          ]],
          ['heading', "2. Реальный состав и ориентиры по белку и жиру"],
          ['paragraph', "Кошка - облигатный хищник: её организм заточен под переваривание мяса, а не кукурузы и пшеницы. Смотрите на первые три строчки ингредиентов и гарантированный анализ:"],
          ['bullets', [
            "**Конкретное мясо или рыба на первом месте:** свежее или дегидрированное мясо курицы, индейки, лосося, сельди (*pollo fresco, pavo deshidratado, salmón*). Обтекаемые фразы вроде «мясо и продукты животного происхождения» (*carnes y subproductos animales*) или злаки на первой позиции говорят о бюджетном составе с непредсказуемым сырьём.",
            "**Процент белка и жира:** для сухого корма хорошего класса ориентир по белку - **от 32-38% и выше**, по жиру - **14-20%** (для активных и растущих) или **12-15%** (для домашних и склонных к набору веса).",
            "**Беззерновые формулы (*Sin cereales / Grain Free*):** в таких рецептах вместо пшеницы и кукурузы используют горох, чечевицу или нут. Они дают более ровный уровень сахара и обычно легче усваиваются, хотя окончательный вывод всегда зависит от того, как конкретный кот переносит корм и держит вес.",
          ]],
          ['heading', "3. Калорийность и реальная стоимость порции"],
          ['paragraph', "На упаковке энергетическую ценность указывают в килокалориях на килограмм (ккал/кг) или на 100 г. Если сравниваете две пачки по цене, посчитайте, на сколько дней хватит мешка при вашей норме. Например, при дневной порции 50 г мешка 1,8 кг хватает ровно на **36 дней**. Точную граммовку под вес вашей кошки берите из таблицы на пачке и корректируйте по её упитанности."],
        ]
      },
      {
        id: "format",
        title: "Сухой, влажный или смешанный рацион: сравнение форматов",
        blocks: [
          ['paragraph', "У каждого формата своя задача, и лучше всего они работают в паре:"],
          ['table', [
            ["Формат", "Плюсы для кошки и владельца", "На что обратить внимание"],
            ["**Сухой корм**", "Удобно отмерять на кухонных весах, не портится в миске в течение дня, выгоднее по цене за порцию.", "Содержит всего 8-10% влаги - у кошки всегда должен быть свободный доступ к свежей воде."],
            ["**Влажный корм (паучи, паштеты)**", "Содержит **75-82% воды**, помогает профилактировать мочекаменную болезнь и циститы, легче усваивается.", "Дороже при кормлении только им; открытый пауч хранят в холодильнике не дольше 24 часов."],
            ["**Смешанный рацион**", "Оптимальный баланс: утром и днём - сухой корм по норме, вечером - порция влажного.", "Обязательно считайте общую суточную калорийность обоих кормов, чтобы не перекармливать."],
          ]],
          ['paragraph', "**Как считать смешанный рацион на практике:** допустим, в вашем сухом корме 380 ккал на 100 г, а в одном пауче влажного - около 70 ккал. Если вы добавляете этот пауч вечером, из дневной нормы сухого корма нужно убрать примерно **18 г** (и учесть все лакомства за день)."],
        ]
      },
      {
        id: "breed-recipes",
        title: "Нужны ли породные корма (для сфинксов, персов, мейн-кунов)?",
        blocks: [
          ['paragraph', "Производители активно продают линейки с названиями пород на упаковке, но здесь важно отделять реальную пользу от маркетинга:"],
          ['bullets', [
            "**Форма гранулы иногда действительно помогает.** Персам и британцам с короткой мордой неудобно захватывать мелкие плоские шарики - им проще брать более крупные или выпуклые гранулы. Крупным мейн-кунам крупные гранулы заставляют хоть немного разгрызать корм, а не заглатывать его целиком.",
            "**Сфинксам нужна калорийность, а не название породы.** Из-за отсутствия шерсти сфинксы тратят больше энергии на обогрев тела, поэтому им подходит более питательный высокобелковый рацион. Но эту задачу закрывает любой качественный корм с высоким содержанием белка и жира (18-20%), а не только пачка с фотографией сфинкса.",
            "**Главный тест - миска вашего кота.** Если кот легко подбирает привычные гранулы, не роняет их изо рта, хорошо держит вес и имеет нормальный стул - переплачивать за «породную» надпись на упаковке смысла нет.",
          ]],
          ['quote', "Подробнее о нюансах питания для бесшёрстных кошек и питьевом режиме читайте в отдельных разборах: **[Как подобрать корм сфинксу]** и **[Почему кошка мало пьёт]**."],
        ]
      },
      {
        id: "examples",
        title: "Какой корм положить в корзину: четыре сценария из каталога CatManDog",
        blocks: [
          ['paragraph', "Чтобы не теряться в десятках вариантов, мы разделили проверенные полнорационные рецептуры из нашего каталога по реальным задачам. Для привычного рациона выгоднее брать фасовку **1,8 кг**, а если вы впервые знакомите кошку с рецептом - удобно начать с пробной пачки **340 г** или одного пауча **85 г**."],
          ['heading', "1. Котёнок ещё растёт (в том числе после ранней стерилизации)"],
          ['paragraph', "**ACANA First Feast** и **ORIJEN Kitten** разработаны специально для активного роста котят. Даже если котёнка уже стерилизовали, до года на пачке всё равно ищите пометку для котят (*Kitten*). *First Feast* обойдётся дешевле и доступен под заказ, а для маленькой пачки *ORIJEN* можно сразу проверить самовывоз в Валенсии."],
          ['products', [firstFeast, orijenKitten]],
          ['links', [
            { productId: firstFeast.productId, variantId: 'acana-first-feast-340g', label: 'First Feast 340 г на пробу' },
            { productId: orijenKitten.productId, variantId: 'orijen-kitten-340g', label: 'ORIJEN Kitten 340 г на пробу' }
          ]],
          ['heading', "2. Котёнку нужен влажный корм"],
          ['paragraph', "**Royal Canin Kitten в желе** - полнорационный влажный корм для котят от 4 до 12 месяцев. В каталоге можно взять один пауч 85 г, чтобы проверить, нравится ли котёнку текстура кусочков в желе, и сочетать его с сухим кормом с учётом общей калорийности."],
          ['products', [{ ...kittenJelly, name: 'Royal Canin Kitten в желе' }]],
          ['heading', "3. Взрослая кошка живёт дома (или набирает вес после стерилизации)"],
          ['paragraph', "Для повседневного питания взрослой домашней кошки отлично подходит **ACANA Indoor Entrée (1,8 кг)** с умеренной калорийностью. Если взрослый кот после стерилизации начал округляться, сначала взвесьте его реальную дневную порцию вместе с лакомствами, а при необходимости перейдите на менее калорийный **LEONARDO Adult Light & Sterilised (1,8 кг)** - для кошки весом 4 кг базовая норма по таблице составляет 50 г в сутки (удобно отмерить её утром в отдельный контейнер, если кошку кормят несколько членов семьи)."],
          ['products', [indoor, light]],
          ['heading', "4. Добавляете влажный корм взрослой кошке"],
          ['paragraph', "**LEONARDO Finest Selection Pure Chicken** продаётся по одному паучу 85 г - удобно взять на пробу без покупки целой коробки. Это полнорационный мясной корм, которым можно заменить часть вечерней порции сухого корма, чтобы увеличить долю воды в рационе."],
          ['products', [wet]],
        ]
      },
      {
        id: "when-to-change",
        title: "Когда корм действительно нужно менять (а когда лучше оставить как есть)",
        blocks: [
          ['paragraph', "Здоровая кошка может есть один и тот же качественный корм годами - её пищеварение любит стабильность. Менять рацион стоит в пяти понятных ситуациях:"],
          ['ordered', [
            "**Котёнок вырос (10-12 месяцев):** пора плавно уходить с высококалорийного *Kitten* на взрослый корм, иначе начнётся набор лишнего веса.",
            "**После стерилизации начал расти вес:** сам факт операции не обязывает сразу менять корм (подробнее об этом мы писали в статье **[Что важно в первые часы после стерилизации]**), но если через месяц-два вес пошёл вверх, лучше перейти на менее жирный рецепт или урезать порцию.",
            "**Появились проблемы с шерстью или стулом:** тусклая шерсть, перхоть, регулярная рвота шерстью или нестабильный стул (если ветеринар исключил паразитов и инфекции) - повод сменить источник белка и состав.",
            "**Переезд в Испанию и недоступность старого бренда:** если привычный корм здесь не продаётся, оставьте небольшой запас на переход, сфотографируйте старую этикетку и подберите аналог по возрасту, калорийности и основному мясу.",
            "**Назначение лечебной диеты ветеринаром:** при мочекаменной болезни, проблемах с почками или пищевой аллергии ветеринарную линейку вводят строго по схеме врача.",
          ]],
          ['heading', "Важный сигнал: когда дело не в «надоевшем корме»"],
          ['paragraph', "Если кошка внезапно перестала есть привычные сухие гранулы, жуёт на одну сторону, роняет кусочки из пасти или пускает слюни - **не спешите заказывать новый мешок**. Часто причина не в капризах, а в зубном камне, воспалении дёсен или боли во рту. Если питомец отказывается даже от привычной еды, сначала запишитесь на осмотр к врачу."],
        ]
      },
      {
        id: "transition",
        title: "Как провести плавный переход за 7-10 дней",
        blocks: [
          ['paragraph', "Резкая смена корма за один день - главная причина диареи, рвоты и отказа от миски. Начинайте переход, пока у вас ещё остаётся немного прежнего корма:"],
          ['bullets', [
            "**Дни 1-2:** 75% привычной суточной порции + 25% нового корма.",
            "**Дни 3-4:** 50% привычного + 50% нового.",
            "**Дни 5-6:** 25% привычного + 75% нового.",
            "**День 7 и далее:** 100% нового рациона.",
          ]],
          ['paragraph', "Доли берите от суточной нормы каждого корма (например, половина от 50 г старого и половина от 60 г нового дадут 25 г + 30 г в миске). Для кошек с чувствительным пищеварением растяните эту схему на **10-14 дней**. Если в процессе стул стал мягче, задержитесь на текущем соотношении ещё на пару дней."],
          ['food-checklist', [
            "Проверил(а) отметку на упаковке: корм полнорационный (*Alimento completo*) и подходит по возрасту",
            "Сверил(а) суточную порцию в граммах с учётом влажных паучей и лакомств",
            "Выбрал(а) фасовку под задачу: 340 г / 85 г на пробу или 1,8 кг для привычного рациона",
            "Убедился(ась), что прежнего корма хватит на плавный переход за 7-10 дней",
          ]],
          ['quote', "**Чтобы не держать граммовку в голове:** сохраните вес, возраст и выбранный рацион кошки в **[Кабинете питомца CatManDog]** - так проще контролировать норму кормления и повторять заказы."],
        ]
      }
    ]
  },
  en: {
    section: "Food",
    title: "Choosing cat food and knowing when to switch",
    summary: "Read Spanish pet food labels, choose food for each life stage, combine wet and dry food and plan a gradual switch",
    intro: "A few details on the label tell you whether a food can be your cat’s main diet, how much to serve and how long a pack will last.",
    coverAlt: "Persian cat eating dry food from a small bowl in the kitchen",
    sections: [
      {
        id: 'start',
        title: "Reading cat food labels in Spain",
        blocks: [
          ['paragraph', "Faced with a shelf of bags or a long online catalogue, start with the feeding information on the pack."],
          ['heading', "1. Complete food and life stage"],
          ['paragraph', "Look for **complete food** (“alimento completo” or “pienso completo” in Spanish). It provides the nutrients your cat needs at the life stage shown."],
          ['paragraph', "A tin or pouch marked **complementary food** (“alimento complementario”) is a treat or supplement to serve alongside a complete diet."],
          ['paragraph', "Check which life stage the recipe is intended for."],
          ['bullets', [
            "**Kitten** - up to about 10–12 months. A neutered kitten still needs food suitable for growth.",
            "**For adult cats (Adult)** - 1 to 7 years old.",
            "**Senior / Mature** - typically from 7–8 years old. Pay particular attention to changing weight and health needs.",
          ]],
          ['heading', "2. Ingredients, protein and fat"],
          ['paragraph', "Cats are obligate carnivores. When comparing recipes, look at the ingredient list alongside the nutritional analysis."],
          ['bullets', [
            "**Named meat or fish.** Look for specific ingredients such as fresh or dried chicken, turkey or fish.",
            "**Protein and fat.** The guide uses 32–38% protein or more as a reference for dry food, with 14–20% fat for active or growing cats and 12–15% for indoor cats or those prone to weight gain. Individual needs vary.",
            "**Grain-free foods** often replace wheat or other grains with ingredients such as peas or potatoes. Check the full recipe. The ingredient list tells you what went into the food. The analytical constituents tell you how much protein, fat, fibre and other nutrients the finished food contains. Compare products with similar moisture levels, since water makes up a much larger share of a pouch than of dry kibble.",
          ]],
          ['heading', "3. Calories and cost per day"],
          ['paragraph', "Use the energy value in kilocalories per kilogram (kcal/kg) and the daily portion in grams to compare foods. Divide the price by the number of daily portions in the pack to estimate the cost per day. For example, a 1.8 kg bag contains 1,800 g. If you serve 60 g per day, the bag lasts 30 days. At 45 g per day it lasts 40 days. Compare what you would spend feeding your own cat for a month. Two bags with the same price per kilogram may last quite different lengths of time."],
        ]
      },
      {
        id: 'format',
        title: "Dry food, wet food or a mix?",
        blocks: [
          ['paragraph', "Here’s how the two formats work on their own and together."],
          ['table', [
            ["Format", "Benefits", "What you should consider"],
            ["**Dry food**", "Easy to weigh on a kitchen scale and convenient for puzzle feeders.", "Typically contains 8–10% moisture. Keep fresh water available at all times."],
            ["**Wet food (pouches and pâtés)**", "Usually contains **75–82% water**, adding moisture to your cat’s meals.", "Can cost more as a sole diet. Refrigerate opened packs and follow the storage instructions."],
            ["**Mixed diet**", "Serve measured portions of dry food during the day and a pouch in the evening, for example.", "Include calories from both foods in the daily total."],
          ]],
          ['paragraph', "**A mixed feeding example.** Suppose dry food provides 380 kcal per 100 g and a pouch provides 70 kcal. When you add that pouch, reduce the day’s dry food by about **18 g**. Remember to count treats too."],
        ]
      },
      {
        id: 'breed-recipes',
        title: "Do Sphynx, Persian and Maine Coon cats need breed-specific food?",
        blocks: [
          ['paragraph', "Some brands have ranges for individual breeds. Compare the features of the recipe with your cat’s needs."],
          ['bullets', [
            "**Kibble shape can help.** Short-muzzled breeds such as Persians and British Shorthairs may find some shapes easier to pick up.",
            "**For a Sphynx, check the energy value.** Calorie needs vary with activity, body condition and the temperature at home.",
            "**Watch your cat at mealtimes.** If your cat eats comfortably and maintains a healthy weight on its usual complete food, a breed label alone is little reason to switch.",
          ]],
          ['quote', "For more detail, see [Choosing food for a Sphynx cat] and [Why cats drink so little water]."],
        ]
      },
      {
        id: 'examples',
        title: "Four examples from the CatManDog catalogue",
        blocks: [
          ['paragraph', "Here are some complete foods grouped by life stage and feeding routine."],
          ['heading', "1. Your kitten is still growing, even after neutering"],
          ['paragraph', "**ACANA First Feast** and **ORIJEN Kitten** are formulated for growth. The smaller packs let you try the recipes."],
          ['products', [firstFeast, orijenKitten]],
          ['links', [
            { productId: firstFeast.productId, variantId: 'acana-first-feast-340g', label: "Try ACANA First Feast in a 340 g pack" },
            { productId: orijenKitten.productId, variantId: 'orijen-kitten-340g', label: "Try ORIJEN Kitten in a 340 g pack" }
          ]],
          ['heading', "2. You want wet food for a kitten"],
          ['paragraph', "**Royal Canin Kitten in Jelly** is a complete wet food for kittens aged 4–12 months."],
          ['products', [{ ...kittenJelly, name: "Royal Canin Kitten in Jelly" }]],
          ['heading', "3. Your adult cat lives indoors or gains weight after neutering"],
          ['paragraph', "**ACANA Indoor Entrée (1.8 kg)** is a moderate-energy option for adult indoor cats. Check the feeding guide and track your cat’s weight."],
          ['products', [indoor, light]],
          ['heading', "4. You want to add wet food to an adult cat's diet"],
          ['paragraph', "**LEONARDO Finest Selection Pure Chicken** comes in individual 85 g pouches. Include the calories from each pouch when weighing out dry food."],
          ['products', [wet]],
        ]
      },
      {
        id: 'when-to-change',
        title: "When to change food and when to keep the current recipe",
        blocks: [
          ['paragraph', "A healthy cat can happily eat the same complete food for years. Consider a change in these situations."],
          ['ordered', [
            "**Your kitten has finished growing.** Around 10–12 months, start planning the transition to an adult recipe.",
            "**Your cat gains weight after neutering.** Review the daily calories and portion size first. For the early stages of recovery, see [What to watch for after neutering].",
            "**You notice changes in coat or stools.** If your cat has a dull coat, dandruff, vomiting or persistent digestive problems, speak to your vet.",
            "**You move to Spain and cannot find the same brand.** Look for a similar recipe and allow time for a gradual switch.",
            "**Your vet prescribes a therapeutic diet.** Follow their advice on feeding and changing foods.",
          ]],
          ['heading', "A sudden change in appetite deserves attention"],
          ['paragraph', "If your cat abruptly stops eating its usual kibble, chews on one side or drops food, contact your vet. Pain can look like fussiness."],
        ]
      },
      {
        id: 'transition',
        title: "Switching food over 7–10 days",
        blocks: [
          ['paragraph', "A sudden change can cause digestive upset or food refusal. Start while you still have enough of the old food left."],
          ['bullets', [
            "**Days 1–2.** Use 75% of the old daily portion and 25% of the new one.",
            "**Days 3-4:** 50% of the usual ration + 50% of the new ration.",
            "**Days 5-6:** 25% of the usual ration + 75% of the new ration.",
            "**From day 7:** 100% of the new food.",
          ]],
          ['paragraph', "Calculate each percentage using that food’s own daily portion. Half of a 50 g portion plus half of a 60 g portion gives 25 g of the old food and 30 g of the new. Allow extra time if your cat needs it."],
          ['food-checklist', [
            "I’ve checked that the label says complete food for my cat’s life stage",
            "I’ve calculated the daily portion in grams, including calories from pouches and treats",
            "I’ve chosen a trial pack of 340 g or 85 g, or a regular 1.8 kg pack",
            "I have enough of the old food for a 7–10 day transition",
          ]],
          ['quote', "**Keep portion details handy.** Save your cat’s weight, age and diet in your **[CatManDog pet profile]** to track portions and make repeat orders easier."],
        ]
      }
    ]
  },
  es: {
    section: 'Alimentación',
    title: 'Cómo elegir el alimento de tu gato y cuándo hace falta cambiarlo',
    summary: 'Cómo leer la etiqueta, elegir según la edad, combinar pienso y comida húmeda y hacer el cambio con calma',
    intro: 'Dejamos a un lado los reclamos comerciales para explicar qué significan las indicaciones del envase en España, en qué cifras de la composición conviene fijarse, qué aportan las fórmulas para razas, qué alimentos de CatManDog encajan en cada caso y cómo introducir una dieta nueva sin trastornos digestivos.',
    coverAlt: 'Gato persa comiendo pienso en un cuenco poco profundo en la cocina',
    sections: [
      {
        id: 'start',
        title: 'Qué buscar en el envase en España más allá de los reclamos publicitarios',
        blocks: [
          ['paragraph', 'Cuando entras en una tienda de animales o consultas un catálogo en España, te encuentras con etiquetas para todos los gustos: *Indoor*, *Sterilised*, *Hairball*, *Sin cereales*, fórmulas para gatos británicos, persas y esfinges. En la práctica, el 80 % de estas indicaciones son reclamos comerciales. Para elegir un alimento adecuado basta con comprobar cuatro aspectos concretos.'],
          ['heading', '1. Alimento completo y etapa de vida'],
          ['paragraph', 'Lo primero que debes buscar en el envase es la indicación **Alimento completo** o **Pienso completo**. Significa que la fórmula contiene proteínas, grasas, vitaminas, calcio, fósforo y taurina (un aminoácido que los gatos no sintetizan por sí solos) en proporciones equilibradas. Puedes usarlo a diario sin añadir suplementos.'],
          ['paragraph', 'Si en la lata o en el sobre pone **Alimento complementario**, se trata de un premio o un añadido a la ración, como un filete de atún en caldo, y no de la base de la dieta. Si el gato come únicamente ese alimento de forma habitual, pronto puede sufrir carencias de calcio y vitaminas.'],
          ['paragraph', 'A continuación, comprueba para qué edad está formulado:'],
          ['bullets', [
            '**Para gatitos (Kitten)** - hasta los 10-12 meses. Aunque esterilices a tu gatito a los 5-6 meses, hasta el año sigue necesitando un alimento para el crecimiento. El pienso *Sterilised* para adultos no cubre esa etapa. Ajusta la ración diaria en función de su peso.',
            '**Para gatos adultos (Adult)** - de 1 a 7 años.',
            '**Senior / Mature** - para gatos de más de 7-8 años, con especial atención a las proteínas de fácil digestión y al contenido de fósforo.',
          ]],
          ['heading', '2. Ingredientes y valores orientativos de proteína y grasa'],
          ['paragraph', 'El gato es un carnívoro estricto: su organismo está adaptado a digerir carne, frente a ingredientes como el maíz o el trigo. Fíjate en los tres primeros ingredientes y en los componentes analíticos:'],
          ['bullets', [
            '**Carne o pescado identificados como primer ingrediente:** pollo fresco o deshidratado, pavo, salmón o arenque (*pollo fresco, pavo deshidratado, salmón*). Las expresiones genéricas como «carnes y subproductos animales», o que los cereales ocupen el primer puesto, apuntan a una fórmula económica cuyas materias primas son difíciles de identificar.',
            '**Porcentaje de proteína y grasa:** como referencia para un pienso de buena calidad, busca **un 32-38 % de proteína o más**. En cuanto a la grasa, un **14-20 %** para gatos activos o en crecimiento y un **12-15 %** para gatos de interior o con tendencia a ganar peso.',
            '**Fórmulas sin cereales (*Sin cereales / Grain Free*):** suelen sustituir el trigo y el maíz por guisantes, lentejas o garbanzos. Estas legumbres favorecen unos niveles de azúcar más estables y suelen digerirse con mayor facilidad, aunque al final importa cómo tolere el alimento tu gato y cómo evolucione su peso.',
          ]],
          ['heading', '3. Aporte energético y coste real de la ración'],
          ['paragraph', 'El envase indica el aporte energético en kilocalorías por kilo (kcal/kg) o por 100 g. Si comparas el precio de dos bolsas, calcula cuántos días dura cada una con la ración que necesita tu gato. Por ejemplo, con 50 g diarios, una bolsa de 1,8 kg dura exactamente **36 días**. Consulta en la tabla del envase la ración para el peso de tu gato y ajústala según su condición corporal.'],
        ]
      },
      {
        id: 'format',
        title: 'Pienso, comida húmeda o dieta mixta: comparación de formatos',
        blocks: [
          ['paragraph', 'Cada formato cumple su función y ambos se complementan bien:'],
          ['table', [
            ['Formato', 'Ventajas para el gato y para ti', 'Qué debes tener en cuenta'],
            ['**Pienso seco**', 'Es fácil de pesar con una báscula de cocina, aguanta en el cuenco durante el día y sale más barato por ración.', 'Solo contiene un 8-10 % de humedad. El gato debe tener siempre agua fresca a su alcance.'],
            ['**Comida húmeda (sobres, patés)**', 'Contiene un **75-82 % de agua**, ayuda a prevenir los cálculos urinarios y la cistitis, y resulta más fácil de digerir.', 'Si es lo único que come el gato, sale más caro. Guarda el sobre abierto en la nevera un máximo de 24 horas.'],
            ['**Dieta mixta**', 'Una combinación equilibrada: pienso por la mañana y a mediodía, pesado según la ración, y comida húmeda por la noche.', 'Suma las calorías diarias de ambos alimentos para evitar darle más de lo que necesita.'],
          ]],
          ['paragraph', '**Cómo calcular una dieta mixta en la práctica:** imagina que el pienso aporta 380 kcal por 100 g y un sobre de comida húmeda aporta unas 70 kcal. Si añades ese sobre por la noche, reduce la ración diaria de pienso en unos **18 g** y cuenta también los premios que le hayas dado durante el día.'],
        ]
      },
      {
        id: 'breed-recipes',
        title: '¿Hace falta un alimento específico para gatos esfinge, persas o maine coon?',
        blocks: [
          ['paragraph', 'Las marcas promocionan gamas que llevan el nombre de una raza en el envase. Para elegir, conviene distinguir qué ventajas pueden dar en la práctica y qué parte es publicidad:'],
          ['bullets', [
            '**La forma de la croqueta a veces ayuda.** Los persas y los británicos de hocico corto pueden tener dificultades para coger croquetas pequeñas y planas. Las más grandes o abombadas les resultan más fáciles de recoger. A los maine coon grandes, una croqueta de mayor tamaño les obliga a masticarla un poco en vez de tragársela entera.',
            '**En los gatos esfinge importa el aporte energético, no el nombre de la raza.** Al carecer de pelo, gastan más energía en mantener el calor corporal, así que les puede convenir una dieta más energética y rica en proteínas. Cualquier alimento de calidad con un contenido elevado de proteína y un **18-20 %** de grasa puede cubrir esa necesidad, lleve o no la foto de un esfinge.',
            '**La mejor prueba está en el cuenco de tu gato.** Si coge sus croquetas habituales con facilidad, no se le caen de la boca, mantiene el peso y hace deposiciones normales, no tiene sentido pagar más por el nombre de una raza en el envase.',
          ]],
          ['quote', 'Puedes ampliar la información sobre la alimentación de los gatos sin pelo y la hidratación en **[Cómo elegir alimento para un gato esfinge]** y **[Por qué mi gato bebe poca agua]**.'],
        ]
      },
      {
        id: 'examples',
        title: 'Qué añadir a la cesta: cuatro casos del catálogo CatManDog',
        blocks: [
          ['paragraph', 'Para orientarte entre decenas de opciones, hemos agrupado las fórmulas completas de nuestro catálogo que hemos revisado según necesidades concretas. Para la dieta habitual sale mejor el formato de **1,8 kg**. Si tu gato aún no conoce la receta, puedes empezar con una bolsa de prueba de **340 g** o con un sobre de **85 g**.'],
          ['heading', '1. Tu gatito sigue creciendo (también si lo han esterilizado pronto)'],
          ['paragraph', '**ACANA First Feast** y **ORIJEN Kitten** están formulados para la etapa de crecimiento de los gatitos. Aunque el tuyo ya esté esterilizado, busca la indicación para gatitos (*Kitten*) hasta que cumpla un año. *First Feast* es más económico y está disponible bajo pedido. Para el formato pequeño de *ORIJEN*, puedes consultar si está disponible para recogida en Valencia.'],
          ['products', [firstFeast, orijenKitten]],
          ['links', [
            { productId: firstFeast.productId, variantId: 'acana-first-feast-340g', label: 'Probar First Feast en 340 g' },
            { productId: orijenKitten.productId, variantId: 'orijen-kitten-340g', label: 'Probar ORIJEN Kitten en 340 g' }
          ]],
          ['heading', '2. Buscas comida húmeda para un gatito'],
          ['paragraph', '**Royal Canin Kitten en gelatina** es un alimento húmedo completo para gatitos de 4 a 12 meses. Puedes comprar un solo sobre de 85 g para ver si le gusta la textura de los trocitos en gelatina. Si lo combinas con pienso, ten en cuenta el total de calorías que aportan ambos.'],
          ['products', [{ ...kittenJelly, name: 'Royal Canin Kitten en gelatina' }]],
          ['heading', '3. Tu gato adulto vive en casa o gana peso tras la esterilización'],
          ['paragraph', '**ACANA Indoor Entrée (1,8 kg)** tiene un aporte energético moderado y encaja en la alimentación diaria de un gato adulto de interior. Si ha empezado a ganar peso tras la esterilización, pesa primero todo lo que come al día, incluidos los premios. Si hace falta, pasa a una opción menos calórica, como **LEONARDO Adult Light & Sterilised (1,8 kg)**. La tabla indica una ración de referencia de 50 g diarios para un gato de 4 kg. Si varias personas le dan de comer, podéis pesar la ración por la mañana y dejarla en un recipiente aparte.'],
          ['products', [indoor, light]],
          ['heading', '4. Quieres añadir comida húmeda a la dieta de un gato adulto'],
          ['paragraph', '**LEONARDO Finest Selection Pure Chicken** se vende en sobres individuales de 85 g, así que puedes probarlo sin comprar una caja entera. Es un alimento cárnico completo que puede sustituir parte del pienso de la noche para aumentar la cantidad de agua que recibe tu gato con la comida.'],
          ['products', [wet]],
        ]
      },
      {
        id: 'when-to-change',
        title: 'Cuándo merece la pena cambiar de alimento y cuándo conviene seguir con el de siempre',
        blocks: [
          ['paragraph', 'Un gato sano puede tomar el mismo alimento de calidad durante años. Su sistema digestivo agradece la estabilidad. Hay cinco situaciones en las que conviene cambiar la dieta:'],
          ['ordered', [
            '**Tu gatito ha terminado de crecer (10-12 meses):** es el momento de pasar poco a poco de un alimento *Kitten*, más energético, al de adultos para evitar que gane peso.',
            '**Ha empezado a ganar peso tras la esterilización:** la operación por sí sola no obliga a cambiar de alimento (lo contamos con más detalle en **[Qué vigilar en las primeras horas tras la esterilización]**), pero si en uno o dos meses empieza a engordar, conviene optar por una receta con menos grasa o reducir la ración.',
            '**Notas cambios en el pelo o las heces:** si tiene el pelo apagado, caspa, vomita bolas de pelo con frecuencia o sus heces cambian de consistencia, y el veterinario ha descartado parásitos e infecciones, plantéate cambiar la fuente de proteína y la fórmula.',
            '**Te mudas a España y ya no encuentras su marca:** si aquí no venden el alimento habitual, guarda una pequeña reserva para hacer la transición, haz una foto de la etiqueta y busca una alternativa que coincida en etapa de vida, aporte energético y carne principal.',
            '**El veterinario ha indicado una dieta terapéutica:** si hay cálculos urinarios, problemas renales o una alergia alimentaria, introduce el alimento veterinario siguiendo la pauta del profesional.',
          ]],
          ['heading', 'Una señal importante: puede que no se haya cansado del pienso'],
          ['paragraph', 'Si tu gato deja de comer de repente sus croquetas de siempre, mastica por un solo lado, deja caer los trozos de la boca o babea, **no corras a comprar otro saco**. La causa suele estar en el sarro, la inflamación de las encías o el dolor en la boca. Si rechaza incluso su comida habitual, pide primero una cita con el veterinario.'],
        ]
      },
      {
        id: 'transition',
        title: 'Cómo cambiar de alimento poco a poco en 7-10 días',
        blocks: [
          ['paragraph', 'Cambiar de alimento de un día para otro es la causa principal de diarrea, vómitos y rechazo de la comida. Empieza la transición cuando todavía te quede un poco del alimento anterior:'],
          ['bullets', [
            '**Días 1-2:** 75 % de la ración diaria habitual + 25 % de la del alimento nuevo.',
            '**Días 3-4:** 50 % de la ración habitual + 50 % de la nueva.',
            '**Días 5-6:** 25 % de la ración habitual + 75 % de la nueva.',
            '**A partir del día 7:** 100 % del alimento nuevo.',
          ]],
          ['paragraph', 'Calcula cada porcentaje sobre la ración diaria de ese alimento. Por ejemplo, la mitad de los 50 g del anterior y la mitad de los 60 g del nuevo dan 25 g + 30 g en el cuenco. Si tu gato tiene una digestión sensible, alarga el cambio a **10-14 días**. Si las heces se ablandan durante la transición, mantén la proporción actual un par de días más.'],
          ['food-checklist', [
            'He comprobado que el envase indique *Alimento completo* y que sea adecuado para su edad',
            'He calculado la ración diaria en gramos contando los sobres de comida húmeda y los premios',
            'He elegido el formato adecuado: 340 g o 85 g para probar, o 1,8 kg para la dieta habitual',
            'Me queda suficiente alimento anterior para hacer el cambio en 7-10 días',
          ]],
          ['quote', '**Para tener la ración a mano:** guarda el peso, la edad y la dieta de tu gato en el **[perfil de tu mascota en CatManDog]**. Así te será más fácil controlar cuánto le das y repetir los pedidos.'],
        ]
      }
    ]
  },
  uk: {
    section: 'Харчування',
    title: 'Як обрати корм для кішки й коли його справді варто змінити',
    summary: 'Як читати іспанські етикетки, обирати корм за віком, поєднувати сухий і вологий та поступово змінювати раціон',
    intro: 'Розбираємося без рекламних обіцянок: що насправді означають написи на іспанському пакованні, на які цифри у складі дивитися, що дають корми для окремих порід, які варіанти з каталогу CatManDog підходять для різних потреб і як перевести кішку на новий раціон без розладу травлення.',
    coverAlt: 'Перська кішка їсть сухий корм із неглибокої миски на кухні',
    sections: [
      {
        id: 'start',
        title: 'Що шукати на іспанському пакованні замість рекламних гасел',
        blocks: [
          ['paragraph', 'Коли заходите до зоомагазину або відкриваєте каталог в Іспанії, очі розбігаються від написів: *Indoor*, *Sterilised*, *Hairball*, *Sin cereales*, корми для британських і перських кішок, сфінксів. На практиці 80 % цих позначок - маркетинг. Щоб обрати відповідний раціон, достатньо перевірити чотири конкретні параметри.'],
          ['heading', '1. Повнораціонність (*Alimento completo*) і вік'],
          ['paragraph', 'Насамперед шукайте на іспанському пакованні позначку **Alimento completo** або **Pienso completo** (повнораціонний корм). Вона означає, що в кормі збалансовані білки, жири, вітаміни, кальцій, фосфор і таурин (амінокислота, яку кішки не синтезують самостійно). Таким кормом можна годувати щодня без добавок.'],
          ['paragraph', 'Напис **Alimento complementario** (додатковий корм) на банці чи паучі означає, що це ласощі або добавка до основної порції, наприклад філе тунця в бульйоні. Якщо годувати кішку лише таким кормом постійно, у неї швидко виникне дефіцит кальцію та вітамінів.'],
          ['paragraph', 'Далі перевірте маркування за віком:'],
          ['bullets', [
            '**Para gatitos (Kitten)** - для кошенят до 10-12 місяців. Навіть якщо кошеня стерилізували у 5-6 місяців, до року йому все одно потрібен корм для росту. Дорослий *Sterilised* для цієї стадії не підходить. Добову порцію коригуйте за вагою.',
            '**Para gatos adultos (Adult)** - для дорослих кішок від 1 до 7 років.',
            '**Senior / Mature** - для кішок старше 7-8 років, із наголосом на легкозасвоюваному білку й контролі вмісту фосфору.',
          ]],
          ['heading', '2. Склад та орієнтири щодо білка й жиру'],
          ['paragraph', 'Кішка - облігатний хижак: її організм пристосований перетравлювати м’ясо, а не кукурудзу та пшеницю. Зверніть увагу на перші три позиції у списку інгредієнтів та аналітичні показники:'],
          ['bullets', [
            '**Конкретне м’ясо чи риба на першому місці:** свіже або дегідратоване м’ясо курки, індички, лосося чи оселедця (*pollo fresco, pavo deshidratado, salmón*). Загальні фрази на кшталт «м’ясо та продукти тваринного походження» (*carnes y subproductos animales*) або злаки на першому місці вказують на бюджетну рецептуру з непередбачуваною сировиною.',
            '**Відсоток білка й жиру:** для якісного сухого корму орієнтир за білком - **32-38 % і вище**. За жиром - **14-20 %** для активних кішок і кошенят, які ростуть, або **12-15 %** для кішок, що живуть удома чи схильні набирати вагу.',
            '**Беззернові формули (*Sin cereales / Grain Free*):** у таких рецептурах пшеницю та кукурудзу замінюють горохом, сочевицею чи нутом. Вони сприяють стабільнішому рівню цукру й зазвичай краще засвоюються, хоча остаточний висновок залежить від того, як саме ваша кішка переносить корм і чи тримає вагу.',
          ]],
          ['heading', '3. Калорійність і фактична вартість порції'],
          ['paragraph', 'На пакованні енергетичну цінність указують у кілокалоріях на кілограм (ккал/кг) або на 100 г. Якщо порівнюєте ціну двох пачок, порахуйте, на скільки днів вистачить кожної за вашої норми. Наприклад, за порції 50 г на добу пачки 1,8 кг вистачить рівно на **36 днів**. Норму в грамах для ваги вашої кішки беріть із таблиці на пакованні й коригуйте з огляду на її вгодованість.'],
        ]
      },
      {
        id: 'format',
        title: 'Сухий, вологий чи змішаний раціон: порівняння форматів',
        blocks: [
          ['paragraph', 'Кожен формат має свої переваги, і разом вони добре доповнюють один одного:'],
          ['table', [
            ['Формат', 'Переваги для кішки й власника', 'На що звернути увагу'],
            ['**Сухий корм**', 'Зручно зважувати на кухонних вагах, не псується в мисці впродовж дня, дешевший у перерахунку на порцію.', 'Містить лише 8-10 % вологи. Кішка завжди повинна мати вільний доступ до свіжої води.'],
            ['**Вологий корм (паучі, паштети)**', 'Містить **75-82 % води**, допомагає запобігати сечокам’яній хворобі й циститам, легше засвоюється.', 'Годувати лише вологим кормом дорожче. Відкритий пауч зберігайте в холодильнику не довше ніж 24 години.'],
            ['**Змішаний раціон**', 'Збалансований варіант: вранці й удень - сухий корм за нормою, увечері - порція вологого.', 'Підраховуйте загальну добову калорійність обох кормів, щоб не перегодовувати кішку.'],
          ]],
          ['paragraph', '**Як рахувати змішаний раціон на практиці:** припустімо, у вашому сухому кормі 380 ккал на 100 г, а в одному паучі вологого - близько 70 ккал. Якщо ввечері додаєте цей пауч, зменште добову порцію сухого корму приблизно на **18 г** і врахуйте всі ласощі за день.'],
        ]
      },
      {
        id: 'breed-recipes',
        title: 'Чи потрібні спеціальні корми для сфінксів, перських кішок і мейн-кунів?',
        blocks: [
          ['paragraph', 'Виробники активно просувають лінійки з назвами порід на пакованні. Важливо розуміти, що справді дає така формула, а що залишається рекламним написом:'],
          ['bullets', [
            '**Форма гранули іноді справді допомагає.** Перським і британським кішкам із короткою мордочкою буває незручно підбирати дрібні пласкі гранули. Більші чи опуклі гранули їм легше захоплювати. Великим мейн-кунам більші гранули допомагають хоча б трохи розгризати корм, перш ніж проковтнути.',
            '**Для сфінксів важлива калорійність, а не назва породи.** Через відсутність шерсті сфінкси витрачають більше енергії на підтримання температури тіла, тож їм може підійти поживніший раціон із високим вмістом білка. Цю потребу може задовольнити будь-який якісний корм із високим вмістом білка та **18-20 %** жиру, незалежно від того, чи є на пачці фото сфінкса.',
            '**Головна перевірка - біля миски вашої кішки.** Якщо вона легко підбирає звичні гранули, не випускає їх із рота, тримає вагу й має нормальні випорожнення, переплачувати за назву породи на пакованні немає сенсу.',
          ]],
          ['quote', 'Докладніше про харчування безшерстих кішок і питний режим читайте в матеріалах **[Як обрати корм для сфінкса]** та **[Чому кішка мало п’є]**.'],
        ]
      },
      {
        id: 'examples',
        title: 'Що покласти в кошик: чотири варіанти з каталогу CatManDog',
        blocks: [
          ['paragraph', 'Щоб було легше зорієнтуватися серед десятків варіантів, ми згрупували перевірені повнораціонні корми з нашого каталогу за конкретними потребами. Для звичного раціону вигідніше брати пачку **1,8 кг**. Якщо кішка пробує рецептуру вперше, зручно почати з пачки **340 г** або одного пауча **85 г**.'],
          ['heading', '1. Кошеня ще росте (зокрема після ранньої стерилізації)'],
          ['paragraph', '**ACANA First Feast** і **ORIJEN Kitten** розроблені спеціально для періоду активного росту кошенят. Навіть якщо кошеня вже стерилізували, до року шукайте на пачці позначку для кошенят (*Kitten*). *First Feast* коштує дешевше й доступний під замовлення. Для маленької пачки *ORIJEN* можна одразу перевірити доступність самовивозу у Валенсії.'],
          ['products', [firstFeast, orijenKitten]],
          ['links', [
            { productId: firstFeast.productId, variantId: 'acana-first-feast-340g', label: 'Спробувати First Feast у пачці 340 г' },
            { productId: orijenKitten.productId, variantId: 'orijen-kitten-340g', label: 'Спробувати ORIJEN Kitten у пачці 340 г' }
          ]],
          ['heading', '2. Кошеняті потрібен вологий корм'],
          ['paragraph', '**Royal Canin Kitten у желе** - повнораціонний вологий корм для кошенят віком від 4 до 12 місяців. У каталозі можна взяти один пауч 85 г, щоб перевірити, чи подобається кошеняті текстура шматочків у желе. Якщо поєднуєте його із сухим кормом, рахуйте загальну калорійність.'],
          ['products', [{ ...kittenJelly, name: 'Royal Canin Kitten у желе' }]],
          ['heading', '3. Доросла кішка живе вдома або набирає вагу після стерилізації'],
          ['paragraph', 'Для щоденного годування дорослої домашньої кішки добре підходить **ACANA Indoor Entrée (1,8 кг)** із помірною калорійністю. Якщо після стерилізації кішка почала набирати вагу, спочатку зважте всю їжу, яку вона отримує за день, разом із ласощами. За потреби перейдіть на менш калорійний **LEONARDO Adult Light & Sterilised (1,8 кг)**. Для кішки вагою 4 кг базова норма за таблицею становить 50 г на добу. Якщо кішку годують кілька членів сім’ї, зручно відміряти всю порцію зранку в окремий контейнер.'],
          ['products', [indoor, light]],
          ['heading', '4. Додаєте вологий корм до раціону дорослої кішки'],
          ['paragraph', '**LEONARDO Finest Selection Pure Chicken** продається по одному паучу 85 г, тому можна дати його на пробу без купівлі цілої коробки. Це повнораціонний м’ясний корм, яким можна замінити частину вечірньої порції сухого корму, щоб кішка отримувала більше води з їжею.'],
          ['products', [wet]],
        ]
      },
      {
        id: 'when-to-change',
        title: 'Коли корм справді треба змінювати, а коли краще залишити звичний',
        blocks: [
          ['paragraph', 'Здорова кішка може їсти той самий якісний корм роками. Її травлення добре реагує на стабільність. Змінювати раціон варто в п’яти ситуаціях:'],
          ['ordered', [
            '**Кошеня виросло (10-12 місяців):** час поступово переходити з висококалорійного *Kitten* на корм для дорослих, щоб кішка не набирала зайвої ваги.',
            '**Після стерилізації почала зростати вага:** сама операція не вимагає негайної зміни корму (докладніше про це в статті **[Що важливо в перші години після стерилізації]**). Якщо за місяць-два кішка почала набирати вагу, краще перейти на корм із меншим вмістом жиру або зменшити порцію.',
            '**З’явилися проблеми з шерстю чи випорожненнями:** тьмяна шерсть, лупа, часте блювання грудками шерсті або нестабільні випорожнення можуть бути приводом змінити джерело білка й рецептуру, якщо ветеринар виключив паразитів та інфекції.',
            '**Ви переїхали до Іспанії, а звичного корму тут немає:** залиште невеликий запас на перехід, сфотографуйте стару етикетку й підберіть аналог за віком, калорійністю та основним видом м’яса.',
            '**Ветеринар призначив лікувальну дієту:** за сечокам’яної хвороби, проблем із нирками чи харчової алергії вводьте ветеринарний корм за схемою лікаря.',
          ]],
          ['heading', 'Важливий сигнал: можливо, справа не в тому, що корм набрид'],
          ['paragraph', 'Якщо кішка раптом перестала їсти звичні сухі гранули, жує одним боком, випускає шматочки з рота або пускає слину, **не поспішайте замовляти нову пачку**. Часто причина в зубному камені, запаленні ясен чи болю в роті. Якщо кішка відмовляється навіть від звичного корму, спочатку запишіться на огляд до ветеринара.'],
        ]
      },
      {
        id: 'transition',
        title: 'Як поступово перейти на новий корм за 7-10 днів',
        blocks: [
          ['paragraph', 'Різка зміна корму за один день - головна причина діареї, блювання й відмови від їжі. Починайте перехід, поки у вас ще є трохи попереднього корму:'],
          ['bullets', [
            '**Дні 1-2:** 75 % добової норми звичного корму + 25 % норми нового.',
            '**Дні 3-4:** 50 % звичної порції + 50 % нової.',
            '**Дні 5-6:** 25 % звичної порції + 75 % нової.',
            '**Від 7-го дня:** 100 % нового раціону.',
          ]],
          ['paragraph', 'Кожну частку рахуйте від добової порції відповідного корму. Наприклад, половина від 50 г старого і половина від 60 г нового дадуть 25 г + 30 г у мисці. Для кішок із чутливим травленням розтягніть перехід на **10-14 днів**. Якщо випорожнення стали м’якшими, залиште поточне співвідношення ще на пару днів.'],
          ['food-checklist', [
            'Перевірив(-ла) позначку на пакованні: корм повнораціонний (*Alimento completo*) і підходить за віком',
            'Звірив(-ла) добову порцію в грамах із урахуванням вологого корму й ласощів',
            'Обрав(-ла) фасовку: 340 г або 85 г на пробу чи 1,8 кг для звичного раціону',
            'Перевірив(-ла), що попереднього корму вистачить на поступовий перехід за 7-10 днів',
          ]],
          ['quote', '**Щоб не тримати норму в грамах у голові:** збережіть вагу, вік і раціон кішки в **[Кабінеті улюбленця CatManDog]**. Так легше стежити за порцією й повторювати замовлення.'],
        ]
      }
    ]
  }
};

export function catFoodPreview(language) {
  const article = copy[language];
  const unit = language === 'en' ? ['kg', 'g'] : language === 'es' ? ['kg', 'g'] : ['кг', 'г'];
  const sizedProducts = products => products.map(({ grams, ...product }) => ({
    ...product,
    size: grams >= 1000 ? new Intl.NumberFormat(language).format(grams / 1000) + ' ' + unit[0] : grams + ' ' + unit[1]
  }));
  return {
    ...article,
    id: 'choosing-cat-food',
    dateModified: '2026-12-06',
    cover: { src: '/media/journal/persian-at-bowl.webp', alt: article.coverAlt },
    relatedIds: ['cat-water-intake', 'sphynx-food-label'],
    sections: article.sections.map(section => ({
      ...section,
      blocks: section.blocks.map(([kind, value]) => [kind, kind === 'products' ? sizedProducts(value) : value])
    })),
    sources: sources.map(([url, name, ...titles]) => ({
      url, label: name + ' - ' + titles[['ru', 'es', 'uk', 'en'].indexOf(language)]
    }))
  };
}
