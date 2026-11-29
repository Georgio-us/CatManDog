import { randomBytes } from 'node:crypto';
import { tokenDigest } from './auth.js';
import { sendProductReviewAccess } from './email.js';
import { merchantImageUrl } from './merchant-image-urls.js';

const eligible = "o.status = 'delivered' AND o.payment_status = 'paid' AND NOT o.is_test";

function fail(code, status) {
  throw Object.assign(new Error(code), { status });
}

export async function createReviewInvitation(db, orderId) {
  const token = randomBytes(32).toString('hex');
  const { rows } = await db.query(`INSERT INTO product_review_invitations (token_hash, order_id)
    SELECT $1, o.id FROM orders o WHERE o.id = $2 AND ${eligible}
      AND EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = o.id AND i.unit_price_cents > 0)
    RETURNING (SELECT locale FROM orders WHERE orders.id = product_review_invitations.order_id)`, [tokenDigest(token), orderId]);
  if (!rows.length) fail('review_order_ineligible', 404);
  return { token, locale: rows[0].locale };
}

function invitationDigest(token) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) fail('review_invalid_link', 404);
  return tokenDigest(token);
}

export async function requestReviewProof(db, token, send = sendProductReviewAccess) {
  const invitation = invitationDigest(token);
  const proof = randomBytes(32).toString('hex');
  const proofHash = tokenDigest(proof);
  const { rows } = await db.query(`UPDATE product_review_invitations t
    SET proof_hash = $2, proof_sent_at = now()
    FROM orders o WHERE t.token_hash = $1 AND t.order_id = o.id AND t.expires_at > now()
      AND ${eligible} AND (t.proof_sent_at IS NULL OR t.proof_sent_at < now() - interval '2 minutes')
    RETURNING o.email, o.locale`, [invitation, proofHash]);
  if (!rows.length) {
    const existing = await db.query(`SELECT 1 FROM product_review_invitations t JOIN orders o ON o.id = t.order_id
      WHERE t.token_hash = $1 AND t.expires_at > now() AND ${eligible}`, [invitation]);
    if (existing.rows.length) fail('review_email_recently_sent', 429);
    fail('review_invalid_link', 404);
  }
  try {
    await send(rows[0], token, proof);
  } catch (error) {
    await db.query(`UPDATE product_review_invitations SET proof_hash = NULL, proof_sent_at = NULL
      WHERE token_hash = $1 AND proof_hash = $2`, [invitation, proofHash]);
    throw error;
  }
}

const invitationItems = `SELECT DISTINCT ON (i.variant_id) i.id, i.variant_id, i.name, i.variant_label
  FROM product_review_invitations t
  JOIN orders o ON o.id = t.order_id
  JOIN order_items i ON i.order_id = o.id
  WHERE t.token_hash = $1 AND t.expires_at > now() AND t.proof_hash = $2
    AND t.proof_sent_at > now() - interval '24 hours' AND ${eligible} AND i.unit_price_cents > 0
  ORDER BY i.variant_id, i.id`;

export async function reviewInvitation(db, token, proof) {
  const { rows } = await db.query(`SELECT i.variant_id AS "variantId", i.name,
    i.variant_label AS label, coalesce(r.verified_by_email, false) AS submitted,
    v.image_path AS variant_image, p.image_path AS product_image
    FROM (${invitationItems}) i LEFT JOIN product_reviews r ON r.order_item_id = i.id
    JOIN order_items source ON source.id = i.id
    LEFT JOIN catalog_variants v ON v.id = i.variant_id
    LEFT JOIN catalog_products p ON p.id = source.product_id`,
  [invitationDigest(token), invitationDigest(proof)]);
  if (!rows.length) fail('review_invalid_link', 404);
  return rows.map(({ variant_image, product_image, ...item }) => {
    const image = [variant_image, product_image].map(value => merchantImageUrl(value)
      ?.replace(/^https:\/\/catmandog\.es(?=\/)/u, ''))
      .find(value => /^(?:\/(?:assets|media)\/|https:\/\/img\.catmandog\.es\/)/u.test(value || ''));
    return { ...item, image: image || '' };
  });
}

export async function submitProductReview(db, body) {
  const digest = invitationDigest(body?.token);
  const proof = invitationDigest(body?.proof);
  const { variantId, rating, name, comment } = body;
  if (typeof variantId !== 'string' || !variantId || variantId.length > 200 ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      typeof name !== 'string' || !name.trim() || name.trim().length > 60 ||
      typeof comment !== 'string' || comment.trim().length > 1200 ||
      /[\u0000-\u001f\u007f]/u.test(name) || comment.includes('\0')) fail('review_invalid_input', 400);

  const { rows } = await db.query(`WITH items AS (${invitationItems}), inserted AS (
    INSERT INTO product_reviews (order_item_id, rating, author_name, comment, verified_by_email)
    SELECT id, $4, $5, $6, true FROM items WHERE variant_id = $3
    ON CONFLICT (order_item_id) DO UPDATE SET rating = EXCLUDED.rating,
      author_name = EXCLUDED.author_name, comment = EXCLUDED.comment, status = 'pending',
      verified_by_email = true, created_at = now()
    WHERE NOT product_reviews.verified_by_email RETURNING order_item_id
  ) SELECT EXISTS (SELECT 1 FROM items WHERE variant_id = $3) AS eligible,
    EXISTS (SELECT 1 FROM inserted) AS inserted`, [digest, proof, variantId, rating, name.trim(), comment.trim()]);
  if (!rows[0].eligible) fail('review_invalid_link', 404);
  return { submitted: true, alreadySubmitted: !rows[0].inserted };
}

export async function productReviews(db, variantId) {
  const { rows } = await db.query(`SELECT r.rating, r.author_name AS name, r.comment,
    count(*) OVER ()::integer AS count, round(avg(r.rating) OVER (), 1)::float8 AS average
    FROM product_reviews r JOIN order_items i ON i.id = r.order_item_id
    JOIN orders o ON o.id = i.order_id
    WHERE i.variant_id = $1 AND r.status = 'published' AND r.verified_by_email AND ${eligible}
    ORDER BY r.created_at DESC, r.order_item_id LIMIT 20`, [variantId]);
  return { count: rows[0]?.count ?? 0, average: rows[0]?.average ?? null,
    reviews: rows.map(({ rating, name, comment }) => ({ rating, name, comment })) };
}

export async function adminProductReviews(db) {
  const { rows } = await db.query(`SELECT r.order_item_id AS id, r.rating, r.author_name AS name,
    r.comment, r.status, i.name AS product, i.variant_label AS label, o.number
    FROM product_reviews r JOIN order_items i ON i.id = r.order_item_id
    JOIN orders o ON o.id = i.order_id WHERE r.verified_by_email AND ${eligible}
    ORDER BY (r.status = 'pending') DESC, r.created_at DESC LIMIT 100`);
  return rows;
}

export async function moderateProductReview(db, id, status) {
  if (!['published', 'hidden'].includes(status)) fail('review_invalid_input', 400);
  const { rowCount } = await db.query(`UPDATE product_reviews r SET status = $2
    FROM order_items i JOIN orders o ON o.id = i.order_id
    WHERE r.order_item_id = $1 AND i.id = r.order_item_id AND r.verified_by_email AND ${eligible}`, [id, status]);
  if (!rowCount) fail('review_not_found', 404);
}
