import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Laptop, Loader2, LogOut, Monitor, ShieldCheck, Smartphone, Tablet } from 'lucide-react';
import { authApi, errorMessage } from '../api/client';
import { useT } from '../i18n/LangContext';
import { fmtDateTime } from '../utils/date';
import { Skeleton } from './ui';

// User-Agent'dan qurilma va brauzer nomini aniqlash
function parseUA(ua = '') {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android'
    : /Mac OS X|Macintosh/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /YaBrowser/.test(ua) ? 'Yandex'
    : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari'
    : /curl|Postman|axios|node/i.test(ua) ? 'API' : '';
  const Icon = /iPhone|Android.*Mobile/.test(ua) ? Smartphone : /iPad|Tablet/.test(ua) ? Tablet : /Mac|Windows|Linux/.test(ua) ? Laptop : Monitor;
  return { name: [browser, os].filter(Boolean).join(' · '), Icon };
}

export default function SessionsCard() {
  const { t } = useT();
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => authApi.sessions().then(setList).catch((e) => toast.error(errorMessage(e))), []);
  useEffect(() => { load(); }, [load]);

  const revoke = async (s) => {
    setBusy(s._id);
    try { await authApi.revokeSession(s._id); setList((l) => l.filter((x) => x._id !== s._id)); toast.success(t('a2.revoked')); }
    catch (e) { toast.error(errorMessage(e)); } finally { setBusy(null); }
  };
  const revokeOthers = async () => {
    setBusy('all');
    try { const r = await authApi.revokeOthers(); toast.success(t('a2.revokedOthers', { n: r.revoked })); load(); }
    catch (e) { toast.error(errorMessage(e)); } finally { setBusy(null); }
  };

  const via = { google: t('a2.viaGoogle'), password: t('a2.viaPassword'), reset: t('a2.viaReset') };
  const others = list?.filter((s) => !s.current).length || 0;

  return (
    <div className="card sessions">
      <div className="card-title-row">
        <h3 className="card-title"><ShieldCheck size={18} /> {t('a2.sessions')}</h3>
        {others > 0 && (
          <button className="btn ghost danger sm" onClick={revokeOthers} disabled={busy === 'all'}>
            {busy === 'all' ? <Loader2 className="spin" size={14} /> : <LogOut size={14} />} {t('a2.revokeOthers')}
          </button>
        )}
      </div>
      <p className="muted xs" style={{ marginTop: -8, marginBottom: 12 }}>{t('a2.sessionsSub')}</p>
      {!list ? <Skeleton rows={2} /> : (
        <ul className="session-list">
          {list.map((s) => {
            const { name, Icon } = parseUA(s.userAgent);
            return (
              <li key={s._id} className={s.current ? 'current' : ''}>
                <span className="session-icon"><Icon size={20} /></span>
                <div className="session-info">
                  <b>{name || t('a2.unknownDevice')} {s.current && <span className="tag-current">{t('a2.current')}</span>}</b>
                  <small>{via[s.method]}{s.remember ? ` · ${t('a2.remembered')}` : ''} · IP {s.ip?.replace('::ffff:', '') || '—'}</small>
                  <small>{t('a2.lastActive', { d: fmtDateTime(s.lastUsedAt) })}</small>
                </div>
                {!s.current && (
                  <button className="btn ghost sm" onClick={() => revoke(s)} disabled={busy === s._id}>
                    {busy === s._id ? <Loader2 className="spin" size={14} /> : <LogOut size={14} />} {t('a2.revoke')}
                  </button>
                )}
              </li>
            );
          })}
          {others === 0 && <li className="muted xs no-others">{t('a2.noOthers')}</li>}
        </ul>
      )}
    </div>
  );
}
