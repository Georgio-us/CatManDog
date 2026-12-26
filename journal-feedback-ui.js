export const journalFeedbackCopy = {
  en: {
    feedback: "Was this article helpful?", yes: "Yes", no: "No", comment: "What was missing?",
    ask: "Send a question to the editor", send: "Send", thanks: "Thank you, we saved your answer.",
    failed: "Couldn't save it.", helped: "found it useful", votes: "Responses",
    feedbackNote: "We use your feedback to improve the article. Please leave out any contact details."
  },
  es: {
    feedback: '¿Te ha servido el artículo?', yes: 'Sí', no: 'Me faltó información', comment: '¿Qué te faltó?',
    ask: 'Enviar una pregunta a la redacción', send: 'Enviar', thanks: 'Gracias, guardamos tu respuesta',
    failed: 'No se pudo guardar. Vuelve a intentarlo', helped: 'lo encontraron útil', votes: 'Respuestas',
    feedbackNote: 'Usamos tus comentarios para mejorar el artículo. Escribe sin datos de contacto.'
  },
  ru: {
    feedback: 'Статья помогла разобраться?', yes: 'Да', no: 'Не хватило деталей', comment: 'Чего не хватило?',
    ask: 'Задать вопрос редакции', send: 'Отправить', thanks: 'Спасибо, ответ сохранён',
    failed: 'Не удалось сохранить ответ. Попробуйте ещё раз', helped: 'нашли статью полезной', votes: 'Всего ответов',
    feedbackNote: 'Мы используем ответы, чтобы улучшить статью. Пишите без контактных данных.'
  },
  uk: {
    feedback: 'Стаття допомогла розібратися?', yes: 'Так', no: 'Бракує деталей', comment: 'Чого бракує?',
    ask: 'Запитати редакцію', send: 'Надіслати', thanks: 'Дякуємо, відповідь збережено',
    failed: 'Не вдалося зберегти відповідь. Спробуйте ще раз', helped: 'вважають статтю корисною', votes: 'Усього відповідей',
    feedbackNote: 'Використовуємо відгуки, щоб покращити статтю. Пишіть без контактних даних.'
  },
};

export function renderJournalFeedback(id, language, escape) {
  const c = journalFeedbackCopy[language];
  return '<aside class="journal-panel" data-journal-feedback="' + escape(id) + '"><h2>' + c.feedback +
    '</h2><p data-journal-score hidden></p><div class="journal-actions"><button type="button" class="journal-action" data-journal-vote="yes">' +
    c.yes + '</button><button type="button" class="journal-action secondary" data-journal-vote="no">' + c.no +
    '</button><button type="button" class="journal-action secondary" data-journal-vote="question">' + c.ask +
    '</button></div><form hidden data-journal-comment><p>' + c.feedbackNote + '</p><label>' + c.comment +
    '<textarea name="note" maxlength="500" rows="3"></textarea></label><button type="submit" class="journal-action">' +
    c.send + '</button></form><p data-journal-response role="status"></p></aside>';
}
