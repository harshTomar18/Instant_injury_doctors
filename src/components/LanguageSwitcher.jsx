import { useEffect, useState } from 'react';

function getStoredLanguage() {
  if (typeof document === 'undefined') return 'en';
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (match && decodeURIComponent(match[1]).endsWith('/es')) return 'es';
  return 'en';
}

function setGoogleTransCookie(lang) {
  const val = lang === 'es' ? '/en/es' : '/en/en';
  document.cookie = `googtrans=${val}; path=/; SameSite=Lax`;
  if (window.location.hostname && window.location.hostname !== 'localhost') {
    document.cookie = `googtrans=${val}; domain=${window.location.hostname}; path=/; SameSite=Lax`;
  }
}

function triggerGoogleTranslate(lang) {
  const combo = document.querySelector('.goog-te-combo');
  if (combo) {
    combo.value = lang;
    combo.dispatchEvent(new Event('change'));
    return true;
  }
  return false;
}

export default function LanguageSwitcher({ mountWidget = false }) {
  const [lang, setLang] = useState(getStoredLanguage);

  useEffect(() => {
    const sync = () => setLang(getStoredLanguage());
    window.addEventListener('app-lang-change', sync);
    return () => window.removeEventListener('app-lang-change', sync);
  }, []);

  const ensureGoogleTranslate = () => {
    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;
      const el = document.getElementById('google_translate_element');
      if (!el || el.childElementCount > 0) return;
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,es',
          autoDisplay: false,
        },
        'google_translate_element'
      );
    };

    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }
  };

  useEffect(() => {
    if (!mountWidget || lang !== 'es') return;
    const idleId = window.requestIdleCallback
      ? window.requestIdleCallback(() => ensureGoogleTranslate())
      : setTimeout(() => ensureGoogleTranslate(), 200);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
    };
  }, [mountWidget, lang]);

  const switchLanguage = (targetLang) => {
    setGoogleTransCookie(targetLang);
    setLang(targetLang);
    window.dispatchEvent(new Event('app-lang-change'));
    if (targetLang === 'es') ensureGoogleTranslate();

    if (!triggerGoogleTranslate(targetLang)) {
      // If Google Translate combo is still loading, retry briefly then reload if needed
      let tries = 0;
      const timer = setInterval(() => {
        tries += 1;
        if (triggerGoogleTranslate(targetLang) || tries >= 10) {
          clearInterval(timer);
          if (tries >= 10 && targetLang === 'es') {
            window.location.reload();
          }
        }
      }, 200);
    }
  };

  return (
    <div className="lang-switcher notranslate" translate="no" role="group" aria-label="Language switcher">
      {mountWidget && <div id="google_translate_element" aria-hidden="true" />}

      <button
        type="button"
        className={`lang-flag-btn${lang === 'en' ? ' is-active' : ''}`}
        onClick={() => switchLanguage('en')}
        title="English"
        aria-label="Switch language to English"
        aria-pressed={lang === 'en'}
      >
        <svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <clipPath id="uk-clip">
            <rect width="60" height="30" />
          </clipPath>
          <g clipPath="url(#uk-clip)">
            <rect width="60" height="30" fill="#012169" />
            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3.2" />
            <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
            <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
          </g>
        </svg>
      </button>

      <button
        type="button"
        className={`lang-flag-btn${lang === 'es' ? ' is-active' : ''}`}
        onClick={() => switchLanguage('es')}
        title="Español"
        aria-label="Cambiar idioma a Español"
        aria-pressed={lang === 'es'}
      >
        <svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="60" height="40" fill="#AA151B" />
          <rect y="10" width="60" height="20" fill="#F1BF00" />
          <rect x="13" y="14" width="8" height="11" rx="2" fill="#AA151B" opacity="0.9" />
          <rect x="15" y="16" width="4" height="7" rx="1" fill="#F1BF00" />
        </svg>
      </button>
    </div>
  );
}
