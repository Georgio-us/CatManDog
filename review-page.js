import { escapeReviewText as escape, reviewCopy, reviewStar } from './product-reviews.js?v=direct-review-20261130';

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

function itemMarkup(item) {
  return `<section class="product-review-form">
    <header class="review-product-card">
      ${item.image ? `<div class="review-product-photo"><img src="${escape(item.image)}" alt="" width="104" height="104"></div>` : ''}
      <div><h2>${escape(item.name)}</h2>${item.label ? `<p>${escape(item.label)}</p>` : ''}
        <span class="product-review-verified">${copy.verified}</span></div>
    </header>
    ${item.submitted ? `<p class="review-confirmation">${copy.existing}</p>` :
      `<form data-review-variant="${escape(item.variantId)}">
        <fieldset class="review-rating">
          <legend>${copy.rating}</legend>
          <div class="review-stars">${[1, 2, 3, 4, 5].map(rating => `<label class="review-star">
            <input type="radio" name="rating" value="${rating}" required aria-label="${rating}/5">${reviewStar}</label>`).join('')}</div>
        </fieldset>
        <label class="review-field">${copy.name}<input name="name" required maxlength="60" autocomplete="off"></label>
        <label class="review-field">${copy.comment}<textarea name="comment" maxlength="1200" rows="3"></textarea></label>
        <button class="review-cta" type="submit">${copy.submit}</button>
        <p role="status"></p>
      </form>`}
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
  if (!form.matches('[data-review-variant]')) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const feedback = form.querySelector('[role="status"]');
  const data = new FormData(form);
  button.disabled = true;
  feedback.textContent = '';
  try {
    const result = await request('/api/product-reviews', {
      variantId: form.dataset.reviewVariant,
      rating: Number(data.get('rating')), name: data.get('name'), comment: data.get('comment')
    });
    const thanks = document.createElement('p');
    thanks.className = 'review-confirmation';
    thanks.setAttribute('role', 'status');
    thanks.tabIndex = -1;
    thanks.textContent = result.alreadySubmitted ? copy.existing : copy.sent;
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
    items.innerHTML = result.items.map(itemMarkup).join('');
  } catch (error) {
    if (error.code === 'review_email_required') {
      status.textContent = '';
      showEmailStep(validKey(proof) ? copy.invalid : '');
    } else status.textContent = error.message;
  }
}
