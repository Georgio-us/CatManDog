export const reviewCopy = {
  es: {
    title: 'Opiniones sobre el producto', verified: 'Compra verificada', rate: 'Valora tu compra',
    confirm: 'Confirma tu correo', sendLink: 'Enviar enlace', retryLink: 'Enviar otro enlace',
    emailIntro: 'Te enviaremos un enlace al correo que usaste para el pedido.',
    emailSent: 'Abre el enlace que enviamos al correo de tu pedido.',
    checkEmail: 'Revisa tu correo', emailMissing: '¿No encuentras el correo?', closeNotice: 'Entendido',
    emailHelp: 'Revisa la carpeta de correo no deseado. Si no lo encuentras, puedes solicitar otro enlace en dos minutos.',
    rating: 'Puntuación', name: 'Nombre público o alias',
    comment: 'Comentario (opcional)', submit: 'Enviar opinión',
    sent: 'Gracias. Publicaremos la opinión después de revisarla.',
    existing: 'Ya has enviado una opinión sobre este producto',
    invalid: 'Este enlace de opinión no está disponible o ha caducado.',
    error: 'No hemos podido completar la solicitud. Vuelve a intentarlo.',
    loading: 'Cargando productos de tu pedido', home: 'Volver a CatManDog',
    hint: 'Tu nombre o alias, puntuación y comentario podrán verse en la ficha del producto.'
  },
  ru: {
    title: 'Отзывы о товаре', verified: 'Подтверждённая покупка', rate: 'Оцените свою покупку',
    confirm: 'Подтвердите почту', sendLink: 'Отправить ссылку', retryLink: 'Отправить новую ссылку',
    emailIntro: 'Мы отправим ссылку на почту, которую вы указали при заказе.',
    emailSent: 'Откройте ссылку из письма, которое мы отправили на почту заказа.',
    checkEmail: 'Проверьте почту', emailMissing: 'Письмо не пришло?', closeNotice: 'Понятно',
    emailHelp: 'Проверьте папку «Спам». Если письма нет, новую ссылку можно запросить через две минуты.',
    rating: 'Оценка', name: 'Имя или псевдоним для публикации',
    comment: 'Комментарий (необязательно)', submit: 'Отправить отзыв',
    sent: 'Спасибо. Отзыв появится после проверки.',
    existing: 'Вы уже отправили отзыв об этом товаре',
    invalid: 'Ссылка для отзыва недоступна или устарела.',
    error: 'Не удалось выполнить запрос. Попробуйте ещё раз.',
    loading: 'Загружаем товары из заказа', home: 'Вернуться в CatManDog',
    hint: 'Выбранное имя, оценка и комментарий могут появиться на карточке товара.'
  },
  uk: {
    title: 'Відгуки про товар', verified: 'Підтверджена покупка', rate: 'Оцініть свою покупку',
    confirm: 'Підтвердьте пошту', sendLink: 'Надіслати посилання', retryLink: 'Надіслати нове посилання',
    emailIntro: 'Ми надішлемо посилання на пошту, яку ви вказали під час замовлення.',
    emailSent: 'Відкрийте посилання з листа, який ми надіслали на пошту замовлення.',
    checkEmail: 'Перевірте пошту', emailMissing: 'Лист не надійшов?', closeNotice: 'Зрозуміло',
    emailHelp: 'Перевірте папку «Спам». Якщо листа немає, нове посилання можна запросити через дві хвилини.',
    rating: 'Оцінка', name: 'Ім’я або псевдонім для публікації',
    comment: 'Коментар (необов’язково)', submit: 'Надіслати відгук',
    sent: 'Дякуємо. Відгук з’явиться після перевірки.',
    existing: 'Ви вже надіслали відгук про цей товар',
    invalid: 'Посилання для відгуку недоступне або застаріло.',
    error: 'Не вдалося виконати запит. Спробуйте ще раз.',
    loading: 'Завантажуємо товари із замовлення', home: 'Повернутися до CatManDog',
    hint: 'Вибране ім’я, оцінка та коментар можуть з’явитися на сторінці товару.'
  }
};

export const reviewStar = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.55 4.45 1.08 6.27L12 17.16l-5.63 2.96 1.08-6.27L2.9 9.4l6.3-.9L12 2.8Z" stroke-width="1.6" stroke-linejoin="round"/></svg>';

export const escapeReviewText = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function renderProductReviews(result, language) {
  if (!result.count) return '';
  const copy = reviewCopy[language] || reviewCopy.es;
  const average = new Intl.NumberFormat(language === 'uk' ? 'uk-UA' : language,
    { maximumFractionDigits: 1 }).format(result.average);
  return `<section class="product-reviews" aria-label="${copy.title}">
    <h2>${copy.title}</h2>
    <p class="product-review-score">${reviewStar}${average}/5 <span>· ${result.count}</span></p>
    <ul>${result.reviews.map(review => `<li>
      <p><strong>${escapeReviewText(review.name)}</strong> · ${review.rating}/5</p>
      <p class="product-review-verified">${copy.verified}</p>
      ${review.comment ? `<p class="product-review-comment">${escapeReviewText(review.comment)}</p>` : ''}
    </li>`).join('')}</ul>
  </section>`;
}

export async function loadProductReviews(root, language) {
  const slot = root.querySelector('[data-product-reviews]');
  if (!slot) return;
  try {
    const response = await fetch('/api/product-reviews?variant=' + encodeURIComponent(slot.dataset.productReviews));
    if (response.ok) slot.innerHTML = renderProductReviews(await response.json(), language);
  } catch { /* Reviews are supplementary to the product page. */ }
}
