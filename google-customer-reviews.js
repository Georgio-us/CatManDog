const shownSessions = new Set();
let platform;

function loadGooglePlatform(language) {
  if (window.gapi?.load) return Promise.resolve(window.gapi);
  platform ||= new Promise((resolve, reject) => {
    window.___gcfg = { ...window.___gcfg, lang: language === 'ru' ? 'ru' : 'es' };
    const script = document.createElement('script');
    window.catManDogReviewPlatformReady = () => {
      delete window.catManDogReviewPlatformReady;
      resolve(window.gapi);
    };
    script.src = 'https://apis.google.com/js/platform.js?onload=catManDogReviewPlatformReady';
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.onerror = () => {
      delete window.catManDogReviewPlatformReady;
      platform = undefined;
      reject(new Error('Google Customer Reviews unavailable'));
    };
    document.body.append(script);
  });
  return platform;
}

export async function showCheckoutReview(sessionId, language) {
  if (typeof window === 'undefined' || !/^cs_live_[A-Za-z0-9]+$/.test(sessionId) ||
      shownSessions.has(sessionId)) return;
  const confirmation = location.href;
  if (!confirmation.includes('session_id=' + sessionId)) return;
  shownSessions.add(sessionId);
  try {
    const response = await fetch('/api/checkout/google-customer-reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId })
    });
    if (!response.ok) return;
    const { optIn } = await response.json();
    if (!optIn || location.href !== confirmation) return;
    const google = await loadGooglePlatform(language);
    google.load('surveyoptin', () => {
      if (location.href === confirmation) google.surveyoptin.render(optIn);
    });
  } catch { /* The optional survey must not affect order confirmation. */ }
}
