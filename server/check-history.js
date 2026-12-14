// Store just the changing set of issue keys. Null means the check did not run.
export async function recordChecks(db, scope, keys) {
  if (!keys || !db.connect) return;
  const issues = [...new Set(keys)].sort();
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',['checks/'+scope]);
    await client.query(`WITH last AS (
      SELECT details->'issues' AS issues FROM admin_audit_events
      WHERE action='check_changed' AND target_id=$1 ORDER BY created_at DESC LIMIT 1
    )
    INSERT INTO admin_audit_events(id,action,target_id,details,created_at)
    SELECT gen_random_uuid(),'check_changed',$1,jsonb_build_object('issues',$2::jsonb),clock_timestamp()
    WHERE coalesce((SELECT issues FROM last),'[]'::jsonb)<>$2::jsonb`,
    [scope, JSON.stringify(issues)]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}

export async function recordDashboardChecks(db, dashboard) {
  const { capital, missingDocuments, expenseIssues } = dashboard;
  try {
    await recordChecks(db,'receipts',missingDocuments?.flatMap(d=>d.ids));
    await recordChecks(db,'expenses',expenseIssues?.map(e=>e.problem+'/'+e.id));
    await recordChecks(db,'capital',[
      ...capital.gaps.map(g=>'stock/'+g.id),
      ...capital.differences.map(g=>'cost/'+g.id)
    ]);
  } catch {
    dashboard.historyUnavailable = true;
  }
}
