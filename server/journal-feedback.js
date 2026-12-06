import { createHash } from 'node:crypto';

export async function journalFeedbackSummary(db) {
  const { rows } = await db.query(
    'SELECT count(vote)::integer AS total, count(*) FILTER (WHERE vote = true)::integer AS yes FROM journal_feedback'
  );
  return rows[0];
}

export async function saveJournalFeedback(db, payload) {
  const { reader, language, vote, note } = payload ?? {};
  if (typeof reader !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(reader)
      || !['es', 'ru', 'uk'].includes(language) || ![null, 'yes', 'no'].includes(vote)
      || typeof note !== 'string' || note.length > 500 || (vote === null && !note.trim())) return null;
  const key = createHash('sha256').update(reader.toLowerCase()).digest('hex');
  await db.query(
    'INSERT INTO journal_feedback (reader_key, language, vote, note) VALUES ($1, $2, $3, $4)' +
    ' ON CONFLICT (reader_key) DO UPDATE SET language=EXCLUDED.language,' +
    ' vote=COALESCE(EXCLUDED.vote,journal_feedback.vote),' +
    " note=COALESCE(NULLIF(EXCLUDED.note,''),journal_feedback.note), updated_at=now()",
    [key, language, vote === null ? null : vote === 'yes', note.trim()]
  );
  return journalFeedbackSummary(db);
}

export async function journalFeedbackInbox(db) {
  const [{ rows }, summary] = await Promise.all([
    db.query("SELECT language, vote, note, updated_at FROM journal_feedback WHERE note <> '' ORDER BY updated_at DESC LIMIT 100"),
    journalFeedbackSummary(db)
  ]);
  return { ...summary, comments: rows };
}
