import { useEffect, useRef, useState } from 'react';
import { authApi } from '../api/client';
import { useT } from '../i18n/LangContext';

let configPromise = null;
const getConfig = () => (configPromise ||= authApi.config().catch(() => ({})));

let scriptPromise = null;
const loadGsi = () => (scriptPromise ||= new Promise((resolve, reject) => {
  if (window.google?.accounts?.id) return resolve();
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  s.onload = resolve;
  s.onerror = reject;
  document.head.appendChild(s);
}));

const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

// "Google bilan kirish": Google Identity Services. Client ID serverdan olinadi (GOOGLE_CLIENT_ID)
export default function GoogleButton({ onCredential, label }) {
  const { t, lang } = useT();
  const ref = useRef(null);
  const cb = useRef(onCredential);
  cb.current = onCredential;
  const [clientId, setClientId] = useState(undefined);

  useEffect(() => { getConfig().then((c) => setClientId(c.googleClientId || null)); }, []);

  useEffect(() => {
    if (!clientId || !ref.current) return;
    let cancelled = false;
    loadGsi().then(() => {
      if (cancelled || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (resp) => cb.current(resp.credential),
        ux_mode: 'popup',
      });
      ref.current.innerHTML = '';
      window.google.accounts.id.renderButton(ref.current, {
        theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', locale: lang, width: ref.current.offsetWidth || 360,
      });
    }).catch(() => setClientId(null));
    return () => { cancelled = true; };
  }, [clientId, lang]);

  if (clientId === undefined) return <div className="google-btn placeholder" />;
  if (!clientId) {
    // Sozlanmagan: tugma ko'rinadi, lekin bosilganda tushuntirish chiqadi
    return (
      <button type="button" className="google-btn" onClick={() => cb.current(null)} title={t('a2.googleOff')}>
        <GoogleLogo /> {label || t('a2.google')}
      </button>
    );
  }
  return <div className="google-gsi" ref={ref} />;
}
