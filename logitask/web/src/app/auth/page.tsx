'use client';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Briefcase, Check, FlaskConical, Mail, Package, Phone, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Suspense, useEffect, useRef, useState } from 'react';
import { LangSwitch } from '@/components/layout/LangSwitch';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api, ApiError, safeNext } from '@/lib/api';
import type { Me, Role } from '@/lib/types';

const Globe3D = dynamic(() => import('@/components/home/Globe3D'), { ssr: false });

type AuthRes = { token: string; user: Me };
type StartRes = { phone: string; isNew: boolean; delivered: boolean; resendIn: number; botLink: string | null; devCode?: string };
const ROLES: { role: Exclude<Role, 'ADMIN'>; icon: typeof Package }[] = [
  { role: 'SHIPPER', icon: Package }, { role: 'CARRIER', icon: Truck }, { role: 'DISPATCHER', icon: Briefcase },
];

const inputCls = 'h-12 w-full rounded-xl border border-line bg-surf px-3.5 text-[15px] font-medium outline-none transition focus:border-ocean focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-ocean)_14%,transparent)]';
const Label = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-[13px] font-semibold">{children}</span>;

function RolePicker({ value, onChange, error }: { value: Role | null; onChange: (r: Exclude<Role, 'ADMIN'>) => void; error?: string }) {
  const { d } = useT();
  return (
    <div>
      <Label>{d.auth.whoAreYou}</Label>
      <div className="grid gap-2 sm:grid-cols-3">
        {ROLES.map(({ role, icon: I }) => {
          const on = value === role;
          return (
            <button type="button" key={role} onClick={() => onChange(role)}
              className={clsx('relative flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition sm:flex-col sm:items-start', on ? 'border-ocean bg-[color-mix(in_srgb,var(--color-ocean)_7%,white)]' : 'border-line hover:border-muted/50')}>
              <span className={clsx('grid size-10 shrink-0 place-items-center rounded-xl transition', on ? 'bg-ocean text-white' : 'bg-surf2 text-ocean')}><I className="size-5" /></span>
              <span><b className="block text-sm">{d.roles[role]}</b><small className="text-xs leading-snug text-muted">{d.roles[`${role}_d` as 'SHIPPER_d']}</small></span>
              {on && <Check className="absolute right-2.5 top-2.5 size-4 text-ocean" />}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1 text-xs font-medium text-bad">{error}</p>}
    </div>
  );
}

/** 6 katakli kod kiritish (nusxa qo'yish, strelkalar) */
function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, ' ').slice(0, 6).split('');
  const setAt = (i: number, ch: string) => { const a = value.padEnd(6, ' ').split(''); a[i] = ch || ' '; onChange(a.join('').trimEnd()); };
  return (
    <div className="grid grid-cols-6 gap-2" onPaste={(e) => { const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); if (p) { e.preventDefault(); onChange(p); refs.current[Math.min(p.length, 5)]?.focus(); } }}>
      {digits.map((ch, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} value={ch.trim()} inputMode="numeric" maxLength={1} autoFocus={i === 0} autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={`${i + 1}`}
          onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(-1); setAt(i, v); if (v && i < 5) refs.current[i + 1]?.focus(); }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !ch.trim() && i > 0) refs.current[i - 1]?.focus(); if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus(); if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus(); }}
          className={clsx('h-14 rounded-xl border text-center font-display text-2xl font-bold outline-none transition', ch.trim() ? 'border-aqua bg-[color-mix(in_srgb,var(--color-aqua)_8%,white)]' : 'border-line', 'focus:border-ocean focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-ocean)_14%,transparent)]')} />
      ))}
    </div>
  );
}

function PhoneFlow({ referral, onDone }: { referral: string; onDone: (r: AuthRes) => void }) {
  const { d, t } = useT();
  const err = useErrorText();
  const [phone, setPhone] = useState('');
  const [start, setStart] = useState<StartRes | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState<Exclude<Role, 'ADMIN'> | null>(null);
  const [ref, setRef] = useState(referral);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Record<string, string>>({});
  const [cool, setCool] = useState(0);
  useEffect(() => { if (!cool) return; const id = setTimeout(() => setCool((c) => c - 1), 1000); return () => clearTimeout(id); }, [cool]);

  const digits = phone.replace(/\D/g, '');
  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (digits.length !== 9) { setError({ phone: d.auth.vPhone }); return; }
    setBusy(true); setError({});
    try { const r = await api<StartRes>('/auth/phone/start', { body: { phone: '+998' + digits } }); setStart(r); setCool(r.resendIn); setCode(''); }
    catch (e2) { setError({ phone: err(e2) }); if (e2 instanceof ApiError && e2.code === 'CODE_TOO_OFTEN') setCool(Number(e2.data.retryIn ?? 60)); }
    finally { setBusy(false); }
  };
  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    const v: Record<string, string> = {};
    if (!/^\d{6}$/.test(code)) v.code = d.auth.vCode;
    if (start?.isNew) { if (name.trim().length < 2) v.name = d.auth.vName; if (!role) v.role = d.auth.vRole; }
    setError(v); if (Object.keys(v).length) return;
    setBusy(true);
    try {
      onDone(await api<AuthRes>('/auth/phone/verify', { body: { phone: '+998' + digits, code, ...(start?.isNew ? { name: name.trim(), role, company: company.trim() || undefined, referralCode: ref.trim() || undefined } : {}) } }));
    } catch (e2) {
      if (e2 instanceof ApiError && e2.code === 'REGISTRATION_REQUIRED') setStart((s) => (s ? { ...s, isNew: true } : s));
      setError({ code: err(e2) });
    } finally { setBusy(false); }
  };

  if (!start) {
    return (
      <form onSubmit={send} noValidate className="flex flex-col gap-4">
        <label>
          <Label>{d.auth.phone}</Label>
          <div className={clsx('flex h-14 items-center rounded-xl border bg-surf transition focus-within:border-ocean focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-ocean)_14%,transparent)]', error.phone ? 'border-bad' : 'border-line')}>
            <span className="flex items-center gap-1.5 border-r border-line px-3.5 text-[15px] font-bold">🇺🇿 +998</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12))} placeholder="90 123 45 67" inputMode="tel" autoFocus autoComplete="tel-national"
              className="h-full w-full bg-transparent px-3.5 text-[17px] font-semibold tracking-wide outline-none" />
          </div>
          {error.phone && <p className="mt-1 text-xs font-medium text-bad">{error.phone}</p>}
        </label>
        <Button type="submit" variant="accent" size="lg" loading={busy}>{d.auth.getCode}</Button>
      </form>
    );
  }

  return (
    <form onSubmit={verify} noValidate className="flex flex-col gap-4">
      <button type="button" onClick={() => setStart(null)} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-ocean"><ArrowLeft className="size-4" />+998 {phone} · {d.auth.changePhone}</button>
      {start.devCode ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <FlaskConical className="size-4" /><span>{d.auth.devCode}</span>
          <button type="button" onClick={() => setCode(start.devCode!)} className="font-mono text-xl font-bold tracking-[6px]">{start.devCode}</button>
          <small className="w-full text-xs opacity-75">{d.auth.devHint}</small>
        </div>
      ) : start.delivered ? (
        <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-ok">✓ {d.auth.codeSent}</div>
      ) : start.botLink ? (
        <div className="rounded-2xl border border-line bg-surf2 px-4 py-3 text-sm">
          <p className="mb-2 text-muted">{d.auth.botHint}</p>
          <a href={start.botLink} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl bg-[#229ed9] px-4 py-2 font-semibold text-white">{d.auth.openBot}</a>
        </div>
      ) : null}
      <div><Label>{d.auth.code}</Label><CodeInput value={code} onChange={setCode} />{error.code && <p className="mt-1 text-xs font-medium text-bad">{error.code}</p>}</div>
      <AnimatePresence>
        {start.isNew && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-col gap-4 overflow-hidden">
            <p className="rounded-xl bg-[color-mix(in_srgb,var(--color-ocean)_7%,white)] px-4 py-2.5 text-sm font-medium text-ocean">{d.auth.newUser}</p>
            <RolePicker value={role} onChange={setRole} error={error.role} />
            <label><Label>{d.auth.name}</Label><input value={name} onChange={(e) => setName(e.target.value)} className={clsx(inputCls, error.name && 'border-bad')} autoComplete="name" maxLength={60} />{error.name && <p className="mt-1 text-xs font-medium text-bad">{error.name}</p>}</label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label><Label>{d.auth.company} <span className="font-normal text-muted">({d.common.optional})</span></Label><input value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls} maxLength={80} /></label>
              <label><Label>{d.auth.referral} <span className="font-normal text-muted">({d.common.optional})</span></Label><input value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} className={inputCls} maxLength={20} /></label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Button type="submit" variant="accent" size="lg" loading={busy}>{start.isNew ? d.auth.register : d.auth.login}</Button>
      {start.isNew && <LegalNote />}
      <button type="button" disabled={cool > 0 || busy} onClick={() => send()} className="text-sm font-semibold text-ocean disabled:text-muted">
        {cool > 0 ? t('auth.resendIn', { n: cool }) : d.auth.resend}
      </button>
    </form>
  );
}

/** "Ro'yxatdan o'tish orqali shartlarga rozilik bildirasiz" */
function LegalNote() {
  const { d } = useT();
  const [a, rest] = d.legal.agree.split('{terms}');
  const [b, c] = (rest ?? '').split('{privacy}');
  return (
    <p className="text-center text-xs leading-relaxed text-muted">
      {a}<Link href="/terms" target="_blank" className="font-semibold text-ocean">{d.legal.terms}</Link>{b}<Link href="/privacy" target="_blank" className="font-semibold text-ocean">{d.legal.privacy}</Link>{c}
    </p>
  );
}

/** Parolni tiklash: email → kod (Telegram/email) → yangi parol */
function ForgotFlow({ initialEmail, onBack, onDone }: { initialEmail: string; onBack: () => void; onDone: (r: AuthRes) => void }) {
  const { d, t } = useT();
  const err = useErrorText();
  const toast = useToast();
  const [email, setEmail] = useState(initialEmail);
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [devCode, setDevCode] = useState<string | undefined>();
  const [left, setLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (left <= 0) return; const id = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(id); }, [left]);

  const send = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError(d.auth.vEmail); return; }
    setBusy(true); setError('');
    try {
      const r = await api<{ resendIn: number; devCode?: string }>('/auth/password/forgot', { body: { email: email.trim() } });
      setDevCode(r.devCode); setLeft(r.resendIn); setStep('code'); toast(d.sec.codeSent);
    } catch (e) { setError(err(e)); } finally { setBusy(false); }
  };
  const reset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) { setError(d.auth.vCode); return; }
    if (password.length < 8 || !/\d/.test(password) || !/[A-Za-zА-Яа-я]/.test(password)) { setError(d.auth.vPassword); return; }
    setBusy(true); setError('');
    try { onDone(await api<AuthRes>('/auth/password/reset', { body: { email: email.trim(), code, password } })); toast(d.sec.resetDone); }
    catch (e2) { setError(err(e2)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={step === 'email' ? (e) => { e.preventDefault(); send(); } : reset} noValidate className="flex flex-col gap-4">
      <button type="button" onClick={onBack} className="flex items-center gap-1.5 self-start text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="size-4" />{d.sec.backToLogin}</button>
      <div><b className="font-display text-lg">{d.sec.forgotTitle}</b><p className="mt-1 text-sm text-muted">{d.sec.forgotText}</p></div>
      <label><Label>{d.auth.email}</Label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={step === 'code'} className={inputCls} autoComplete="email" placeholder="name@company.uz" /></label>
      {step === 'code' && (
        <>
          {devCode && <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm">{d.auth.devCode} <b className="font-mono tracking-widest">{devCode}</b></p>}
          <label><Label>{d.sec.resetCode}</Label><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className={clsx(inputCls, 'text-center font-mono text-lg tracking-[6px]')} placeholder="••••••" /></label>
          <label><Label>{d.sec.newPassword}</Label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} autoComplete="new-password" /><p className="mt-1 text-xs text-muted">{d.auth.passwordHint}</p></label>
          <p className="text-xs text-muted">{d.sec.resetHint}</p>
          <button type="button" className="self-start text-sm font-semibold text-ocean disabled:text-muted" disabled={left > 0 || busy} onClick={send}>{left > 0 ? t('auth.resendIn', { n: left }) : d.auth.resend}</button>
        </>
      )}
      {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-bad">{error}</p>}
      <Button type="submit" variant="accent" size="lg" loading={busy}>{step === 'email' ? d.sec.sendCode : d.sec.resetBtn}</Button>
    </form>
  );
}

function EmailFlow({ referral, onDone }: { referral: string; onDone: (r: AuthRes) => void }) {
  const { d } = useT();
  const err = useErrorText();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(referral ? 'register' : 'login');
  const [v, setV] = useState({ email: '', password: '', name: '', company: '', referralCode: referral });
  const [role, setRole] = useState<Exclude<Role, 'ADMIN'> | null>(null);
  const [error, setError] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) x.email = d.auth.vEmail;
    if (mode === 'register') {
      if (v.name.trim().length < 2) x.name = d.auth.vName;
      if (v.password.length < 8 || !/\d/.test(v.password) || !/[A-Za-zА-Яа-я]/.test(v.password)) x.password = d.auth.vPassword;
      if (!role) x.role = d.auth.vRole;
    } else if (!v.password) x.password = d.auth.vPassword;
    setError(x); if (Object.keys(x).length) return;
    setBusy(true);
    try {
      onDone(mode === 'login'
        ? await api<AuthRes>('/auth/login', { body: { email: v.email.trim(), password: v.password } })
        : await api<AuthRes>('/auth/register', { body: { email: v.email.trim(), password: v.password, name: v.name.trim(), role, company: v.company.trim() || undefined, referralCode: v.referralCode.trim() || undefined } }));
    } catch (e2) { setError({ form: err(e2) }); } finally { setBusy(false); }
  };

  if (mode === 'forgot') return <ForgotFlow initialEmail={v.email} onBack={() => setMode('login')} onDone={onDone} />;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {mode === 'register' && <RolePicker value={role} onChange={setRole} error={error.role} />}
      {mode === 'register' && <label><Label>{d.auth.name}</Label><input value={v.name} onChange={set('name')} className={clsx(inputCls, error.name && 'border-bad')} autoComplete="name" />{error.name && <p className="mt-1 text-xs text-bad">{error.name}</p>}</label>}
      <label><Label>{d.auth.email}</Label><input type="email" value={v.email} onChange={set('email')} className={clsx(inputCls, error.email && 'border-bad')} autoComplete="email" placeholder="name@company.uz" />{error.email && <p className="mt-1 text-xs text-bad">{error.email}</p>}</label>
      <label><Label>{d.auth.password}</Label><input type="password" value={v.password} onChange={set('password')} className={clsx(inputCls, error.password && 'border-bad')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        <p className={clsx('mt-1 text-xs', error.password ? 'text-bad' : 'text-muted')}>{error.password ?? (mode === 'register' ? d.auth.passwordHint : '')}</p></label>
      {mode === 'login' && <button type="button" onClick={() => { setMode('forgot'); setError({}); }} className="-mt-2 self-end text-sm font-semibold text-ocean">{d.sec.forgot}</button>}
      {mode === 'register' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label><Label>{d.auth.company} <span className="font-normal text-muted">({d.common.optional})</span></Label><input value={v.company} onChange={set('company')} className={inputCls} /></label>
          <label><Label>{d.auth.referral} <span className="font-normal text-muted">({d.common.optional})</span></Label><input value={v.referralCode} onChange={(e) => setV({ ...v, referralCode: e.target.value.toUpperCase() })} className={inputCls} /></label>
        </div>
      )}
      {error.form && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-bad">{error.form}</p>}
      <Button type="submit" variant="accent" size="lg" loading={busy}>{mode === 'login' ? d.auth.login : d.auth.register}</Button>
      {mode === 'register' && <LegalNote />}
      <p className="text-center text-sm text-muted">{mode === 'login' ? d.auth.noAccount : d.auth.haveAccount}{' '}
        <button type="button" className="font-bold text-ocean" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError({}); }}>{mode === 'login' ? d.auth.register : d.auth.login}</button></p>
    </form>
  );
}

function AuthInner() {
  const { d } = useT();
  const { user, ready, applyAuth } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('next')); // faqat o'z saytimiz ichidagi yo'l — begona saytga yo'naltirib bo'lmaydi
  const referral = (params.get('ref') ?? '').toUpperCase();
  const [tab, setTab] = useState<'phone' | 'email'>('phone');

  useEffect(() => { if (ready && user) router.replace(next); }, [ready, user, next, router]);
  const done = (r: AuthRes) => { applyAuth(r); toast(d.auth.welcome); router.replace(next); };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-[#050b14] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="aurora" /><div className="hero-grid" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="absolute -bottom-40 -right-40 size-[640px] opacity-90"><Globe3D className="size-full" /></motion.div>
        <div className="relative"><Logo light size={44} /></div>
        <div className="relative">
          <h1 className="max-w-md font-display text-[40px] font-extrabold leading-[1.1] tracking-tight">{d.auth.heroTitle}</h1>
          <p className="mt-4 max-w-md text-white/75">{d.auth.heroText}</p>
          <ul className="mt-6 flex flex-col gap-3 font-semibold">{[d.auth.f1, d.auth.f2, d.auth.f3].map((f) => <li key={f} className="flex items-center gap-3"><Check className="size-5 text-aqua" />{f}</li>)}</ul>
        </div>
        <p className="relative flex items-center gap-2 text-sm text-white/60"><ShieldCheck className="size-4" />{d.auth.secure}</p>
      </aside>
      <main className="flex flex-col px-4 py-5 sm:px-8">
        <div className="flex items-center justify-between"><div className="lg:invisible"><Logo /></div><LangSwitch /></div>
        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-8">
          <h2 className="font-display text-[28px] font-extrabold tracking-tight">{d.auth.loginTitle}</h2>
          <p className="mb-6 mt-1 text-muted">{d.auth.loginSub}</p>
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-surf2 p-1">
            {([['phone', Phone, d.auth.phoneTab], ['email', Mail, d.auth.emailTab]] as const).map(([k, I, label]) => (
              <button key={k} onClick={() => setTab(k)} className={clsx('flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition', tab === k ? 'bg-surf text-ink shadow-soft' : 'text-muted')}><I className="size-4" />{label}</button>
            ))}
          </div>
          {tab === 'phone' ? <PhoneFlow referral={referral} onDone={done} /> : <EmailFlow referral={referral} onDone={done} />}
          <Link href="/" className="mt-8 text-center text-sm font-semibold text-muted hover:text-ink">← Fast Logistika</Link>
        </div>
      </main>
    </div>
  );
}

export default function AuthPage() {
  return <Suspense><AuthInner /></Suspense>;
}
