import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Check, FlaskConical, KeyRound, Loader2, MailCheck } from 'lucide-react';
import { authApi, errorMessage, fieldErrors } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n/LangContext';
import { Field } from '../components/ui';
import { AuthHeader, PasswordInput, strength } from './AuthPages';

const EMAIL_RX = /^\S+@\S+\.\S+$/;

// 6 ta alohida katakli kod kiritish (nusxa qo'yishni ham qo'llaydi)
function CodeInput({ value, onChange, error }) {
  const refs = useRef([]);
  const digits = value.padEnd(6, ' ').slice(0, 6).split('');
  const setAt = (i, d) => {
    const arr = value.padEnd(6, ' ').split('');
    arr[i] = d || ' ';
    onChange(arr.join('').replace(/\s+$/, ''));
  };
  const onKey = (i) => (e) => {
    if (e.key === 'Backspace' && !digits[i].trim() && i > 0) refs.current[i - 1].focus();
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1].focus();
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1].focus();
  };
  const onInput = (i) => (e) => {
    const d = e.target.value.replace(/\D/g, '').slice(-1);
    setAt(i, d);
    if (d && i < 5) refs.current[i + 1].focus();
  };
  const onPaste = (e) => {
    const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (p) { e.preventDefault(); onChange(p); refs.current[Math.min(p.length, 5)].focus(); }
  };
  return (
    <div className={`code-input ${error ? 'has-error' : ''}`} onPaste={onPaste}>
      {digits.map((d, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1} value={d.trim()} onChange={onInput(i)} onKeyDown={onKey(i)} autoFocus={i === 0} aria-label={`${i + 1}`} />
      ))}
    </div>
  );
}

export default function ForgotPassword() {
  const { t } = useT();
  const { user, applyAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(location.state?.email || '');
  const [code, setCode] = useState('');
  const [pwd, setPwd] = useState({ password: '', confirm: '' });
  const [devCode, setDevCode] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return undefined;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  if (user) return <Navigate to="/" replace />;

  const send = async (e) => {
    e?.preventDefault();
    if (!EMAIL_RX.test(email.trim())) return setErrors({ email: t('v.email') });
    setBusy(true);
    setErrors({});
    try {
      const r = await authApi.forgot(email.trim());
      setDevCode(r.devCode || null);
      setStep(2);
      setCode('');
      setCooldown(60);
      toast.success(t('a2.codeSent', { e: email.trim() }));
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\d{6}$/.test(code)) errs.code = t('a2.vCode');
    if (pwd.password.length < 6) errs.password = t('v.pwdLen');
    else if (!/\d/.test(pwd.password)) errs.password = t('v.pwdDigit');
    if (pwd.confirm !== pwd.password) errs.confirm = t('v.pwdMatch');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      applyAuth(await authApi.reset({ email: email.trim(), code, password: pwd.password }), false);
      toast.success(t('a2.resetDone'));
      navigate('/', { replace: true });
    } catch (err) {
      setErrors({ ...fieldErrors(err), ...(err.response?.data?.code ? { code: errorMessage(err) } : {}) });
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const st = strength(pwd.password);

  return (
    <div className="auth-page">
      <AuthHeader right={<Link to="/login" className="btn ghost sm">{t('auth.login')}</Link>} />
      <div className="container center-wrap">
        <section className="auth-card forgot-card">
          <div className="auth-card-head">
            <span className="auth-icon">{step === 1 ? <KeyRound size={22} /> : <MailCheck size={22} />}</span>
            <div>
              <h2>{step === 1 ? t('a2.forgotTitle') : t('a2.codeTitle')}</h2>
              <p className="muted">{step === 1 ? t('a2.forgotSub') : t('a2.codeSent', { e: email })}</p>
            </div>
          </div>

          <ol className="stepper mini">
            <li className={step === 1 ? 'active' : 'done'}><span>{step > 1 ? <Check size={13} /> : 1}</span>{t('a2.step1')}</li>
            <li className={step === 2 ? 'active' : ''}><span>2</span>{t('a2.step2')}</li>
          </ol>

          {step === 1 ? (
            <form className="form" onSubmit={send} noValidate>
              <Field label={t('auth.email')} error={errors.email}>
                <input type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({}); }} placeholder="name@company.uz" autoFocus />
              </Field>
              <button className="btn primary block lg" disabled={busy}>{busy && <Loader2 className="spin" size={18} />} {t('a2.sendCode')}</button>
            </form>
          ) : (
            <form className="form" onSubmit={reset} noValidate>
              {devCode && (
                <div className="alert dev">
                  <FlaskConical size={18} />
                  <div><span>{t('a2.devCode')}</span> <b className="dev-code" onClick={() => setCode(devCode)} title="↓">{devCode}</b><small>{t('a2.devHint')}</small></div>
                </div>
              )}
              <div className="field">
                <span className="field-label">{t('a2.code')}</span>
                <CodeInput value={code} onChange={(c) => { setCode(c); setErrors({ ...errors, code: undefined }); }} error={errors.code} />
                {errors.code && <span className="field-error">{errors.code}</span>}
              </div>
              <Field label={t('a2.newPassword')} error={errors.password} hint={t('auth.pwdHint')}>
                <PasswordInput autoComplete="new-password" value={pwd.password} onChange={(e) => setPwd({ ...pwd, password: e.target.value })} />
              </Field>
              {pwd.password && <div className={`pwd-meter s${st}`}><i /><i /><i /><span>{[null, t('auth.pwdWeak'), t('auth.pwdMedium'), t('auth.pwdStrong')][st]}</span></div>}
              <Field label={t('auth.confirm')} error={errors.confirm}>
                <PasswordInput autoComplete="new-password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} />
              </Field>
              <button className="btn primary block lg" disabled={busy}>{busy && <Loader2 className="spin" size={18} />} {t('a2.setPassword')}</button>
              <div className="forgot-links">
                <button type="button" className="link sm" onClick={() => setStep(1)}>{t('a2.changeEmail')}</button>
                <button type="button" className="link sm" disabled={cooldown > 0 || busy} onClick={send}>
                  {cooldown > 0 ? t('a2.resendIn', { s: cooldown }) : t('a2.resend')}
                </button>
              </div>
            </form>
          )}
          <Link to="/login" className="back center-link"><ArrowLeft size={16} /> {t('a2.backToLogin')}</Link>
        </section>
      </div>
    </div>
  );
}
