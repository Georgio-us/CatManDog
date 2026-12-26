import { createHash } from 'node:crypto';

export async function journalFeedbackSummary(db, articleId) {
  const { rows } = await db.query(
    'SELECT count(vote)::integer AS total, count(*) FILTER (WHERE vote = true)::integer AS yes FROM journal_feedback WHERE article_id = $1',
    [articleId]
  );
  return rows[0];
}

export async function saveJournalFeedback(db, articleId, payload) {
  const { reader, language, vote, note } = payload ?? {};
  if (typeof reader !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(reader)
      || !['es', 'ru', 'uk', 'en'].includes(language) || ![null, 'yes', 'no'].includes(vote)
      || typeof note !== 'string' || note.length > 500 || (vote === null && !note.trim())) return null;
  const normalizedReader = reader.toLowerCase();
  // Keep the existing sterilization votes editable by the browsers that left them.
  const keyInput = articleId === 'cat-neutering' ? normalizedReader : articleId + ':' + normalizedReader;
  const key = createHash('sha256').update(keyInput).digest('hex');
  await db.query(
    'INSERT INTO journal_feedback (reader_key, language, vote, note, article_id) VALUES ($1, $2, $3, $4, $5)' +
    ' ON CONFLICT (reader_key) DO UPDATE SET language=EXCLUDED.language,' +
    ' vote=COALESCE(EXCLUDED.vote,journal_feedback.vote),' +
    " note=COALESCE(NULLIF(EXCLUDED.note,''),journal_feedback.note), updated_at=now()",
    [key, language, vote === null ? null : vote === 'yes', note.trim(), articleId]
  );
  return journalFeedbackSummary(db, articleId);
}

export async function journalFeedbackInbox(db) {
  const [{ rows: comments }, { rows: articles }] = await Promise.all([
    db.query("SELECT article_id, language, vote, note, updated_at FROM journal_feedback WHERE note <> '' ORDER BY updated_at DESC LIMIT 100"),
    db.query('SELECT article_id, count(vote)::integer AS total, count(*) FILTER (WHERE vote = true)::integer AS yes' +
      ' FROM journal_feedback GROUP BY article_id ORDER BY article_id')
  ]);
  return { articles, comments };
}
