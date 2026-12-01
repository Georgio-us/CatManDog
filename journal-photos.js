const imageRoot = 'https://img.catmandog.es/assets/journal/editorial-v1';

const photos = {
  home: {
    cover: {
      file: 'cat-dog-sharing-room',
      es: 'Un gato pelirrojo y un perro descansan separados en la misma habitación',
      ru: 'Рыжая кошка и собака отдыхают на расстоянии друг от друга в одной комнате',
      uk: 'Рудий кіт і собака відпочивають на відстані одне від одного в одній кімнаті'
    },
    section: {
      id: 'safety',
      file: 'cat-dog-safety-gate',
      es: ['Un gato negro y un perro claro a ambos lados de una barrera de malla', 'La barrera permite que se vean y deja espacio para alejarse'],
      ru: ['Чёрная кошка и светлая собака по разные стороны сетчатой перегородки', 'Перегородка позволяет животным видеть друг друга и оставляет место, чтобы отойти'],
      uk: ['Чорний кіт і світлий собака по різні боки сітчастої перегородки', 'Перегородка дає тваринам бачити одна одну й залишає місце, щоб відійти']
    }
  },
  play: {
    cover: {
      file: 'cat-wand-play',
      es: 'Un gato gris sigue con la mirada un ratón de fieltro unido a una caña',
      ru: 'Серая кошка следит за игрушечной мышкой на удочке',
      uk: 'Сірий кіт стежить за іграшковою мишкою на вудочці'
    },
    section: {
      id: 'games',
      file: 'cat-ball-cardboard-box',
      es: ['Un gato blanco y negro mira una pelota azul desde una caja de cartón', 'Haz rodar la pelota junto a la caja y deja que el gato elija cuándo salir'],
      ru: ['Чёрно-белая кошка смотрит из картонной коробки на синий мячик', 'Прокатите мячик мимо коробки и дайте кошке самой выбрать момент для броска'],
      uk: ['Чорно-білий кіт дивиться з картонної коробки на синій м’ячик', 'Прокотіть м’ячик повз коробку й дайте котові самому вибрати момент для стрибка']
    }
  },
  travel: {
    cover: {
      file: 'cat-carrier-at-home',
      es: 'Un gato blanco con una mancha naranja mira desde un transportín abierto',
      ru: 'Белая кошка с рыжим пятном выглядывает из открытой переноски',
      uk: 'Білий кіт із рудою плямою визирає з відкритої переноски'
    },
    section: {
      id: 'bag',
      file: 'dog-travel-bag',
      es: ['Un perro junto a una bolsa de viaje, un cuenco, una botella y una correa', 'Lleva el agua, el cuenco y la correa a mano para las paradas'],
      ru: ['Собака рядом с дорожной сумкой, миской, бутылкой воды и поводком', 'Держите воду, миску и поводок под рукой, чтобы быстро достать их на остановке'],
      uk: ['Собака поруч із дорожньою сумкою, мискою, пляшкою води й повідцем', 'Тримайте воду, миску й повідець під рукою, щоб швидко дістати їх на зупинці']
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
