const ru = {
  '/catalogo/perros/cuidado': ['Уход за собаками', 'Для купания выберите мягкий шампунь для щенков или шампунь с кондиционером. Спрей поможет распутать шерсть перед расчёсыванием, а пенка со щёточкой - вымыть лапы после прогулки.'],
  '/catalogo': ['Каталог товаров для кошек и собак', 'Корм, наполнители, игрушки и аксессуары. Сравните марки и фасовки и закажите доставку по Валенсии или Испании'],
  '/catalogo/gatos/pienso-seco': ['Сухой корм для кошек', 'Сухой корм для котят, взрослых и стерилизованных кошек. Сравните составы и вес упаковок. Доставка по Валенсии и всей Испании.'],
  '/catalogo/gatos/comida-humeda': ['Влажный корм для кошек', 'Паштеты, кусочки в соусе и в желе для кошек. Сравните размер порции и назначение корма. Доставка по Валенсии и всей Испании.'],
  '/catalogo/gatos/premios': ['Лакомства для кошек', 'Кремовые лакомства, хрустящие кусочки и сублимированные снеки для кошек. Сравните состав и фасовки Churu, Catit Creamy и Kit Cat.'],
  '/catalogo/gatos/arena': ['Наполнители для кошек', 'Комкующиеся, впитывающие и растительные наполнители для кошек. Сравните материал и объём упаковки, посмотрите варианты доставки по Валенсии.'],
  '/catalogo/gatos/areneros': ['Лотки для кошек', 'Открытые, закрытые и автоматические лотки для кошек, лопатки и вкладыши. Сверьте размеры, высоту входа и доступность модели.'],
  '/catalogo/perros/pienso-seco': ['Сухой корм для собак', 'Сухой корм для щенков и взрослых собак разных размеров. Сравните рецептуры, фасовки и цены. Доставка по Валенсии и всей Испании.'],
  '/catalogo/perros/premios': ['Лакомства для собак', 'Кремовые и жевательные лакомства для собак. Сравните состав, вкус и размер порции'],
  '/selecciones/gatos': ['Подборка для кошек', 'Корм, лакомства, поилки и аксессуары CatManDog для повседневного ухода за кошкой'],
  '/selecciones/perros': ['Подборка для собак', 'Корм для щенков и взрослых собак, жевательные лакомства и игрушки CatManDog'],
  '/revista': ['Журнал о питомцах', 'Практические советы о доме, играх и поездках с кошками и собаками'],
  '/recogida': ['Самовывоз в Валенсии', 'Товары CatManDog в наличии для самовывоза в Валенсии']
};

const uk = {
  '/catalogo/perros/cuidado': ['Догляд за собаками', 'Для купання виберіть м’який шампунь для цуценят або шампунь із кондиціонером. Спрей допоможе розплутати шерсть перед розчісуванням, а пінка зі щіточкою - вимити лапи після прогулянки.'],
  '/catalogo': ['Каталог товарів для котів і собак', 'Корм, наповнювачі, іграшки та аксесуари. Порівняйте бренди й фасування та замовте доставку по Валенсії або Іспанії'],
  '/catalogo/gatos/pienso-seco': ['Сухий корм для котів', 'Сухий корм для кошенят, дорослих і стерилізованих котів. Порівняйте склад і вагу упаковки. Доставка у Валенсії та по всій Іспанії.'],
  '/catalogo/gatos/comida-humeda': ['Вологий корм для котів', 'Паштети, шматочки в соусі та в желе для котів. Порівняйте розмір порції та призначення корму. Доставка у Валенсії та по всій Іспанії.'],
  '/catalogo/gatos/premios': ['Ласощі для котів', 'Кремові ласощі, хрусткі шматочки та сублімовані снеки для котів. Порівняйте склад і фасування Churu, Catit Creamy та Kit Cat.'],
  '/catalogo/gatos/arena': ['Наповнювачі для котів', 'Грудкувальні, поглинальні та рослинні наповнювачі для котів. Порівняйте матеріал і об’єм упаковки та перегляньте варіанти доставки у Валенсії.'],
  '/catalogo/gatos/areneros': ['Лотки для котів', 'Відкриті, закриті й автоматичні лотки для котів, совки та вкладиші. Звірте розміри, висоту входу й доступність моделі.'],
  '/catalogo/perros/pienso-seco': ['Сухий корм для собак', 'Сухий корм для цуценят і дорослих собак різних розмірів. Порівняйте рецептури, фасування й ціни. Доставка у Валенсії та по всій Іспанії.'],
  '/catalogo/perros/premios': ['Ласощі для собак', 'Кремові та жувальні ласощі для собак. Порівняйте склад, смак і розмір порції'],
  '/selecciones/gatos': ['Добірка для котів', 'Корм, ласощі, поїлки та аксесуари CatManDog для щоденного догляду за котом'],
  '/selecciones/perros': ['Добірка для собак', 'Корм для цуценят і дорослих собак, жувальні ласощі та іграшки CatManDog'],
  '/revista': ['Журнал про улюбленців', 'Практичні поради про дім, ігри й подорожі з котами та собаками'],
  '/recogida': ['Самовивіз у Валенсії', 'Товари CatManDog у наявності для самовивозу у Валенсії']
};

const es = {
  '/catalogo': ['Catálogo para gatos y perros', 'Compara comida, arena y accesorios para gatos y perros. Envíos a València y toda España']
};

export const storefrontPageCopy = (path, language) => ({ es, ru, uk, en })[language]?.[path];

const en = {
  '/catalogo': ['Cat and dog supplies', 'Compare food, treats, litter and accessories for cats and dogs. Delivery in Valencia and across Spain.'],
  '/catalogo/perros/cuidado': ['Dog grooming', 'Shampoos, detangling sprays and paw care for puppies and adult dogs.'],
  '/catalogo/gatos/pienso-seco': ['Dry cat food', 'Choose dry food for kittens, adults and sterilised cats. Compare ingredients and pack sizes.'],
  '/catalogo/gatos/comida-humeda': ['Wet cat food', 'Compare pâtés, chunks in gravy and jelly for kittens and adult cats.'],
  '/catalogo/gatos/premios': ['Cat treats', 'Choose from creamy treats, crunchy bites and freeze-dried snacks.'],
  '/catalogo/gatos/arena': ['Cat litter', 'Compare clumping, plant-based and absorbent cat litter by material and pack size.'],
  '/catalogo/gatos/areneros': ['Litter trays', 'Compare open, covered and top-entry litter trays for your cat.'],
  '/catalogo/perros/pienso-seco': ['Dry dog food', 'Compare dry food for puppies, adults and senior dogs by breed size, recipe and bag size.'],
  '/catalogo/perros/premios': ['Dog treats', 'Find rewards for training, natural chews and creamy treats for dogs.'],
  '/selecciones/gatos': ['Cat essentials', 'Shop our selection of food, litter, toys and accessories for cats.'],
  '/selecciones/perros': ['Dog essentials', 'Shop our selection of food, treats, toys and accessories for dogs.'],
  '/recogida': ['Collection in Valencia', 'Shop products available for local collection in Valencia.'],
  '/revista': ['Pet journal', 'Practical guides to feeding, caring for and travelling with cats and dogs.']
};
