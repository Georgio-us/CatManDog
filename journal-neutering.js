import { neuteringRussian } from './journal-neutering-ru.js';

const references = [
  ['AVMA', 'https://avma.org/resources-tools/pet-owners/petcare/spaying-and-neutering',
    ['Возраст плановой операции', 'Edad para la esterilización', 'Вік планової операції', "Age for sterilization"]],
  ['BOE', 'https://www.boe.es/buscar/act.php?id=BOE-A-2023-7936#a26',
    ['Закон Испании 7/2023, статья 26', 'Ley española 7/2023, artículo 26', 'Закон Іспанії 7/2023, стаття 26', "Spanish law 7/2023, article 26"]],
  ['AAHA', 'https://www.aaha.org/resources/2020-aaha-anesthesia-and-monitoring-guidelines-for-dogs-and-cats/phase-2-day-of-anesthesia/step-1-anesthesia-begins-at-home/',
    ['Подготовка к анестезии', 'Preparación para la anestesia', 'Підготовка до анестезії', "Preparation for anesthesia"]],
  ['VCA', 'https://vcahospitals.com/lakeline/know-your-pet/spaying-in-cats',
    ['Стерилизация кошек', 'Esterilización de gatas', 'Стерилізація кішок', "Sterilization of cats"]],
  ['VCA', 'https://vcahospitals.com/know-your-pet/neutering-in-cats',
    ['Кастрация котов', 'Castración de gatos', 'Кастрація котів', "Cat punishment"]],
  ['VCA', 'https://vcahospitals.com/great-lakes/know-your-pet/instrucciones-postoperatorias-en-gatos',
    ['Как устроить первые часы дома', 'Cuidados al volver a casa', 'Як провести перші години вдома', "Care when returning home"]],
  ['VCA', 'https://vcahospitals.com/know-your-pet/nutrition-feeding-guidelines-for-cats',
    ['Рацион по возрасту', 'Alimentación según la edad', 'Харчування за віком', "Age-specific feeding"]]
];

const copy = {
  ru: {
    ...neuteringRussian,
    section: 'Здоровье',
    title: 'Стерилизация кошек и кастрация котов',
    summary: 'Когда записываться, чем отличаются операции, сколько закладывать на визит и что уточнить перед выпиской',
    coverAlt: 'Полосатая кошка отдыхает дома в послеоперационной попоне'
  },
  en: {
    section: "Health",
    title: "Spaying and neutering cats in Valencia",
    summary: "When to book, what the procedures involve, how to compare quotes and what to ask before going home",
    intro: "Your kitten is five months old. One clinic quotes a price, and the next quotes almost twice as much. What does each fee cover? Here’s how to compare the two and prepare for the appointment.",
    coverAlt: "Cat resting at home in a recovery suit",
    sections: [
      {
        id: 'timing', title: "When to make an appointment",
        subsections: [
          { title: "For kittens", paragraphs: [
            "Discuss the procedure during an early visit so you have time to pick a date. The American Veterinary Medical Association supports neutering cats by about five months of age if they will not be bred. In Spain, Article 26 of Law 7/2023 requires surgical sterilisation before six months, except for cats registered for breeding in the name of a registered breeder. Your vet will assess whether your kitten is ready for surgery.",
            "When booking, tell the clinic your kitten’s age, any recent illness and current medication. If you don’t know the exact date of birth, say so. Bring the health booklet and any vaccination or treatment records."
          ] },
          { title: "If your cat is already in heat or is an adult", paragraphs: [
            "If your cat starts calling at night, rubbing against furniture or holding her tail to one side before the appointment, call the clinic. Tell them when the signs began and whether she may have been with an unneutered male. The clinic will advise on timing. In the meantime, keep her indoors and away from unneutered males.",
            "You can also book a consultation for an adult cat. Bring any previous anaesthetic records. If you don’t know your cat’s history, an examination will help the team decide which tests are needed."
          ] }
        ]
      },
      {
        id: 'procedure', title: "How do the procedures differ for female and male cats?",
        paragraphs: [
          "In female cats, the surgeon removes the ovaries or both the ovaries and uterus, usually through the abdominal wall. In a routine male castration, the surgeon removes the testicles through small incisions in the scrotum. An undescended testicle can change the surgical approach and the extent of the procedure. The clinic can adjust the quote after examining your cat.",
          "Ask where the incision will be, what protection your cat will need at home and whether you’ll need to return to have external stitches removed."
        ]
      },
      {
        id: 'cost', title: "How much it costs in Valencia",
        paragraphs: [
          "Two clinics advertised promotional rates of €89 to €95 for male cats and €145 to €155 for female cats. Our team paid €230 to have our female cat spayed at Clínica Veterinaria Pérez-Muchkin. Check the current fee when you book. Your final bill may exceed €230.",
          "Spaying is usually more extensive and tends to cost more. Ask whether the fee includes the consultation, preoperative tests, anaesthesia and monitoring, medication for home and a follow-up visit. Additional tests or more complex surgery may increase the price. If you see a promotion, ask for a final quote for your cat.",
          "Compare the quotes line by line. If one clinic bills blood tests separately, add that fee before comparing totals. Ask whether stitch removal is included if needed. Promotions may have a weight limit. Ausiàs March specifies that its published prices apply to animals weighing up to 5 kg."
        ],
        links: [{ label: "Veterinary clinics in Valencia", href: '/#/useful/clinics' }]
      },
      {
        id: 'preparation', title: "What to bring and what to write down",
        subsections: [
          { title: "The night before and the journey to the clinic", paragraphs: [
            "Ask for written instructions about when your cat must stop eating and drinking and what to do about regular medication. Leave them where the person feeding your cat in the morning will see them. Tell the team before surgery if your cat ate outside the permitted hours or has already taken medication.",
            "Bring the health booklet and a carrier large enough for your cat to lie down and turn around comfortably. Check the door or zips in advance. Add a clean absorbent liner and secure the carrier in the car. Before leaving home, prepare a quiet resting place at floor level."
          ] },
          { title: "When you collect your cat", paragraphs: [
            "Ask for written instructions for that afternoon. Send a photo of the discharge notes to anyone else looking after your cat. Save the number to call when the clinic is closed."
          ] }
        ]
      },
      {
        id: 'recovery', title: "The first afternoon at home",
        paragraphs: [
          "Set the carrier on the floor in a quiet room and let your cat come out when ready. Your cat may be sleepy and unsteady for the first few hours. Keep water and a litter tray nearby. Offer a small portion of food at the time specified by the clinic.",
          "The next day, check whether your cat is more alert, walks more steadily and is starting to eat. Contact the clinic if recovery does not follow the discharge instructions.",
          "If your cat has trouble breathing, becomes unresponsive or bleeds heavily, seek emergency veterinary care. Call the clinic immediately if the wound opens, swelling increases or your cat vomits repeatedly.",
          "Stick with your cat’s usual food on the day of surgery. Neutered kittens are still growing and need food suited to their age. Once an adult cat has recovered, monitor weight and adjust portions if needed. Decisions about longer-term changes can wait."
        ],
        links: [{ label: "How to choose your cat's food and when to change it", articleId: 'choosing-cat-food' }]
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
  ru: { title: copy.ru.title, description: copy.ru.summary },
  en: { title: "Sterilization of cats in Valencia: age, prices and preparation",
    description: "When to make an appointment, how to compare budgets in Valencia and what to aim for before discharge." },
  es: { title: 'Esterilización de gatos en València: edad, precios y preparación',
    description: 'Cuándo pedir cita, cómo comparar presupuestos en València y qué apuntar antes del alta.' },
  uk: { title: 'Стерилізація кішок у Валенсії: вік, ціни й підготовка',
    description: 'Коли записати кішку чи кота, як порівняти кошториси клінік Валенсії та що записати під час виписки.' }
};

const recoveryLabels = {
  ru: 'Уход и питание после стерилизации: первые 14 дней дома',
  en: "Care and feeding after sterilization: the first 14 days",
  es: 'Cuidados y alimentación tras la esterilización: los primeros 14 días',
  uk: 'Догляд і харчування після стерилізації: перші 14 днів удома'
};

export function neuteringPreview(language) {
  const article = copy[language];
  return {
    ...article,
    id: 'cat-neutering',
    dateModified: '2026-12-06',
    seo: neuteringSeo[language],
    cover: { src: '/media/journal/cat-recovery.webp', alt: article.coverAlt },
    relatedIds: ['cat-neutering-recovery', 'choosing-cat-food'],
    sections: article.sections.map(section => section.id === 'recovery' ? {
      ...section,
      links: [{ articleId: 'cat-neutering-recovery', label: recoveryLabels[language] }, ...(section.links ?? [])]
    } : section),
    sources: language === 'ru' ? neuteringRussian.sources : references.map(([organization, url, labels]) => ({
      url, label: organization + ' - ' + labels[['ru', 'es', 'uk', 'en'].indexOf(language)]
    }))
  };
}
