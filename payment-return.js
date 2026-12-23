// One active session, one request at a time. Manual refresh never restarts the retry budget.
export function createPaymentReturn({ render, onPaid, request = fetch, delays = [2000,3000,5000,10000,15000,25000] }) {
  let current;
  function stop() {
    if (!current) return;
    clearTimeout(current.timer);
    current.controller?.abort();
    current = undefined;
  }
  async function check(session) {
    if (session !== current || session.busy || session.done) return;
    clearTimeout(session.timer);
    session.busy = true;
    const controller = session.controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await request('/api/checkout/status?session_id=' + encodeURIComponent(session.id),
        { credentials:'same-origin', cache:'no-store', signal:controller.signal });
      if (!response.ok) throw new Error('Status unavailable');
      const result = await response.json();
      if (current !== session) return;
      if (!result?.paymentStatus) throw new Error('Missing payment status');
      session.order = result;
      session.error = false;
      session.done = ['paid','failed'].includes(result.paymentStatus);
    } catch {
      if (current !== session) return;
      session.error = true;
    } finally {
      clearTimeout(timeout);
      session.busy = false;
    }
    if (!session.done && session.attempt < delays.length) {
      session.timer = setTimeout(() => check(session), delays[session.attempt++]);
    } else session.timer = null;
    if (session.order?.paymentStatus === 'paid') onPaid(session.id, session.order);
    if (current === session) render();
  }
  function watch(id) {
    if (current?.id !== id) {
      stop();
      current = { id, attempt:0 };
      void check(current);
    }
    return current;
  }
  return { watch, stop, refresh() { if (current) return check(current); } };
}
