-- Within a transaction, stage expected(id,sku,qty,day,reason,ref,cost,digest)
-- and originals(digest,filename,content) from a reviewed, private manifest.
-- Existing correct attachments need no upload. Never create a stock movement.
DO $$
DECLARE n integer;
BEGIN
  IF NOT EXISTS (SELECT FROM expected) THEN RAISE EXCEPTION 'Empty manifest'; END IF;
  PERFORM 1 FROM expected x JOIN inventory_movements m ON m.id=x.id
    JOIN verified_purchase_costs c ON c.variant_id=m.variant_id
    WHERE m.variant_id=x.sku AND m.delta_on_hand=x.qty AND x.qty>0
      AND m.reason=x.reason AND m.reason IN ('receipt','adjustment')
      AND m.created_at::date=x.day AND c.document_ref=x.ref
      AND c.quantity=x.qty AND c.total_cost_cents=x.cost
      AND NOT EXISTS (SELECT FROM inventory_movements other WHERE other.variant_id=x.sku
        AND other.id<>x.id AND other.delta_on_hand>0)
    ORDER BY m.id FOR UPDATE OF m,c;
  GET DIAGNOSTICS n=ROW_COUNT;
  IF n<>(SELECT count(*) FROM expected) THEN RAISE EXCEPTION 'Movement or cost mismatch'; END IF;
  IF EXISTS (SELECT FROM originals WHERE digest<>encode(sha256(content),'hex'))
    OR EXISTS (SELECT digest FROM expected GROUP BY digest HAVING count(DISTINCT ref)>1)
    OR EXISTS (SELECT ref FROM expected GROUP BY ref HAVING count(DISTINCT digest)>1)
    THEN RAISE EXCEPTION 'Document mismatch'; END IF;
  CREATE TEMP TABLE needed ON COMMIT DROP AS
    SELECT x.* FROM expected x LEFT JOIN inventory_receipt_evidence d ON d.movement_id=x.id
    WHERE d.movement_id IS NULL;
  INSERT INTO inventory_receipt_documents(movement_id,filename,mime,sha256,bytes)
    SELECT DISTINCT ON (x.digest) x.id,f.filename,'application/pdf',x.digest,f.content
    FROM needed x JOIN originals f USING(digest)
    WHERE NOT EXISTS (SELECT FROM inventory_receipt_documents d JOIN expected y ON y.id=d.movement_id
      WHERE d.sha256=x.digest AND y.ref=x.ref)
    ORDER BY x.digest,x.id;
  INSERT INTO inventory_receipt_links(movement_id,document_movement_id)
    SELECT x.id,(SELECT d.movement_id FROM inventory_receipt_documents d JOIN expected y
      ON y.id=d.movement_id WHERE d.sha256=x.digest AND y.ref=x.ref ORDER BY d.movement_id LIMIT 1)
    FROM needed x WHERE NOT EXISTS (SELECT FROM inventory_receipt_documents own WHERE own.movement_id=x.id);
  IF EXISTS (SELECT FROM expected x LEFT JOIN inventory_receipt_evidence d ON d.movement_id=x.id
      WHERE d.sha256 IS DISTINCT FROM x.digest OR encode(sha256(d.bytes),'hex') IS DISTINCT FROM x.digest)
    THEN RAISE EXCEPTION 'Attachment verification failed'; END IF;
  INSERT INTO admin_audit_events(id,action,target_id,details)
    SELECT gen_random_uuid(),'receipt_evidence_linked',ref,
      jsonb_build_object('sha256',digest,'movements',jsonb_agg(id ORDER BY id))
    FROM needed GROUP BY ref,digest;
END $$;
