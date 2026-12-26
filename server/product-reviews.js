import { translateFor } from '../locale.js';
import { seoProducts } from '../seo-products.js';
import { heyboConfirmationFamilies } from '../heybopet-merchandising.js';
import { randomBytes } from 'node:crypto';
import { tokenDigest } from './auth.js';
import { sendProductReviewAccess } from './email.js';
import { merchantImageUrl } from './merchant-image-urls.js';

const eligible = "o.status = 'delivered' AND o.payment_status = 'paid' AND NOT o.is_test";
const verified = '(r.verified_by_email OR r.verified_by_invitation)';

function fail(code, status) {
  throw Object.assign(new Error(code), { status });
}

export async function createReviewInvitation(db, orderId) {
  const token = randomBytes(32).toString('hex');
  const { rows } = await db.query(`INSERT INTO product_review_invitations (token_hash, order_id, direct_access)
    SELECT $1, o.id, true FROM orders o WHERE o.id = $2 AND ${eligible}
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
    FROM orders o WHERE t.token_hash = $1 AND t.order_id = o.id AND t.expires_at > now() AND NOT t.direct_access
      AND ${eligible} AND (t.proof_sent_at IS NULL OR t.proof_sent_at < now() - interval '2 minutes')
    RETURNING o.email, o.locale`, [invitation, proofHash]);
  if (!rows.length) {
    const existing = await db.query(`SELECT 1 FROM product_review_invitations t JOIN orders o ON o.id = t.order_id
      WHERE t.token_hash = $1 AND t.expires_at > now() AND NOT t.direct_access AND ${eligible}`, [invitation]);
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

const invitationItems = `SELECT DISTINCT ON (i.variant_id) i.id, i.variant_id, i.name, i.variant_label, o.id AS order_id, o.number, o.locale,
    t.direct_access
  FROM product_review_invitations t
  JOIN orders o ON o.id = t.order_id
  JOIN order_items i ON i.order_id = o.id
  WHERE t.token_hash = $1 AND t.expires_at > now()
    AND (t.direct_access OR (t.proof_hash = $2 AND t.proof_sent_at > now() - interval '24 hours'))
    AND ${eligible} AND i.unit_price_cents > 0
  ORDER BY i.variant_id, i.id`;

export async function reviewInvitation(db, token, proof) {
  const digest = invitationDigest(token);
  const { rows } = await db.query(`SELECT i.variant_id AS "variantId", i.name, i.locale,
    i.variant_label AS label, coalesce(${verified}, false) AS submitted,
    EXISTS (SELECT 1 FROM store_reviews s WHERE s.order_id=i.order_id) AS store_submitted,
    v.image_path AS variant_image, p.image_path AS product_image
    FROM (${invitationItems}) i LEFT JOIN product_reviews r ON r.order_item_id = i.id
    JOIN order_items source ON source.id = i.id
    LEFT JOIN catalog_variants v ON v.id = i.variant_id
    LEFT JOIN catalog_products p ON p.id = source.product_id`,
  [digest, proof ? invitationDigest(proof) : null]);
  if (!rows.length) {
    const legacy = await db.query(`SELECT 1 FROM product_review_invitations t JOIN orders o ON o.id = t.order_id
      WHERE t.token_hash = $1 AND t.expires_at > now() AND NOT t.direct_access AND ${eligible}`, [digest]);
    if (legacy.rowCount) fail('review_email_required', 403);
    fail('review_invalid_link', 404);
  }
  const items = rows.map(({ variant_image, product_image, store_submitted, locale, ...item }) => {
    const image = [variant_image, product_image].map(value => merchantImageUrl(value)
      ?.replace(/^https:\/\/catmandog\.es(?=\/)/u, ''))
      .find(value => /^(?:\/(?:assets|media)\/|https:\/\/img\.catmandog\.es\/)/u.test(value || ''));
    const lang = ['ru','uk', 'en'].includes(locale) ? locale : 'es';
    return { ...item, name:translateFor(item.name,lang,true), label:translateFor(item.label,lang,true), image: image || '' };
  });
  return { items, storeSubmitted: rows[0].store_submitted };
}

const validRating = rating => Number.isInteger(rating) && rating >= 1 && rating <= 5;
const validName = name => typeof name === 'string' && name.trim().length >= 1 &&
  name.trim().length <= 60 && !/[\u0000-\u001f\u007f]/u.test(name);
const validComment = comment => typeof comment === 'string' && comment.trim().length <= 1200 && !comment.includes('\0');

const validProductComment = text => validComment(text) && /[\p{L}\p{N}]/u.test(text);

export async function submitOrderReviews(db, body) {
  const token = invitationDigest(body?.token);
  const proof = body?.proof ? invitationDigest(body.proof) : null;
  const { name = 'Anonymous', store = null, products } = body;
  if (!validName(name) || (store !== null && (!validRating(store?.rating) || !validComment(store?.comment))) ||
      !Array.isArray(products) || products.length > 50 || (!store && !products.length) ||
      products.some(item => typeof item?.variantId !== 'string' || !item.variantId || item.variantId.length > 200 ||
        !validRating(item.rating) || !validProductComment(item.comment)) ||
      new Set(products.map(item => item.variantId)).size !== products.length) fail('review_invalid_input', 400);
  const entries = products.map(item => ({ variantid: item.variantId, rating: item.rating, comment: item.comment.trim() }));
  const { rows: [result] } = await db.query(`WITH items AS (${invitationItems}),
    requested AS (SELECT * FROM jsonb_to_recordset($3::jsonb) AS p(variantid text, rating smallint, comment text)),
    allowed AS (SELECT DISTINCT order_id, number FROM items
      WHERE NOT EXISTS (SELECT 1 FROM requested p WHERE NOT EXISTS (
        SELECT 1 FROM items i WHERE i.variant_id=p.variantid))),
    store_insert AS (
      INSERT INTO store_reviews (order_id, rating, author_name, comment)
      SELECT order_id, $5, $4, $6 FROM allowed WHERE $5::smallint IS NOT NULL
      ON CONFLICT (order_id) DO NOTHING RETURNING order_id
    ), product_insert AS (
      INSERT INTO product_reviews (order_item_id, rating, author_name, comment, verified_by_email, verified_by_invitation)
      SELECT i.id, p.rating, $4, p.comment, NOT i.direct_access, i.direct_access
      FROM requested p JOIN items i ON i.variant_id=p.variantid JOIN allowed a ON a.order_id=i.order_id
      ON CONFLICT (order_item_id) DO UPDATE SET rating=EXCLUDED.rating, author_name=EXCLUDED.author_name,
        comment=EXCLUDED.comment, status='pending', created_at=now(),
        verified_by_email=EXCLUDED.verified_by_email, verified_by_invitation=EXCLUDED.verified_by_invitation
      WHERE NOT (product_reviews.verified_by_email OR product_reviews.verified_by_invitation) RETURNING order_item_id
    ) SELECT EXISTS(SELECT 1 FROM allowed) AS allowed,
      (SELECT number FROM allowed) AS number,
      EXISTS(SELECT 1 FROM store_insert) AS store_added,
      (SELECT count(*)::integer FROM product_insert) AS products_added`,
  [token, proof, JSON.stringify(entries), name.trim(), store?.rating ?? null, store?.comment.trim() ?? '']);
  if (!result.allowed) fail('review_invalid_link', 404);
  return { submitted: true, alreadySubmitted: !result.store_added && !result.products_added,
    ...(result.store_added || result.products_added ? {
      notification: { number: result.number, storeRating: result.store_added ? store.rating : null, products: result.products_added }
    } : {}) };
}

export async function submitProductReview(db, body) {
  const digest = invitationDigest(body?.token);
  const proof = body?.proof ? invitationDigest(body.proof) : null;
  const { variantId, rating, name, comment } = body;
  if (typeof variantId !== 'string' || !variantId || variantId.length > 200 ||
      !validRating(rating) || !validName(name) || !validProductComment(comment)) fail('review_invalid_input', 400);

  const { rows } = await db.query(`WITH items AS (${invitationItems}), inserted AS (
    INSERT INTO product_reviews (order_item_id, rating, author_name, comment, verified_by_email, verified_by_invitation)
    SELECT id, $4, $5, $6, NOT direct_access, direct_access FROM items WHERE variant_id = $3
    ON CONFLICT (order_item_id) DO UPDATE SET rating = EXCLUDED.rating,
      author_name = EXCLUDED.author_name, comment = EXCLUDED.comment, status = 'pending',
      verified_by_email = EXCLUDED.verified_by_email, verified_by_invitation = EXCLUDED.verified_by_invitation,
      created_at = now()
    WHERE NOT (product_reviews.verified_by_email OR product_reviews.verified_by_invitation) RETURNING order_item_id
  ) SELECT EXISTS (SELECT 1 FROM items WHERE variant_id = $3) AS eligible,
    (SELECT json_build_object('number', i.number, 'product', i.name, 'rating', $4::integer)
      FROM inserted r JOIN items i ON i.id = r.order_item_id) AS notification`,
  [digest, proof, variantId, rating, name.trim(), comment.trim()]);
  if (!rows[0].eligible) fail('review_invalid_link', 404);
  return { submitted: true, alreadySubmitted: !rows[0].notification, notification: rows[0].notification };
}

export async function productReviews(db, variantId) {
  const { rows } = await db.query(`SELECT r.rating, r.author_name AS name, r.comment,
    count(*) OVER ()::integer AS count, round(avg(r.rating) OVER (), 1)::float8 AS average
    FROM product_reviews r JOIN order_items i ON i.id = r.order_item_id
    JOIN orders o ON o.id = i.order_id
    WHERE i.variant_id = $1 AND r.status = 'published' AND ${verified} AND ${eligible}
    ORDER BY r.created_at DESC, r.order_item_id LIMIT 20`, [variantId]);
  return { count: rows[0]?.count ?? 0, average: rows[0]?.average ?? null,
    reviews: rows.map(({ rating, name, comment }) => ({ rating, name, comment })) };
}

export async function storeReviews(db) {
  const { rows } = await db.query(`SELECT r.rating, r.author_name AS name, r.comment,
    count(*) OVER ()::integer AS count, round(avg(r.rating) OVER (), 1)::float8 AS average
    FROM store_reviews r JOIN orders o ON o.id=r.order_id
    WHERE r.status='published' AND ${eligible}
    ORDER BY r.created_at DESC, r.order_id LIMIT 20`);
  return { count: rows[0]?.count ?? 0, average: rows[0]?.average ?? null,
    reviews: rows.map(({ rating, name, comment }) => ({ rating, name, comment })) };
}

// Count across the whole history, separately from the paginated moderation list.
// This is a local preparation check. Google evaluates the feed independently.
export async function productRatingsProgress(db) {
  const pages = seoProducts.filter(p => p.path && !heyboConfirmationFamilies.has(p.id)).map(p => p.id);
  const { rows } = await db.query(`SELECT reason, count(*)::int AS total FROM (
    SELECT CASE
      WHEN r.status = 'pending' THEN 'pending'
      WHEN r.status = 'hidden' THEN 'hidden'
      WHEN r.comment !~ '[^[:space:]]' THEN 'blank'
      WHEN NOT coalesce(v.active AND p.active AND p.id=ANY($1::text[]),false) THEN 'missingPage'
      ELSE 'ready' END AS reason
    FROM product_reviews r JOIN order_items i ON i.id=r.order_item_id
    JOIN orders o ON o.id=i.order_id
    LEFT JOIN catalog_variants v ON v.id=i.variant_id AND v.product_id=i.product_id
    LEFT JOIN catalog_products p ON p.id=v.product_id
    WHERE ${verified} AND ${eligible} AND i.unit_price_cents > 0
  ) candidates GROUP BY reason`, [pages]);
  return {ready:0, pending:0, hidden:0, blank:0, missingPage:0,
    ...Object.fromEntries(rows.map(({reason,total})=>[reason,total]))};
}

export async function adminProductReviews(db) {
  const { rows } = await db.query(`SELECT r.order_item_id AS id, r.rating, r.author_name AS name,
    r.comment, r.status, i.name AS product, i.variant_label AS label, o.number
    FROM product_reviews r JOIN order_items i ON i.id = r.order_item_id
    JOIN orders o ON o.id = i.order_id WHERE ${verified} AND ${eligible}
    ORDER BY (r.status = 'pending') DESC, r.created_at DESC LIMIT 100`);
  return rows;
}

export async function adminStoreReviews(db) {
  const { rows } = await db.query(`SELECT r.order_id AS id, r.rating, r.author_name AS name, r.comment,
    r.status, o.number FROM store_reviews r JOIN orders o ON o.id=r.order_id WHERE ${eligible}
    ORDER BY (r.status='pending') DESC, r.created_at DESC LIMIT 100`);
  return rows;
}

export async function moderateStoreReview(db, id, status) {
  if (!['published', 'hidden'].includes(status)) fail('review_invalid_input', 400);
  const { rowCount } = await db.query(`UPDATE store_reviews r SET status=$2 FROM orders o
    WHERE r.order_id=$1 AND o.id=r.order_id AND ${eligible}`, [id, status]);
  if (!rowCount) fail('review_not_found', 404);
}

export async function moderateProductReview(db, id, status) {
  if (!['published', 'hidden'].includes(status)) fail('review_invalid_input', 400);
  const { rowCount } = await db.query(`UPDATE product_reviews r SET status = $2
    FROM order_items i JOIN orders o ON o.id = i.order_id
    WHERE r.order_item_id = $1 AND i.id = r.order_item_id AND ${verified} AND ${eligible}`, [id, status]);
  if (!rowCount) fail('review_not_found', 404);
}
