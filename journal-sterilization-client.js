import { sterilizationCopy } from './journal-sterilization-tools.js';

const endpoint = '/api/journal-feedback/cat-neutering';
const prefix = 'catmandog-journal-cat-neutering-';
const get = key => {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
};
const put = (key, value) => {
  try { localStorage.setItem(prefix + key, value); } catch {}
};
let reader;
function readerId() {
  reader ||= get('reader') || crypto.randomUUID();
  put('reader', reader);
  return reader;
}
function event(name, value) {
  window.dispatchEvent(new CustomEvent('catmandog:journal-analytics', {
    detail: { name, value }
  }));
}
function downloadCalendar(date, label) {
  const format = value => value.toISOString().replaceAll(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const start = new Date(date + 'T00:00:00Z');
  const end = new Date(start.getTime() + 86400000);
  const text = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CatManDog//Journal//EN', 'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@catmandog.es', 'DTSTAMP:' + format(new Date()),
    'DTSTART;VALUE=DATE:' + format(start).slice(0, 8), 'DTEND;VALUE=DATE:' + format(end).slice(0, 8),
    'SUMMARY:' + label, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY',
    'DESCRIPTION:' + label, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
  const href = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = href;
  link.download = 'catmandog-vet-visit.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
function setScore(box, data, copy) {
  if (!data.total) return;
  const score = box.querySelector('[data-journal-score]');
  score.textContent = Math.round(data.yes * 100 / data.total) + '% — ' + copy.helped +
    ' · ' + copy.votes + ' ' + data.total;
  score.hidden = false;
}
function initFeedback(box, language, copy) {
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
  select(get('vote'));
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
        put('vote', vote);
        select(vote);
      }
      form.hidden = true;
      note.value = '';
      event('journal_feedback', vote || 'question');
    } catch { status.textContent = copy.failed; }
    finally {
      busy = false;
      for (const button of [...buttons, submit]) button.disabled = false;
    }
  }
  for (const button of buttons) button.addEventListener('click', () => {
    action = button.dataset.journalVote;
    if (action === 'yes') { void send('yes'); return; }
    form.hidden = false;
    note.required = action === 'question';
    note.focus();
  });
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    if (action === 'question' && !note.value.trim()) { note.focus(); return; }
    void send(action === 'question' ? null : 'no', note.value);
  });
}

export function mountSterilizationTools(root, language, getProduct) {
  const article = root.querySelector('[data-journal-sterilization]');
  if (!article) return;
  const copy = sterilizationCopy[language];
  for (const card of article.querySelectorAll('[data-journal-sku]')) {
    const button = card.querySelector('[data-add-variant]');
    const item = getProduct(button.dataset.productId, button.dataset.addVariant);
    if (!item) continue;
    card.querySelector('[data-journal-price]').textContent = item.price;
    if (item.image) {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = '';
      img.loading = 'lazy';
      img.width = 80;
      img.height = 80;
      card.querySelector('[data-journal-product]').prepend(img);
    }
    button.hidden = false;
  }
  for (const group of article.querySelectorAll('[data-journal-list]')) {
    const boxes = Array.from(group.querySelectorAll('input'));
    const key = 'checklist-' + group.dataset.journalList;
    const values = get(key) ?? '';
    boxes.forEach((box, idx) => { box.checked = values[idx] === '1'; });
    group.addEventListener('change', () => {
      put(key, boxes.map(box => box.checked ? '1' : '0').join(''));
      if (boxes.every(box => box.checked)) event('journal_checklist_complete', group.dataset.journalList);
    });
  }
  article.querySelector('[data-journal-print]').addEventListener('click', () => {
    document.body.classList.add('journal-print-mode');
    window.addEventListener('afterprint', () => document.body.classList.remove('journal-print-mode'), { once: true });
    window.print();
  });
  article.querySelector('[data-journal-profile]').addEventListener('click', () => event('journal_profile_open', 'profile'));
  article.querySelector('[data-journal-calendar]').addEventListener('submit', ev => {
    ev.preventDefault();
    downloadCalendar(ev.currentTarget.elements.date.value, copy.date);
    event('journal_calendar_download', 'recheck');
  });
  initFeedback(article.querySelector('[data-journal-feedback]'), language, copy);
}
