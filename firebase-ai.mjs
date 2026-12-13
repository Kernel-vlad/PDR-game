import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import { getAI, getGenerativeModel, getTemplateGenerativeModel, GoogleAIBackend } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-ai.js';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app-check.js';

async function connectFirebaseAI() {
  const config = window.PDR_FIREBASE_CONFIG || {};
  const required = ['apiKey', 'projectId', 'appId', 'messagingSenderId'];
  const missing = required.filter((key) => !config[key] || String(config[key]).indexOf('PASTE_') === 0);
  if (missing.length) throw new Error('Додай Firebase web-конфіг у firebase-config.js: ' + missing.join(', '));

  // Use the App Check debug token only on a local development origin.
  // Public deployments must use their registered reCAPTCHA Enterprise key.
  const isLocalDevelopment = ['localhost', '127.0.0.1'].includes(location.hostname);
  const siteKey = window.PDR_RECAPTCHA_ENTERPRISE_SITE_KEY;
  if (isLocalDevelopment) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  } else if (!siteKey || siteKey === 'LOCAL_DEBUG_ONLY') {
    throw new Error('Для публічного сайту вкажи production reCAPTCHA Enterprise site key у firebase-config.js.');
  }

  const app = initializeApp(config);
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(isLocalDevelopment ? (siteKey === 'LOCAL_DEBUG_ONLY' ? 'debug-key' : siteKey) : siteKey),
    isTokenAutoRefreshEnabled: true,
  });

  const ai = getAI(app, { backend: new GoogleAIBackend() });
  return {
    model: getGenerativeModel(ai, { model: 'gemini-3.5-flash-lite' }),
    templateModel: getTemplateGenerativeModel(ai),
  };
}

window.PDR_AI_READY = connectFirebaseAI().catch((error) => {
  console.warn('Firebase AI Logic не підключився:', error);
  window.PDR_AI_ERROR = error.message || String(error);
  return null;
});
