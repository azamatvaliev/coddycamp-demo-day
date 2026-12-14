import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BarChart3, Bell, Briefcase, Check, CheckCircle2, Columns3, Eye, EyeOff,
  Loader2, LogIn, Package, Route, Truck, Users, Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errorMessage, fieldErrors } from '../api/client';
import { Field, LangSwitch } from '../components/ui';
import { Logo } from '../components/Layout';
import { useT } from '../i18n/LangContext';

const EMAIL_RX = /^\S+@\S+\.\S+$/;
const PHONE_RX = /^\+?[\d\s()-]{7,20}$/;

function AuthHeader({ right }) {
  const { t } = useT();
  return (
    <header className="auth-header">
      <div className="container auth-header-inner">
        <Logo />
        <div className="auth-header-right">
          <Link to="/faq" className="hdr-link hide-xs">{t('footer.faq')}</Link>
          <LangSwitch className="dark" />
          {right}
        </div>
      </div>
    </header>
  );
}

function PasswordInput({ value, onChange, ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pwd">
      <input type={show ? 'text' : 'password'} value={value} onChange={onChange} {...rest} />
      <button type="button" className="icon-btn sm" onClick={() => setShow(!show)} aria-label="show password" tabIndex={-1}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function strength(p) {
  let s = 0;
  if (p.length >= 6) s++;
  if (p.length >= 10) s++;
  if (/\d/.test(p) && /[a-zA-Zа-яА-Я]/.test(p)) s++;
  if (/[^a-zA-Z0-9]/.test(p) || /[A-ZА-Я]/.test(p)) s++;
  return Math.min(3, Math.max(p ? 1 : 0, s - (s > 2 ? 1 : 0)));
}

/* ===================== LOGIN ===================== */
export function Login() {
  const { user, login } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const [v, setV] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const doLogin = async (data) => {
    setBusy(true);
    try {
      await login(data);
      toast.success(t('auth.welcome'));
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!EMAIL_RX.test(v.email.trim())) errs.email = t('v.email');
    if (!v.password) errs.password = t('v.passwordRequired');
    setErrors(errs);
    if (!Object.keys(errs).length) doLogin({ email: v.email.trim(), password: v.password });
  };

  const features = [
    { icon: Columns3, text: t('auth.f1') },
    { icon: BarChart3, text: t('auth.f2') },
    { icon: Users, text: t('auth.f3') },
    { icon: Bell, text: t('auth.f4') },
  ];

  return (
    <div className="auth-page">
      <AuthHeader right={<Link to="/register" className="btn accent sm">{t('auth.register')}</Link>} />
      <div className="container login-wrap">
        <section className="login-hero">
          <span className="hero-chip"><Zap size={14} /> LogiTask</span>
          <h1>{t('auth.heroTitle')}</h1>
          <p>{t('auth.heroText')}</p>
          <ul className="feature-list">
            {features.map(({ icon: Icon, text }) => (
              <li key={text}><span><Icon size={18} /></span>{text}</li>
            ))}
          </ul>
          <div className="hero-road" aria-hidden="true"><Truck size={40} className="truck" /></div>
        </section>

        <section className="auth-card">
          <div className="auth-card-head">
            <span className="auth-icon"><LogIn size={22} /></span>
            <div>
              <h2>{t('auth.loginTitle')}</h2>
              <p className="muted">{t('auth.loginSub')}</p>
            </div>
          </div>
          <form onSubmit={submit} noValidate className="form">
            <Field label={t('auth.email')} error={errors.email}>
              <input type="email" autoComplete="email" value={v.email} placeholder="name@company.uz" autoFocus
                onChange={(e) => { setV({ ...v, email: e.target.value }); setErrors({}); }} />
            </Field>
            <Field label={t('auth.password')} error={errors.password}>
              <PasswordInput autoComplete="current-password" value={v.password} placeholder="••••••"
                onChange={(e) => { setV({ ...v, password: e.target.value }); setErrors({}); }} />
            </Field>
            <button className="btn primary block lg" disabled={busy}>
              {busy ? <Loader2 className="spin" size={18} /> : <LogIn size={18} />} {t('auth.login')}
            </button>
          </form>
          <div className="divider"><span>{t('auth.or')}</span></div>
          <button className="demo-card" disabled={busy} onClick={() => doLogin({ email: 'demo@logitask.uz', password: 'demo1234' })}>
            <span className="demo-icon"><Zap size={18} /></span>
            <span><b>{t('auth.demo')}</b><small>{t('auth.demoHint')}</small></span>
            <ArrowRight size={18} />
          </button>
          <p className="switch">{t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link></p>
        </section>
      </div>
    </div>
  );
}

/* ===================== REGISTER (ATI uslubi) ===================== */
const ROLES = [
  { value: 'shipper', icon: Package },
  { value: 'carrier', icon: Truck },
  { value: 'forwarder', icon: Route },
  { value: 'manager', icon: Briefcase },
];

export function Register() {
  const { user, register } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [v, setV] = useState({ role: '', name: '', company: '', phone: '', email: '', password: '', confirm: '', agree: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setV({ ...v, [k]: val });
    setErrors({ ...errors, [k]: undefined });
  };

  const next = () => {
    if (!v.role) return setErrors({ role: t('v.role') });
    setErrors({});
    setStep(2);
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (v.name.trim().length < 2) errs.name = t('v.name');
    if (v.phone.trim() && !PHONE_RX.test(v.phone.trim())) errs.phone = t('v.phone');
    if (!EMAIL_RX.test(v.email.trim())) errs.email = t('v.email');
    if (v.password.length < 6) errs.password = t('v.pwdLen');
    else if (!/\d/.test(v.password)) errs.password = t('v.pwdDigit');
    if (v.confirm !== v.password) errs.confirm = t('v.pwdMatch');
    if (!v.agree) errs.agree = t('v.agree');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await register({
        role: v.role, name: v.name.trim(), company: v.company.trim(), phone: v.phone.trim(),
        email: v.email.trim(), password: v.password,
      });
      toast.success(t('auth.created'));
      navigate('/', { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const st = strength(v.password);
  const stLabel = [null, t('auth.pwdWeak'), t('auth.pwdMedium'), t('auth.pwdStrong')][st];

  return (
    <div className="auth-page reg-page">
      <AuthHeader right={<Link to="/login" className="btn ghost sm light">{t('auth.login')}</Link>} />
      <div className="container reg-wrap">
        <div className="reg-card">
          <div className="reg-head">
            <h1>{t('auth.regTitle')}</h1>
            <p className="muted">{t('auth.regSub')}</p>
          </div>

          <ol className="stepper">
            <li className={step === 1 ? 'active' : 'done'}>
              <span>{step > 1 ? <Check size={14} /> : 1}</span>{t('auth.step1')}
            </li>
            <li className={step === 2 ? 'active' : ''}><span>2</span>{t('auth.step2')}</li>
          </ol>

          {step === 1 ? (
            <div className="reg-step">
              <h2>{t('auth.whoAreYou')}</h2>
              <p className="muted">{t('auth.whoHint')}</p>
              <div className="role-grid">
                {ROLES.map(({ value, icon: Icon }) => (
                  <button type="button" key={value} className={`role-card ${v.role === value ? 'active' : ''}`}
                    onClick={() => { setV({ ...v, role: value }); setErrors({}); }}>
                    <span className="role-icon"><Icon size={26} /></span>
                    <b>{t(`roles.${value}`)}</b>
                    <small>{t(`roles.${value}Text`)}</small>
                    {v.role === value && <span className="role-check"><CheckCircle2 size={20} /></span>}
                  </button>
                ))}
              </div>
              {errors.role && <p className="field-error center">{errors.role}</p>}
              <button className="btn accent block lg" onClick={next}>{t('common.next')} <ArrowRight size={18} /></button>
            </div>
          ) : (
            <form className="reg-step form" onSubmit={submit} noValidate>
              <div className="chosen-role">
                <span>{t('auth.chosen')}:</span>
                <b>{t(`roles.${v.role}`)}</b>
                <button type="button" className="link sm" onClick={() => setStep(1)}>{t('common.edit')}</button>
              </div>

              <fieldset>
                <legend>{t('auth.contact')}</legend>
                <Field label={`${t('auth.name')} *`} error={errors.name}>
                  <input autoComplete="name" value={v.name} onChange={set('name')} maxLength={50} autoFocus />
                </Field>
                <div className="grid-2">
                  <Field label={t('auth.company')} hint={t('auth.companyHint')} error={errors.company}>
                    <input autoComplete="organization" value={v.company} onChange={set('company')} maxLength={100} />
                  </Field>
                  <Field label={t('auth.phone')} hint={t('auth.phoneHint')} error={errors.phone}>
                    <input type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} placeholder="+998" maxLength={20} />
                  </Field>
                </div>
              </fieldset>

              <fieldset>
                <legend>{t('auth.account')}</legend>
                <Field label={`${t('auth.email')} *`} error={errors.email}>
                  <input type="email" autoComplete="email" value={v.email} onChange={set('email')} placeholder="name@company.uz" />
                </Field>
                <div className="grid-2">
                  <Field label={`${t('auth.password')} *`} error={errors.password} hint={t('auth.pwdHint')}>
                    <PasswordInput autoComplete="new-password" value={v.password} onChange={set('password')} />
                  </Field>
                  <Field label={`${t('auth.confirm')} *`} error={errors.confirm}>
                    <PasswordInput autoComplete="new-password" value={v.confirm} onChange={set('confirm')} />
                  </Field>
                </div>
                {v.password && (
                  <div className={`pwd-meter s${st}`}><i /><i /><i /><span>{stLabel}</span></div>
                )}
              </fieldset>

              <label className={`checkbox ${errors.agree ? 'has-error' : ''}`}>
                <input type="checkbox" checked={v.agree} onChange={set('agree')} />
                <span>{t('auth.agree')} (<Link to="/terms" target="_blank">{t('footer.terms')}</Link>, <Link to="/privacy" target="_blank">{t('footer.privacy')}</Link>)</span>
              </label>
              {errors.agree && <span className="field-error">{errors.agree}</span>}

              <div className="reg-actions">
                <button type="button" className="btn ghost lg" onClick={() => setStep(1)}><ArrowLeft size={18} /> {t('common.back')}</button>
                <button className="btn accent lg" disabled={busy}>{busy && <Loader2 className="spin" size={18} />} {t('auth.createAccount')}</button>
              </div>
            </form>
          )}
          <p className="switch">{t('auth.haveAccount')} <Link to="/login">{t('auth.login')}</Link></p>
        </div>
      </div>
    </div>
  );
}
