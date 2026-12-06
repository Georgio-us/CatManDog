import { journalFeedbackCopy } from './journal-feedback-ui.js';

const readerKey = 'catmandog-journal-cat-neutering-reader';
const get = key => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const put = (key, value) => {
  try { localStorage.setItem(key, value); } catch {}
};
let reader;

function readerId() {
  reader ||= get(readerKey) || crypto.randomUUID();
  put(readerKey, reader);
  return reader;
}

export function trackJournalAction(articleId, name, value) {
  window.dispatchEvent(new CustomEvent('catmandog:journal-analytics', {
    detail: { articleId, name, value }
  }));
}

function setScore(box, data, copy) {
  if (data.total < 10) return;
  const score = box.querySelector('[data-journal-score]');
  score.textContent = Math.round(data.yes * 100 / data.total) + '% - ' + copy.helped +
    ' · ' + copy.votes + ' ' + data.total;
  score.hidden = false;
}
export function mountJournalFeedback(root, language) {
  const box = root.querySelector('[data-journal-feedback]');
  if (!box) return;
  const id = box.dataset.journalFeedback;
  const endpoint = '/api/journal-feedback/' + id;
  const prefix = 'catmandog-journal-' + id + '-';
  const copy = journalFeedbackCopy[language];
  const form = box.querySelector('[data-journal-comment]');
  const note = form.elements.note;
  const status = box.querySelector('[data-journal-response]');
  const buttons = Array.from(box.querySelectorAll('[data-journal-vote]'));
  const submit = form.querySelector('button');
  let action = 'question';
  let busy = false;
  let submitted = false;
  function select(vote) {
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.journalVote === vote));
  }
  select(get(prefix + 'vote'));
  void fetch(endpoint).then(response => response.ok ? response.json() : null)
    .then(data => { if (!submitted && data) setScore(box, data, copy); }).catch(() => {});
  async function send(vote, message = '') {
    if (busy) return;
    busy = true;
    submitted = true;
    status.textContent = '';
    for (const button of [...buttons, submit]) button.disabled = true;
    try {
      const response = await fetch(endpoint, { method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reader: readerId(), language, vote, note: message.trim() })
      });
      if (!response.ok) throw new Error('feedback');
      setScore(box, await response.json(), copy);
      status.textContent = copy.thanks;
      if (vote) {
        put(prefix + 'vote', vote);
        select(vote);
      }
      form.hidden = true;
      note.value = '';
      if (vote || action === 'question') trackJournalAction(id, 'journal_feedback', vote || 'question');
      return true;
    } catch { status.textContent = copy.failed; }
    finally {
      busy = false;
      for (const button of [...buttons, submit]) button.disabled = false;
    }
  }
  for (const button of buttons) button.addEventListener('click', async () => {
    action = button.dataset.journalVote;
    if (action === 'yes') { void send('yes'); return; }
    if (action === 'no' && !await send('no')) return;
    form.hidden = false;
    note.required = action === 'question';
    note.focus();
  });
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    if (action === 'question' && !note.value.trim()) { note.focus(); return; }
    if (!note.value.trim()) { form.hidden = true; return; }
    void send(null, note.value);
  });
}
