import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Building2, Camera, Loader2, Mail, Phone, Trash2 } from 'lucide-react';
import { authApi, errorMessage, fieldErrors } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useT } from '../i18n/LangContext';
import { Avatar, Field, LangSwitch } from '../components/ui';
import SessionsCard from '../components/SessionsCard';
import { ROLE_VALUES, roleLabel } from '../utils/constants';
import { fmtDate } from '../utils/date';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { theme, toggle } = useTheme();
  const { t } = useT();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [info, setInfo] = useState({ name: user.name, company: user.company || '', phone: user.phone || '', role: user.role || 'manager' });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [sessKey, setSessKey] = useState(0);

  const onFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return toast.error(t('v.imageType'));
    if (file.size > 1024 * 1024) return toast.error(t('v.imageSize'));
    setUploading(true);
    try {
      setUser(await authApi.uploadAvatar(file));
      toast.success(t('profile.avatarUpdated'));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const removeAvatar = async () => {
    try { setUser(await authApi.removeAvatar()); toast.success(t('profile.avatarRemoved')); } catch (err) { toast.error(errorMessage(err)); }
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (info.name.trim().length < 2) errs.name = t('v.name');
    if (info.phone.trim() && !/^\+?[\d\s()-]{7,20}$/.test(info.phone.trim())) errs.phone = t('v.phone');
    if (pwd.newPassword) {
      if (user.hasPassword && !pwd.currentPassword) errs.currentPassword = t('v.currentPwd');
      if (pwd.newPassword.length < 6) errs.newPassword = t('v.pwdLen');
      else if (!/\d/.test(pwd.newPassword)) errs.newPassword = t('v.pwdDigit');
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const r = await authApi.updateMeFull({
        name: info.name.trim(), company: info.company.trim(), phone: info.phone.trim(), role: info.role,
        ...(pwd.newPassword ? pwd : {}),
      });
      setUser(r.user);
      setPwd({ currentPassword: '', newPassword: '' });
      toast.success(r.revokedSessions ? t('a2.pwdChangedOthers', { n: r.revokedSessions }) : t('profile.saved'));
      if (pwd.newPassword) setSessKey((k) => k + 1);
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => setInfo({ ...info, [k]: e.target.value });

  return (
    <div className="page narrow">
      <div className="page-head"><h1>{t('profile.title')}</h1></div>
      <div className="card profile-card">
        <div className="profile-top">
          <div className="avatar-edit">
            <Avatar user={user} size={96} />
            <button className="avatar-cam" onClick={() => fileRef.current.click()} disabled={uploading} aria-label={t('profile.upload')} title={t('profile.upload')}>
              {uploading ? <Loader2 className="spin" size={16} /> : <Camera size={16} />}
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={onFile} />
          </div>
          <div>
            <h2>{user.name}</h2>
            <span className="tag-shared">{roleLabel(user.role)}</span>
            <p className="muted contact-line"><Mail size={14} /> {user.email}</p>
            {user.company && <p className="muted contact-line"><Building2 size={14} /> {user.company}</p>}
            {user.googleLinked && <span className="tag-google">G · {t('a2.googleLinked')}</span>}
            {user.phone && <p className="muted contact-line"><Phone size={14} /> {user.phone}</p>}
            <p className="muted xs">{t('profile.since', { d: fmtDate(user.createdAt) })}</p>
            {user.avatar && <button className="btn ghost sm danger" onClick={removeAvatar}><Trash2 size={14} /> {t('profile.removeAvatar')}</button>}
          </div>
        </div>

        <form className="form" onSubmit={save} noValidate>
          <div className="grid-2">
            <Field label={t('auth.name')} error={errors.name}><input value={info.name} onChange={set('name')} maxLength={50} /></Field>
            <Field label={t('profile.role')} error={errors.role}>
              <select value={info.role} onChange={set('role')}>
                {ROLE_VALUES.map((r) => <option key={r} value={r}>{roleLabel(r)}</option>)}
              </select>
            </Field>
            <Field label={t('auth.company')} error={errors.company}><input value={info.company} onChange={set('company')} maxLength={100} /></Field>
            <Field label={t('auth.phone')} error={errors.phone}><input type="tel" value={info.phone} onChange={set('phone')} maxLength={20} placeholder="+998" /></Field>
          </div>
          <h3 className="card-title mt">{user.hasPassword ? t('profile.changePwd') : t('a2.setFirstPassword')}</h3>
          {!user.hasPassword && <p className="muted xs" style={{ marginTop: -8 }}>{t('a2.setFirstHint')}</p>}
          <div className="grid-2">
            {user.hasPassword && (
            <Field label={t('profile.currentPwd')} error={errors.currentPassword}>
              <input type="password" autoComplete="current-password" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} />
            </Field>
            )}
            <Field label={t('profile.newPwd')} error={errors.newPassword}>
              <input type="password" autoComplete="new-password" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} />
            </Field>
          </div>
          <div className="form-actions">
            <button className="btn primary" disabled={busy}>{busy && <Loader2 className="spin" size={16} />} {t('common.save')}</button>
          </div>
        </form>

        <div className="setting-row">
          <div><b>{t('profile.language')}</b><p className="muted xs">{t('profile.languageText')}</p></div>
          <LangSwitch className="dark" />
        </div>
        <div className="setting-row">
          <div><b>{t('profile.theme')}</b><p className="muted xs">{t('profile.themeText')}</p></div>
          <button className={`switch-btn ${theme === 'dark' ? 'on' : ''}`} onClick={toggle} aria-label={t('profile.theme')}><i /></button>
        </div>
      </div>
      <SessionsCard key={sessKey} />
    </div>
  );
}
