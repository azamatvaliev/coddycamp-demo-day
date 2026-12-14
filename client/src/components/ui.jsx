import { useEffect } from 'react';
import { AlertTriangle, Inbox, Loader2, X } from 'lucide-react';
import { deadlineState, fmtDate } from '../utils/date';
import { priorityLabel, statusLabel } from '../utils/constants';
import { useT } from '../i18n/LangContext';

export function Spinner({ label }) {
  const { t } = useT();
  return (
    <div className="state">
      <Loader2 className="spin" size={28} />
      <span>{label || t('common.loading')}</span>
    </div>
  );
}

export function Skeleton({ rows = 4 }) {
  return (
    <div className="skeleton-list" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton" />)}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="state empty">
      <span className="state-icon"><Icon size={34} strokeWidth={1.5} /></span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  const { t } = useT();
  return (
    <div className="state error">
      <span className="state-icon"><AlertTriangle size={32} /></span>
      <h3>{t('common.error')}</h3>
      <p>{message}</p>
      {onRetry && <button className="btn" onClick={onRetry}>{t('common.retry')}</button>}
    </div>
  );
}

export function Modal({ title, onClose, children, width = 560 }) {
  const { t } = useT();
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: width }} role="dialog" aria-modal="true">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t('common.close')}><X size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, text, confirmText, onConfirm, onClose, busy }) {
  const { t } = useT();
  return (
    <Modal title={title || t('common.confirm')} onClose={onClose} width={420}>
      <p className="muted">{text}</p>
      <div className="form-actions">
        <button className="btn ghost" onClick={onClose} disabled={busy}>{t('common.cancel')}</button>
        <button className="btn danger" onClick={onConfirm} disabled={busy}>
          {busy && <Loader2 className="spin" size={16} />} {confirmText || t('common.delete')}
        </button>
      </div>
    </Modal>
  );
}

export const StatusBadge = ({ status }) => <span className={`badge st-${status}`}>{statusLabel(status)}</span>;
export const PriorityBadge = ({ priority }) => (
  <span className={`badge pr-${priority}`}><i className="dot" />{priorityLabel(priority)}</span>
);

export function DeadlineLabel({ deadline, status }) {
  if (!deadline) return <span className="muted">—</span>;
  const st = deadlineState(deadline, status);
  return (
    <span className={`deadline ${st ? `dl-${st.kind}` : ''}`} title={st?.text}>
      {fmtDate(deadline)}
      {st && st.kind !== 'ok' && <small>{st.text}</small>}
    </span>
  );
}

export function Avatar({ user, size = 32 }) {
  if (!user) return null;
  const initials = user.name?.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();
  return user.avatar ? (
    <img className="avatar" src={user.avatar} alt={user.name} title={user.name} style={{ width: size, height: size }} />
  ) : (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }} title={user.name}>{initials}</span>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      {label && <span className="field-label">{label}</span>}
      {children}
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useT();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Language">
      {['uz', 'ru'].map((l) => (
        <button key={l} className={lang === l ? 'active' : ''} onClick={() => setLang(l)}>{l === 'uz' ? 'O\'zb' : 'Рус'}</button>
      ))}
    </div>
  );
}
