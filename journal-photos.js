const imageRoot = 'https://img.catmandog.es/assets/journal/editorial-v2';

const photos = {
  home: {
    cover: {
      file: 'cat-dog-calm-living-room',
      es: 'Un gato descansa en el sofá y un perro marrón en su cama',
      ru: 'Кошка отдыхает на диване, а коричневая собака лежит на своём коврике',
      uk: 'Кіт відпочиває на дивані, а коричневий собака лежить на своєму килимку'
    },
    section: {
      id: 'resources',
      file: 'cat-dog-own-rest-spots',
      es: ['Un gato tricolor en un banco y un perro atigrado en su cama', 'Cada animal puede descansar en su propio lugar'],
      ru: ['Трёхцветная кошка на скамье и тигровая собака на лежанке', 'У каждого животного есть своё место для отдыха'],
      uk: ['Триколірна кішка на лаві й тигровий собака на лежанці', 'У кожної тварини є своє місце для відпочинку']
    }
  },
  play: {
    cover: {
      file: 'cat-pounces-on-wand',
      es: 'Un gato pelirrojo y blanco atrapa con las patas una pluma de juguete',
      ru: 'Рыже-белая кошка ловит лапами перо на игровой удочке',
      uk: 'Рудо-білий кіт ловить лапами пір’я на ігровій вудочці'
    },
    section: {
      id: 'games',
      file: 'cat-bats-a-ball',
      es: ['Un gato blanco y negro sale de una caja y golpea una pelota con la pata', 'Haz rodar la pelota junto a la caja y deja que el gato elija cuándo salir'],
      ru: ['Чёрно-белая кошка высовывается из коробки и толкает мячик лапой', 'Прокатите мячик мимо коробки и дайте кошке самой выбрать момент для броска'],
      uk: ['Чорно-білий кіт визирає з коробки й штовхає м’ячик лапою', 'Прокотіть м’ячик повз коробку й дайте котові самому вибрати момент для стрибка']
    }
  },
  travel: {
    cover: {
      file: 'dog-ready-for-trip',
      es: 'Un perro junto a una bolsa de viaje con una correa encima',
      ru: 'Собака рядом с дорожной сумкой, на которой лежит поводок',
      uk: 'Собака поруч із дорожньою сумкою, на якій лежить повідець'
    },
    section: {
      id: 'bag',
      file: 'cat-travel-kit',
      es: ['Un gato gris junto a una manta, un cuenco y una botella de agua', 'Deja el cuenco y el agua a mano para no buscarlos durante el viaje'],
      ru: ['Серая кошка рядом с дорожным пледом, миской и бутылкой воды', 'Сложите миску и воду вместе, чтобы их было легко достать в дороге'],
      uk: ['Сірий кіт поруч із дорожнім пледом, мискою та пляшкою води', 'Складіть миску й воду разом, щоб їх було легко дістати в дорозі']
    }
  }
};

function imageVariants(file, widths) {
  const width = widths.at(-1);
  const url = size => `${imageRoot}/${file}-${size}.webp`;
  return {
    src: url(width),
    srcset: widths.map(size => `${url(size)} ${size}w`).join(', '),
    width,
    height: width * 2 / 3
  };
}

export function withJournalPhotos(article, language) {
  const { cover, section } = photos[article.id];
  const [alt, caption] = section[language];
  return {
    ...article,
    cover: { ...imageVariants(cover.file, [480, 768, 1200]), alt: cover[language] },
    sections: article.sections.map(item => item.id === section.id
      ? { ...item, photo: { ...imageVariants(section.file, [480, 720, 960]), alt, caption } }
      : item)
  };
}
