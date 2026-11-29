import { escapeReviewText as escape, reviewCopy } from './product-reviews.js';

const language = new URL(location.href).searchParams.get('lang');
const copy = Object.hasOwn(reviewCopy, language) ? reviewCopy[language] : reviewCopy.es;
const token = location.hash.slice(1);
document.documentElement.lang = Object.hasOwn(reviewCopy, language) ? language : 'es';
document.title = copy.rate + ' · CatManDog';
document.querySelector('#review-title').textContent = copy.rate;
const home = document.querySelector('#review-home');
home.textContent = copy.home;
if (language === 'ru' || language === 'uk') home.href = '/' + language + '/';
const status = document.querySelector('#review-status');
const hint = document.querySelector('#review-hint');
const items = document.querySelector('#review-items');

async function request(path, body) {
  const response = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, ...body })
  });
  if (!response.ok) throw new Error(response.status === 404 ? copy.invalid : copy.error);
  return response.json();
}

function itemMarkup(item) {
  const title = escape(item.name) + (item.label ? ' · ' + escape(item.label) : '');
  return `<section class="product-review-form"><h2>${title}</h2>
    ${item.submitted ? `<p>${copy.existing}</p>` :
      `<form data-review-variant="${escape(item.variantId)}">
        <label>${copy.rating}
          <select name="rating" required>
            <option value="">${copy.choose}</option>
            ${[5, 4, 3, 2, 1].map(rating => `<option value="${rating}">${rating}/5</option>`).join('')}
          </select>
        </label>
        <label>${copy.name}<input name="name" required maxlength="60" autocomplete="off"></label>
        <label>${copy.comment}<textarea name="comment" maxlength="1200" rows="4"></textarea></label>
        <button class="button" type="submit">${copy.submit}</button>
        <p role="status"></p>
      </form>`}
  </section>`;
}

items.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector('button[type="submit"]');
  const message = form.querySelector('[role="status"]');
  const data = new FormData(form);
  button.disabled = true;
  message.textContent = '';
  try {
    const result = await request('/api/product-reviews', {
      variantId: form.dataset.reviewVariant,
      rating: Number(data.get('rating')), name: data.get('name'), comment: data.get('comment')
    });
    const thanks = document.createElement('p');
    thanks.setAttribute('role', 'status');
    thanks.textContent = result.alreadySubmitted ? copy.existing : copy.sent;
    form.replaceWith(thanks);
  } catch (error) {
    message.textContent = error.message;
    button.disabled = false;
  }
});

if (!/^[a-f0-9]{64}$/.test(token)) status.textContent = copy.invalid;
else {
  status.textContent = copy.loading;
  try {
    const result = await request('/api/product-reviews/invitation', {});
    status.textContent = '';
    hint.textContent = copy.hint;
    hint.hidden = false;
    items.innerHTML = result.items.map(itemMarkup).join('');
  } catch (error) { status.textContent = error.message; }
}
