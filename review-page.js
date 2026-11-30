import { escapeReviewText as escape, reviewCopy, reviewStar } from './product-reviews.js?v=order-review-20261130';

const params = new URL(location.href).searchParams;
const requestedLanguage = params.get('lang');
const language = Object.hasOwn(reviewCopy, requestedLanguage) ? requestedLanguage : 'es';
const copy = reviewCopy[language];
const [legacyToken, legacyProof] = location.hash.slice(1).split('.');
const token = params.get('invite') || legacyToken;
const proof = params.has('invite') ? location.hash.slice(1) : legacyProof;
document.documentElement.lang = language;
document.title = copy.rate + ' · CatManDog';
document.querySelector('#review-title').textContent = copy.rate;
const home = document.querySelector('#review-home');
home.setAttribute('aria-label', copy.home);
if (language !== 'es') home.href = '/' + language + '/';
const status = document.querySelector('#review-status');
const hint = document.querySelector('#review-hint');
const items = document.querySelector('#review-items');
const validKey = value => /^[a-f0-9]{64}$/.test(value || '');

async function request(path, body = {}) {
  const response = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, proof, ...body })
  });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    const error = new Error(response.status === 404 ? copy.invalid : copy.error);
    error.code = result?.error;
    throw error;
  }
  return response.json();
}

function ratingFields(key, required = false) {
  return `<fieldset class="review-rating">
    <legend>${copy.rating}</legend>
    <div class="review-stars">${[1, 2, 3, 4, 5].map(rating => `<label class="review-star">
      <input type="radio" name="${key}" value="${rating}" ${required ? 'required' : ''} aria-label="${rating}/5">${reviewStar}</label>`).join('')}</div>
  </fieldset>
  <label class="review-field">${copy.comment}<textarea name="${key}-comment" maxlength="1200" rows="3"></textarea></label>`;
}

function itemMarkup(item, index) {
  return `<section class="review-product">
    <header class="review-product-card">
      ${item.image ? `<div class="review-product-photo"><img src="${escape(item.image)}" alt="" width="104" height="104"></div>` : ''}
      <div><h3>${escape(item.name)}</h3>${item.label ? `<p>${escape(item.label)}</p>` : ''}</div>
    </header>
    ${item.submitted ? `<p class="review-confirmation">${copy.existing}</p>` :
      `<div data-review-variant="${escape(item.variantId)}" data-review-key="product-${index}">${ratingFields('product-' + index)}</div>`}
  </section>`;
}

function showReviewForm({ items: purchased, storeSubmitted }) {
  if (storeSubmitted && purchased.every(item => item.submitted)) {
    items.innerHTML = `<p class="review-confirmation">${copy.sent}</p>`;
    return;
  }
  items.innerHTML = `<section class="product-review-form">
    <form data-order-review>
      <div class="review-store">
        <h2>${copy.storeQuestion}</h2>
        <p>${copy.storeHint}</p>
        ${storeSubmitted ? `<p class="review-confirmation">${copy.storeSubmitted}</p>` : ratingFields('store', true)}
      </div>
      <details class="review-product-options" ${storeSubmitted ? 'open' : ''}>
        <summary>${copy.productQuestion}</summary>
        <p>${copy.productHint}</p>
        ${purchased.map(itemMarkup).join('')}
      </details>
      <label class="review-field">${copy.name}<input name="name" required maxlength="60" autocomplete="off"></label>
      <button class="review-cta" type="submit">${copy.submit}</button>
      <p role="status"></p>
    </form>
  </section>`;
}

function showEmailStep(message = '') {
  items.innerHTML = `<section class="review-email-card">
    <h2>${copy.confirm}</h2>
    <p>${copy.emailIntro}</p>
    <button class="review-cta" type="button" data-review-email>${copy.sendLink}</button>
    <p role="status" class="review-email-status">${escape(message)}</p>
  </section>`;
}

function showEmailSent() {
  items.innerHTML = `<section class="review-email-card">
    <h2 tabindex="-1">${copy.checkEmail}</h2>
    <p>${copy.emailSent}</p>
    <details class="review-email-help">
      <summary>${copy.emailMissing}</summary>
      <p>${copy.emailHelp}</p>
      <button class="review-cta" type="button" data-review-email>${copy.retryLink}</button>
    </details>
    <p role="status" class="review-email-status"></p>
  </section>
  <dialog class="review-email-card review-email-dialog" aria-labelledby="review-email-title">
    <h2 id="review-email-title">${copy.checkEmail}</h2>
    <p>${copy.emailSent}</p>
    <form method="dialog"><button class="review-cta" type="submit" autofocus>${copy.closeNotice}</button></form>
  </dialog>`;
  const dialog = items.querySelector('dialog');
  dialog.addEventListener('close', () => items.querySelector('section h2')?.focus());
  dialog.showModal();
}

items.addEventListener('click', async event => {
  const button = event.target.closest('[data-review-email]');
  if (!button) return;
  button.disabled = true;
  const feedback = items.querySelector('[role="status"]');
  try {
    await request('/api/product-reviews/confirm');
    showEmailSent();
  } catch (error) {
    if (error.code === 'review_email_recently_sent') showEmailSent();
    else feedback.textContent = error.message;
  } finally { button.disabled = false; }
});

items.addEventListener('submit', async event => {
  const form = event.target;
  if (!form.matches('[data-order-review]')) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const feedback = form.querySelector('[role="status"]');
  const data = new FormData(form);
  const evaluation = key => ({ rating: Number(data.get(key)), comment: data.get(key + '-comment') || '' });
  const store = data.has('store') ? evaluation('store') : null;
  const productSections = [...form.querySelectorAll('[data-review-variant]')];
  const incomplete = productSections.find(({ dataset: { reviewKey } }) =>
    !data.has(reviewKey) && data.get(reviewKey + '-comment')?.trim());
  if (incomplete) {
    incomplete.closest('details').open = true;
    feedback.textContent = copy.missingProductRating;
    incomplete.querySelector('input[type="radio"]').focus();
    return;
  }
  const products = productSections
    .filter(section => data.has(section.dataset.reviewKey))
    .map(section => ({ variantId: section.dataset.reviewVariant, ...evaluation(section.dataset.reviewKey) }));
  if (!store && !products.length) {
    feedback.textContent = copy.chooseRating;
    return;
  }
  button.disabled = true;
  feedback.textContent = '';
  try {
    await request('/api/order-reviews', { name: data.get('name'), store, products });
    const thanks = document.createElement('p');
    thanks.className = 'review-confirmation';
    thanks.setAttribute('role', 'status');
    thanks.tabIndex = -1;
    thanks.textContent = copy.sent;
    form.replaceWith(thanks);
    thanks.focus();
  } catch (error) {
    feedback.textContent = error.message;
    button.disabled = false;
  }
});

if (!validKey(token)) status.textContent = copy.invalid;
else {
  status.textContent = copy.loading;
  try {
    const result = await request('/api/product-reviews/invitation');
    status.textContent = '';
    hint.textContent = copy.hint;
    hint.hidden = false;
    showReviewForm(result);
  } catch (error) {
    if (error.code === 'review_email_required') {
      status.textContent = '';
      showEmailStep(validKey(proof) ? copy.invalid : '');
    } else status.textContent = error.message;
  }
}
