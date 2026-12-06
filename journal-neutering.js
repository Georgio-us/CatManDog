const references = [
  ['AVMA', 'https://avma.org/resources-tools/pet-owners/petcare/spaying-and-neutering',
    ['Возраст плановой операции', 'Edad para la esterilización', 'Вік планової операції']],
  ['BOE', 'https://www.boe.es/buscar/act.php?id=BOE-A-2023-7936#a26',
    ['Закон Испании 7/2023, статья 26', 'Ley española 7/2023, artículo 26', 'Закон Іспанії 7/2023, стаття 26']],
  ['AAHA', 'https://www.aaha.org/resources/2020-aaha-anesthesia-and-monitoring-guidelines-for-dogs-and-cats/phase-2-day-of-anesthesia/step-1-anesthesia-begins-at-home/',
    ['Подготовка к анестезии', 'Preparación para la anestesia', 'Підготовка до анестезії']],
  ['VCA', 'https://vcahospitals.com/lakeline/know-your-pet/spaying-in-cats',
    ['Стерилизация кошек', 'Esterilización de gatas', 'Стерилізація кішок']],
  ['VCA', 'https://vcahospitals.com/know-your-pet/neutering-in-cats',
    ['Кастрация котов', 'Castración de gatos', 'Кастрація котів']],
  ['VCA', 'https://vcahospitals.com/great-lakes/know-your-pet/instrucciones-postoperatorias-en-gatos',
    ['Как устроить первые часы дома', 'Cuidados al volver a casa', 'Як провести перші години вдома']],
  ['VCA', 'https://vcahospitals.com/know-your-pet/nutrition-feeding-guidelines-for-cats',
    ['Рацион по возрасту', 'Alimentación según la edad', 'Харчування за віком']]
];

const copy = {
  ru: {
    section: 'Здоровье',
    title: 'Стерилизация кошек и кастрация котов в Валенсии',
    summary: 'Когда записываться, чем отличаются операции, сколько закладывать на визит и что уточнить перед выпиской',
    intro: 'Кошке пять месяцев, вы звоните в клинику и получаете цену. Через час в другой клинике называют сумму почти вдвое выше. Вместе с ценой попросите перечислить, что входит в смету. А если кошка уже начала звать кота или питомец взрослый, скажите об этом при записи. От этих деталей зависит, как пройдёт день операции.',
    coverAlt: 'Полосатая кошка отдыхает дома в послеоперационной попоне',
    sections: [
      {
        id: 'timing', title: 'Когда записываться на операцию',
        subsections: [
          { title: 'Котёнок ещё маленький', paragraphs: [
            'Поднимите вопрос на одном из первых приёмов с котёнком, пока есть время выбрать день. Американская ветеринарная ассоциация поддерживает операцию к пяти месяцам для кошек и котов, которых не планируют использовать в разведении. В Испании статья 26 закона 7/2023 предусматривает хирургическую стерилизацию до шести месяцев, за исключением зарегистрированных племенных животных у зарегистрированных заводчиков. Готовность к операции врач оценивает на осмотре.',
            'При записи назовите возраст и расскажите, чем котёнок болел недавно и какие лекарства получает. Если точная дата рождения неизвестна, так и скажите. Возьмите на приём ветпаспорт и записи о прошлых прививках и лечении, если они есть.'
          ] },
          { title: 'Течка уже началась или питомец взрослый', paragraphs: [
            'Кошка может впервые начать громко мяукать по ночам, тереться о мебель и отводить хвост в сторону. Если это случилось до назначенной операции, позвоните в клинику. Скажите, когда начались признаки и могла ли кошка встретиться с некастрированным котом. Срок операции решат после разговора и осмотра. До визита держите кошку дома отдельно от некастрированных котов.',
            'Взрослого кота или кошку тоже можно записать на осмотр. Если питомец уже переносил наркоз, принесите выписку. Если о прошлом животного мало что известно, врач решит, какой осмотр и какие анализы нужны до операции.'
          ] }
        ]
      },
      {
        id: 'procedure', title: 'Чем отличаются операции у кошки и кота',
        paragraphs: [
          'У кошки хирург удаляет яичники, а при другой технике - яичники и матку. Для этого обычно нужен доступ через брюшную стенку. При обычной кастрации кота семенники удаляют через небольшие разрезы на мошонке. Если семенник не опустился, доступ и объём операции могут измениться. Это одна из причин, по которым цену для конкретного кота уточняют после осмотра.',
          'Перед операцией попросите показать, где будет разрез. Так проще понять, какая защита подойдёт после выписки и придётся ли возвращаться для снятия наружных швов.'
        ]
      },
      {
        id: 'cost', title: 'Сколько стоит операция в Валенсии',
        paragraphs: [
          'В объявлениях двух клиник указаны акционные цены от 89 до 95 € за кастрацию кота и от 145 до 155 € за стерилизацию кошки. В нашем случае стерилизация кошки в Clínica Veterinaria Pérez-Muchkin обошлась в 230 €. Это личный опыт команды CatManDog. Актуальный тариф клиники лучше спросить при записи. Итог может быть выше 230 €.',
          'У кошки операция обычно обширнее, поэтому смета часто выше. Когда сравниваете предложения, уточните, входят ли в стоимость предоперационный осмотр и анализы, анестезия и наблюдение, обезболивание домой и контрольный визит. Дополнительные обследования или более сложная операция тоже меняют сумму. Если в объявлении указана акционная цена, попросите клинику прислать итоговую смету именно для вашего питомца.',
          'Сравнивайте сметы по одинаковым пунктам. Если одна клиника считает анализы отдельно, а другая включает их в пакет, сложите суммы до записи. Спросите также, входит ли повторный визит, если потребуется снять швы. Условия акции могут зависеть от веса питомца: у Ausiàs March опубликованные цены указаны для животных до 5 кг.'
        ],
        links: [{ label: 'Ветеринарные клиники Валенсии', href: '/#/useful/clinics' }]
      },
      {
        id: 'preparation', title: 'Что взять в клинику и уточнить перед выпиской',
        subsections: [
          { title: 'Накануне и в дороге', paragraphs: [
            'Попросите клинику написать, до какого времени можно давать еду и воду и что делать с обычными лекарствами. Запишите часы так, чтобы их видел и тот, кто кормит кошку утром. Если питомец добрался до еды или уже получил лекарство, скажите об этом врачу до вмешательства.',
            'Возьмите ветпаспорт и переноску, в которой питомец может удобно лечь и развернуться. Заранее проверьте, как закрываются дверца или молнии. Положите на дно чистую впитывающую подстилку и зафиксируйте переноску в машине. Дома подготовьте тихое место на полу, чтобы по возвращении не пришлось устраивать его с сонной кошкой на руках.'
          ] },
          { title: 'Когда забираете питомца', paragraphs: [
            'Попросите записать указания на первый вечер. Если вы забираете кошку утром, а вечером за ней будет смотреть кто-то другой, отправьте ему фото выписки. Проверьте, что у вас есть номер, по которому ответят после закрытия клиники.'
          ] }
        ]
      },
      {
        id: 'recovery', title: 'Первый вечер дома',
        paragraphs: [
          'Поставьте переноску на пол в тихой комнате и дайте кошке выйти самой. В первые часы она может быть сонной и двигаться менее уверенно. Держите воду и лоток в пределах нескольких шагов. Первую небольшую порцию привычного корма предложите в то время, которое указала клиника. Надетая при выписке попона или воротник должны закрывать доступ к разрезу.',
          'К следующему дню кошка обычно понемногу оживает. Смотрите, стала ли она бодрее, увереннее ли ходит и возвращается ли интерес к еде. Если сонливость не проходит или кошке становится хуже, позвоните в клинику. Держите её подальше от высоких полок и активных игр на тот срок, который вам назвали при выписке.',
          'Если дыхание затруднено, кошка перестала реагировать или началось сильное кровотечение, езжайте в круглосуточную ветклинику. При повторной рвоте, нарастающем отёке или разошедшихся краях разреза сразу свяжитесь с клиникой.',
          'В день операции оставьте привычный корм. Котёнок после стерилизации продолжает расти и по-прежнему нуждается в рационе для роста. У взрослой кошки после восстановления имеет смысл следить за весом и при необходимости пересмотреть порцию. Смену повседневного корма можно обсудить отдельно.'
        ],
        links: [{ label: 'Как выбрать корм для кошки и когда его менять', articleId: 'choosing-cat-food' }]
      }
    ]
  },
  es: {
    section: 'Salud',
    title: 'Esterilización de gatas y castración de gatos en València',
    summary: 'Cuándo pedir cita, en qué se diferencian las operaciones, cómo comparar precios y qué preguntar antes del alta',
    intro: 'Tu gata tiene cinco meses. Llamas a una clínica y te dan un precio. En la siguiente te piden casi el doble. Antes de decidir, pide que te detallen qué cubre cada presupuesto. Si tu gata ya ha empezado el celo o acabas de adoptar a un gato adulto, cuéntalo al pedir cita. Son detalles que cambian cómo se prepara la visita.',
    coverAlt: 'Gata atigrada descansando en casa con un body posoperatorio',
    sections: [
      {
        id: 'timing', title: 'Cuándo pedir cita',
        subsections: [
          { title: 'Si aún es un gatito', paragraphs: [
            'Habla de la operación en una de las primeras visitas para tener tiempo de elegir fecha. La asociación veterinaria estadounidense AVMA apoya la esterilización hacia los cinco meses para gatos que no vayan a criar. En España, el artículo 26 de la Ley 7/2023 establece la esterilización quirúrgica antes de los seis meses, salvo para los gatos inscritos como reproductores a nombre de un criador registrado. En la consulta valorarán si tu gatito está en condiciones de operarse.',
            'Al pedir cita, indica la edad, si ha estado enfermo hace poco y qué medicación toma. Si no sabes en qué fecha nació, basta con decirlo. Lleva la cartilla y los informes de vacunación o tratamientos que tengas.'
          ] },
          { title: 'Si ya ha empezado el celo o el gato es adulto', paragraphs: [
            'Si la gata empieza a maullar de noche, a frotarse contra los muebles y a apartar la cola antes de la fecha prevista, llama a la clínica. Explica cuándo empezaron los síntomas y si pudo estar con un macho sin castrar. La clínica valorará cuándo operar. Mientras tanto, mantenla en casa separada de machos sin castrar.',
            'También puedes pedir una consulta para un gato adulto. Si ya pasó por una anestesia, lleva el informe. Si no conoces su historial, la exploración ayudará al equipo a decidir qué pruebas hacen falta.'
          ] }
        ]
      },
      {
        id: 'procedure', title: 'Cómo es la intervención en una gata y en un gato',
        paragraphs: [
          'En la gata se extirpan los ovarios o, según la técnica, los ovarios y el útero. Habitualmente se accede a través de la pared abdominal. En una castración habitual del macho se retiran los testículos mediante pequeñas incisiones en el escroto. Si uno no ha descendido, el acceso y el alcance de la intervención pueden cambiar. Por eso el presupuesto de ese gato se ajusta después de explorarlo.',
          'Pregunta dónde quedará la incisión. Así sabrás qué protección necesita al volver a casa y si tendrás que regresar para retirar puntos externos.'
        ]
      },
      {
        id: 'cost', title: 'Cuánto cuesta en València',
        paragraphs: [
          'Las campañas publicadas por dos clínicas anuncian entre 89 y 95 € para un gato y entre 145 y 155 € para una gata. En nuestro caso, esterilizar a nuestra gata en la Clínica Veterinaria Pérez-Muchkin nos costó 230 €. Es una experiencia del equipo de CatManDog. Consulta la tarifa actual al pedir cita. El importe final puede superar los 230 €.',
          'La intervención de una gata suele ser más amplia y el presupuesto suele ser mayor. Antes de comparar, pregunta si el importe incluye la consulta y las pruebas previas, la anestesia y la monitorización, la medicación para casa y la revisión. Las pruebas adicionales o una cirugía más compleja también pueden subir el coste. Si has visto una oferta, pide un presupuesto final para tu animal.',
          'Compara los presupuestos partida por partida. Si una clínica cobra la analítica aparte y la otra la incluye, suma esos importes antes de reservar. Pregunta también si la retirada de puntos está incluida, en caso de que haga falta. Las campañas pueden tener un límite de peso: Ausiàs March indica que sus precios se aplican a animales de hasta 5 kg.'
        ],
        links: [{ label: 'Clínicas veterinarias en València', href: '/#/useful/clinics' }]
      },
      {
        id: 'preparation', title: 'Qué llevar y qué anotar al recogerlo',
        subsections: [
          { title: 'La víspera y el trayecto', paragraphs: [
            'Pide por escrito hasta qué hora puede comer o beber y qué hacer con su medicación habitual. Deja las instrucciones a mano para quien le dé de comer por la mañana. Si come fuera del horario indicado o ya ha tomado un medicamento, avisa al equipo antes de la intervención.',
            'Lleva la cartilla y un transportín en el que pueda tumbarse y darse la vuelta con comodidad. Comprueba con tiempo que la puerta o las cremalleras cierran bien. Coloca una base absorbente limpia y fija el transportín en el coche. Prepara en casa un rincón tranquilo a ras de suelo antes de salir.'
          ] },
          { title: 'Al recoger a tu gato', paragraphs: [
            'Pide que te dejen por escrito las indicaciones para esa tarde. Si otra persona se queda con el gato, envíale una foto del informe de alta. Guarda también el número al que puedes llamar cuando cierre la clínica.'
          ] }
        ]
      },
      {
        id: 'recovery', title: 'La primera tarde en casa',
        paragraphs: [
          'Deja el transportín en el suelo de una habitación tranquila y permite que salga por sí solo. Es posible que durante las primeras horas esté somnoliento y camine con menos seguridad. Deja el agua y la bandeja cerca. Ofrécele una pequeña porción de su comida habitual a la hora indicada al alta. Comprueba que con el body o el collar no llega a la incisión.',
          'Al día siguiente suele estar más despejada. Fíjate en si responde mejor, camina con más seguridad y recupera el interés por la comida. Si el sueño no remite o empeora, llama a la clínica. Mantén fuera de su alcance los sitios altos y aplaza los juegos activos durante el tiempo que te indicaron al alta.',
          'Si le cuesta respirar, deja de responder o sangra abundantemente, acude a urgencias veterinarias. Si la herida se abre, aumenta la hinchazón o vomita varias veces, llama de inmediato a la clínica.',
          'Mantén su comida habitual el día de la operación. Un gatito esterilizado sigue creciendo y necesita un alimento para esa etapa. En un adulto, cuando se recupere, conviene vigilar el peso y ajustar la ración si hace falta. La elección de su dieta diaria puede esperar.'
        ],
        links: [{ label: 'Cómo elegir la comida de tu gato y cuándo cambiarla', articleId: 'choosing-cat-food' }]
      }
    ]
  },
  uk: {
    section: 'Здоров’я',
    title: 'Стерилізація кішок і кастрація котів у Валенсії',
    summary: 'Коли записатися, чим різняться операції, як порівняти ціни і що уточнити під час виписки',
    intro: 'Кішці п’ять місяців. Телефонуєте в клініку, а в наступній називають майже вдвічі більшу суму. Попросіть обидві клініки перелічити, що входить у кошторис. Якщо в кішки вже почалася тічка або ви взяли дорослого кота, скажіть про це під час запису. Від цих деталей залежить підготовка до візиту.',
    coverAlt: 'Смугаста кішка відпочиває вдома в післяопераційній попоні',
    sections: [
      {
        id: 'timing', title: 'Коли записуватися на операцію',
        subsections: [
          { title: 'Якщо кошеня ще мале', paragraphs: [
            'Обговоріть операцію на одному з перших прийомів, поки є час обрати день. Американська ветеринарна асоціація підтримує операцію до п’яти місяців у котів і кішок, яких не планують використовувати для розведення. В Іспанії стаття 26 закону 7/2023 передбачає хірургічну стерилізацію до шести місяців, окрім племінних тварин, зареєстрованих на ім’я зареєстрованого заводчика. Готовність кошеняти до операції лікар оцінить під час огляду.',
            'Під час запису назвіть вік, розкажіть про нещодавні хвороби й ліки. Якщо точна дата народження невідома, скажіть про це. Візьміть ветпаспорт і наявні записи про щеплення або лікування.'
          ] },
          { title: 'Якщо тічка вже почалася або тварина доросла', paragraphs: [
            'Кішка може почати голосно нявкати вночі, тертися об меблі й відводити хвіст убік. Якщо це сталося до запланованої операції, зателефонуйте в клініку. Скажіть, коли з’явилися ознаки й чи могла кішка зустрітися з некастрованим котом. У клініці підкажуть, коли оперувати. До візиту тримайте кішку вдома окремо від некастрованих котів.',
            'Дорослого кота чи кішку також можна записати на огляд. Якщо раніше вже була анестезія, візьміть виписку. Якщо історія тварини невідома, лікар після огляду визначить, які обстеження потрібні.'
          ] }
        ]
      },
      {
        id: 'procedure', title: 'Чим різняться операції в кішки й кота',
        paragraphs: [
          'У кішки видаляють яєчники або, залежно від техніки, яєчники й матку. Зазвичай доступ проходить через черевну стінку. Під час звичайної кастрації кота сім’яники видаляють через невеликі розрізи на мошонці. Якщо один сім’яник не опустився, обсяг втручання може змінитися. У такому випадку кошторис уточнюють після огляду.',
          'Запитайте, де буде розріз. Так простіше зрозуміти, який захист знадобиться після виписки та чи потрібно повертатися для зняття зовнішніх швів.'
        ]
      },
      {
        id: 'cost', title: 'Скільки коштує операція у Валенсії',
        paragraphs: [
          'В оголошеннях двох клінік зазначені акційні ціни від 89 до 95 € за кастрацію кота й від 145 до 155 € за стерилізацію кішки. Нам стерилізація кішки в Clínica Veterinaria Pérez-Muchkin обійшлася в 230 €. Це особистий досвід команди CatManDog. Актуальну ціну запитайте під час запису. Остаточна сума може бути вищою за 230 €.',
          'У кішки операція зазвичай об’ємніша, тому кошторис часто вищий. Уточніть, чи входять у ціну огляд і аналізи, анестезія та спостереження, знеболення додому й контрольний прийом. Додаткові обстеження або складніша операція теж можуть змінити суму. Якщо знайшли акцію, попросіть остаточний кошторис для вашої тварини.',
          'Порівняйте кошториси за однаковими пунктами. Якщо одна клініка рахує аналізи окремо, а інша включає їх у пакет, складіть суми до запису. Також запитайте, чи входить у ціну зняття швів, якщо воно знадобиться. Акції можуть мати обмеження за вагою: Ausiàs March вказує, що опубліковані ціни діють для тварин до 5 кг.'
        ],
        links: [{ label: 'Ветеринарні клініки Валенсії', href: '/#/useful/clinics' }]
      },
      {
        id: 'preparation', title: 'Що взяти в клініку й записати під час виписки',
        subsections: [
          { title: 'Напередодні й у дорозі', paragraphs: [
            'Попросіть клініку письмово вказати, до котрої години можна давати їжу й воду та що робити зі звичними ліками. Залиште вказівки там, де їх побачить той, хто годує кішку вранці. Якщо тварина поїла або вже отримала ліки, повідомте про це до втручання.',
            'Візьміть ветпаспорт і переноску, в якій тварина може зручно лягти й розвернутися. Заздалегідь перевірте дверцята або блискавки. Покладіть чисту поглинальну підстилку й зафіксуйте переноску в машині. Ще до поїздки підготуйте тихе місце на підлозі вдома.'
          ] },
          { title: 'Коли забираєте тварину', paragraphs: [
            'Попросіть записати вказівки на перший вечір. Якщо за кішкою доглядатиме хтось інший, надішліть йому фото виписки. Збережіть номер, за яким можна зателефонувати після закриття клініки.'
          ] }
        ]
      },
      {
        id: 'recovery', title: 'Перший вечір удома',
        paragraphs: [
          'Поставте переноску на підлогу в тихій кімнаті й дайте кішці вийти самій. У перші години вона може бути сонною й невпевнено ходити. Поставте воду й лоток у межах кількох кроків. Невелику порцію звичної їжі запропонуйте в час, вказаний під час виписки. Попона або комір мають закривати доступ до розрізу.',
          'Наступного дня кішка зазвичай потроху стає бадьорішою. Подивіться, чи впевненіше вона ходить і чи повертається інтерес до їжі. Якщо сонливість не минає або кішці гіршає, зателефонуйте в клініку. Обмежте доступ до високих полиць і відкладіть активні ігри на строк, який вам назвали під час виписки.',
          'Якщо кішці важко дихати, вона перестала реагувати або почалася сильна кровотеча, їдьте до цілодобової ветклініки. Якщо розріз розходиться, набряк зростає або кішку блює кілька разів, негайно зателефонуйте в клініку.',
          'У день операції залиште звичний корм. Стерилізоване кошеня продовжує рости й потребує раціону для росту. Після відновлення дорослої кішки варто стежити за вагою й за потреби переглянути порцію. Вибір щоденного корму можна обговорити окремо.'
        ],
        links: [{ label: 'Як обрати корм для кішки й коли його міняти', articleId: 'choosing-cat-food' }]
      }
    ]
  }
};

export const neuteringSeo = {
  ru: { title: 'Стерилизация кошек в Валенсии: возраст, цены и подготовка',
    description: 'Когда записать кошку или кота, как сравнить сметы клиник в Валенсии и что уточнить перед выпиской.' },
  es: { title: 'Esterilización de gatos en València: edad, precios y preparación',
    description: 'Cuándo pedir cita, cómo comparar presupuestos en València y qué apuntar antes del alta.' },
  uk: { title: 'Стерилізація кішок у Валенсії: вік, ціни й підготовка',
    description: 'Коли записати кішку чи кота, як порівняти кошториси клінік Валенсії та що записати під час виписки.' }
};

export function neuteringPreview(language) {
  const article = copy[language];
  return {
    ...article,
    id: 'cat-neutering',
    dateModified: '2026-12-06',
    seo: neuteringSeo[language],
    cover: { src: '/media/journal/cat-recovery.webp', alt: article.coverAlt },
    relatedIds: ['choosing-cat-food'],
    sources: references.map(([organization, url, labels]) => ({
      url, label: organization + ' - ' + labels[['ru', 'es', 'uk'].indexOf(language)]
    }))
  };
}
