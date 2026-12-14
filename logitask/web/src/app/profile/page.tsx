'use client';
import clsx from 'clsx';
import { AlertTriangle, Briefcase, Camera, Check, Copy, KeyRound, LogOut, MonitorSmartphone, Package, Phone, Send, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { LangSwitch } from '@/components/layout/LangSwitch';
import { Avatar, Reveal, Stars } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api, safeNext } from '@/lib/api';
import { dateLong, phoneFmt } from '@/lib/format';
import type { Me, Role } from '@/lib/types';

const ROLES: { role: Exclude<Role, 'ADMIN'>; icon: typeof Package }[] = [{ role: 'SHIPPER', icon: Package }, { role: 'CARRIER', icon: Truck }, { role: 'DISPATCHER', icon: Briefcase }];
const inputCls = 'h-12 w-full rounded-xl border border-line bg-surf px-3.5 text-[15px] font-medium outline-none transition focus:border-ocean';
const card = 'rounded-[22px] border border-line bg-surf p-5 shadow-soft md:p-7';

/** Rasmni 256px ga kichraytirib, JPEG data URL qilish (serverga kichik hajmda boradi) */
async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const s = Math.min(1, 256 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}

/** Telefonni tasdiqlash (email bilan ro'yxatdan o'tganlar uchun). Kod Telegram orqali keladi */
function PhoneCard({ me, autoFocus, onDone }: { me: Me; autoFocus: boolean; onDone: (m: Me) => void }) {
  const { d, t } = useT();
  const toast = useToast();
  const err = useErrorText();
  const [phone, setPhone] = useState(me.phone ?? '+998 ');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [code, setCode] = useState('');
  const [info, setInfo] = useState<{ devCode?: string; botLink: string | null; delivered: boolean } | null>(null);
  const [left, setLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (autoFocus) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [autoFocus]);
  useEffect(() => { if (left <= 0) return; const id = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(id); }, [left]);

  if (me.phoneVerified) {
    return (
      <div className={clsx(card, 'flex items-center gap-4')}>
        <span className="grid size-11 place-items-center rounded-xl bg-green-50 text-ok"><ShieldCheck className="size-6" /></span>
        <div><b className="block">{d.sec.phoneVerified}</b><span className="text-sm text-muted">{me.phone ? phoneFmt(me.phone) : ''}</span></div>
      </div>
    );
  }
  const start = async () => {
    setBusy(true);
    try {
      const r = await api<{ phone: string; delivered: boolean; resendIn: number; botLink: string | null; devCode?: string }>('/users/me/phone/start', { body: { phone } });
      setInfo(r); setLeft(r.resendIn); setStep('code'); toast(d.sec.codeSent);
    } catch (e) { toast(err(e), 'error'); } finally { setBusy(false); }
  };
  const verify = async () => {
    setBusy(true);
    try { onDone(await api<Me>('/users/me/phone/verify', { body: { phone, code } })); toast(d.sec.phoneDone); }
    catch (e) { toast(err(e), 'error'); } finally { setBusy(false); }
  };
  return (
    <div ref={ref} className={clsx(card, autoFocus && 'ring-2 ring-ocean')}>
      <b className="flex items-center gap-2 font-display text-lg"><Phone className="size-5 text-ocean" />{d.sec.phoneTitle}</b>
      <p className="mt-1 text-sm text-muted">{d.sec.phoneText}</p>
      {step === 'phone' ? (
        <div className="mt-4 flex flex-wrap gap-2.5">
          <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={clsx(inputCls, 'max-w-xs')} autoComplete="tel" />
          <Button variant="accent" loading={busy} disabled={phone.replace(/\D/g, '').length < 9} onClick={start}>{d.sec.sendCode}</Button>
        </div>
      ) : (
        <div className="mt-4">
          {info?.devCode && <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm">{d.auth.devCode} <b className="font-mono tracking-widest">{info.devCode}</b></p>}
          {info?.botLink && <p className="mb-3 text-sm text-muted">{d.auth.botHint} <a href={info.botLink} target="_blank" rel="noopener noreferrer" className="font-bold text-[#229ed9]">{d.auth.openBot}</a></p>}
          <div className="flex flex-wrap gap-2.5">
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="••••••" className={clsx(inputCls, 'max-w-[160px] text-center font-mono text-lg tracking-[6px]')} />
            <Button variant="accent" loading={busy} disabled={code.length !== 6} onClick={verify}><Check className="size-4" />{d.sec.confirm}</Button>
          </div>
          <div className="mt-3 flex gap-4 text-sm">
            <button className="font-semibold text-ocean disabled:text-muted" disabled={left > 0 || busy} onClick={start}>{left > 0 ? t('auth.resendIn', { n: left }) : d.auth.resend}</button>
            <button className="font-semibold text-muted" onClick={() => { setStep('phone'); setCode(''); }}>{d.sec.changePhone}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function SecurityCard({ me }: { me: Me }) {
  const { d, t } = useT();
  const toast = useToast();
  const err = useErrorText();
  const { logout } = useAuth();
  const router = useRouter();
  const [pw, setPw] = useState({ current: '', next: '' });
  const [busy, setBusy] = useState('');
  const [del, setDel] = useState(false);
  const [delV, setDelV] = useState({ password: '', confirm: '' });

  const change = async () => {
    setBusy('pw');
    try { await api('/users/me/password', { body: { current: pw.current, password: pw.next } }); toast(d.sec.pwChanged); setPw({ current: '', next: '' }); }
    catch (e) { toast(err(e), 'error'); } finally { setBusy(''); }
  };
  const others = async () => {
    setBusy('others');
    try { const r = await api<{ count: number }>('/auth/logout-others', { method: 'POST' }); toast(t('sec.loggedOutOthers', { n: r.count })); }
    catch (e) { toast(err(e), 'error'); } finally { setBusy(''); }
  };
  const remove = async () => {
    setBusy('del');
    try {
      await api('/users/me/delete', { body: { confirm: delV.confirm, password: delV.password || undefined } });
      toast(d.sec.deleted); await logout().catch(() => undefined); router.replace('/');
    } catch (e) { toast(err(e), 'error'); } finally { setBusy(''); }
  };
  const pwOk = pw.next.length >= 8 && /\d/.test(pw.next) && /[A-Za-zА-Яа-я]/.test(pw.next) && !!pw.current;

  return (
    <div className={card}>
      <b className="flex items-center gap-2 font-display text-lg"><KeyRound className="size-5 text-ocean" />{d.sec.security}</b>
      {me.hasPassword && (
        <div className="mt-4">
          <span className="mb-2 block text-[13px] font-semibold">{d.sec.pwChange}</span>
          <div className="grid gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
            <input type="password" autoComplete="current-password" placeholder={d.sec.pwCurrent} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className={inputCls} />
            <input type="password" autoComplete="new-password" placeholder={d.sec.pwNew} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className={inputCls} />
            <Button loading={busy === 'pw'} disabled={!pwOk} onClick={change}>{d.common.save}</Button>
          </div>
          <p className="mt-1 text-xs text-muted">{d.auth.passwordHint}</p>
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="flex min-w-0 items-start gap-2.5 text-sm"><MonitorSmartphone className="mt-0.5 size-4 shrink-0 text-muted" /><span><b className="block">{d.sec.sessions}</b><span className="text-muted">{d.sec.sessionsText}</span></span></span>
        <Button variant="ghost" size="sm" loading={busy === 'others'} onClick={others}><LogOut className="size-4" />{d.sec.logoutOthers}</Button>
      </div>
      {me.role !== 'ADMIN' && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/50 p-4">
          <span className="flex min-w-0 items-start gap-2.5 text-sm"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-bad" /><span><b className="block text-bad">{d.sec.dangerTitle}</b><span className="text-muted">{d.sec.dangerText}</span></span></span>
          <Button variant="danger" size="sm" onClick={() => setDel(true)}><Trash2 className="size-4" />{d.sec.deleteBtn}</Button>
        </div>
      )}
      <Modal open={del} onClose={() => setDel(false)} title={d.sec.dangerTitle}>
        <p className="text-sm text-muted">{d.sec.dangerText}</p>
        <div className="mt-4 flex flex-col gap-2.5">
          {me.hasPassword && <input type="password" autoComplete="current-password" placeholder={d.sec.pwCurrent} value={delV.password} onChange={(e) => setDelV({ ...delV, password: e.target.value })} className={inputCls} />}
          <input placeholder={d.sec.typeDelete} value={delV.confirm} onChange={(e) => setDelV({ ...delV, confirm: e.target.value.trim() })} className={inputCls} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Button variant="ghost" onClick={() => setDel(false)}>{d.common.cancel}</Button>
          <Button variant="danger" loading={busy === 'del'} disabled={delV.confirm !== 'DELETE' || (me.hasPassword && !delV.password)} onClick={remove}><Trash2 className="size-4" />{d.sec.deleteBtn}</Button>
        </div>
      </Modal>
    </div>
  );
}

function ProfileInner() {
  const { d, t } = useT();
  const { user, ready, setUser, logout } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const verify = params.get('verify') === 'phone';
  const next = params.get('next');
  const toast = useToast();
  const err = useErrorText();
  const file = useRef<HTMLInputElement>(null);
  const [v, setV] = useState({ name: '', company: '' });
  const [role, setRole] = useState<Role>('SHIPPER');
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState<{ code: string; invited: number; boostDays: number } | null>(null);

  useEffect(() => { if (ready && !user) router.replace(`/auth?next=${encodeURIComponent('/profile' + (verify ? '?verify=phone' : ''))}`); }, [ready, user, router, verify]);
  useEffect(() => { if (user) { setV({ name: user.name, company: user.company ?? '' }); setRole(user.role); api<typeof ref>('/users/me/referrals').then(setRef).catch(() => undefined); } }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!user) return null;

  const call = async (fn: () => Promise<Me>, ok = d.profile.saved) => {
    setBusy(true);
    try { setUser(await fn()); toast(ok); }
    catch (e) { toast(err(e), 'error'); } finally { setBusy(false); }
  };
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) { toast(d.profile.avatarBig, 'error'); return; }
    let dataUrl: string;
    try { dataUrl = await shrink(f); } catch { toast(d.profile.avatarBad, 'error'); return; } // buzilgan yoki o'qib bo'lmaydigan fayl
    if (dataUrl.length > 400_000) { toast(d.profile.avatarBig, 'error'); return; }
    call(() => api<Me>('/users/me/avatar', { method: 'PUT', body: { dataUrl } }));
  };
  const link = typeof window !== 'undefined' && ref ? `${window.location.origin}/auth?ref=${ref.code}` : '';

  return (
    <div className="mx-auto max-w-[880px] px-4 pb-10 pt-6 md:px-8 md:pt-9">
      <h1 className="mb-5 font-display text-2xl font-extrabold tracking-tight md:text-[30px]">{d.profile.title}</h1>
      <div className="flex flex-col gap-5">
        {verify && !user.phoneVerified && <p className="rounded-2xl bg-[color-mix(in_srgb,var(--color-ocean)_8%,white)] px-4 py-3 text-sm font-semibold text-ocean">{d.errors.PHONE_REQUIRED}</p>}
        <PhoneCard me={user} autoFocus={verify} onDone={(m) => { setUser(m); if (next) router.push(safeNext(next)); }} />

        <Reveal className={card}>
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative">
              <Avatar name={user.name} src={user.avatarUrl} size={92} />
              <button onClick={() => file.current?.click()} className="absolute bottom-0 right-0 grid size-9 place-items-center rounded-full border-[3px] border-surf bg-ocean text-white" aria-label={d.profile.avatarUpload}><Camera className="size-4" /></button>
              <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFile} />
            </div>
            <div className="min-w-0 flex-1">
              <b className="block font-display text-xl">{user.name}</b>
              <span className="text-sm text-muted">{d.roles[user.role]}{user.company ? ` · ${user.company}` : ''}</span>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                {user.phone && <span className={clsx('flex items-center gap-1 rounded-full px-2.5 py-1', user.phoneVerified ? 'bg-green-50 text-ok' : 'bg-surf2 text-muted')}><Phone className="size-3" />{phoneFmt(user.phone)}</span>}
                <span className={clsx('flex items-center gap-1 rounded-full px-2.5 py-1', user.telegramLinked ? 'bg-sky-50 text-[#229ed9]' : 'bg-surf2 text-muted')}><Send className="size-3" />{user.telegramLinked ? d.profile.telegramLinked : d.profile.telegramNot}</span>
                <span className="flex items-center gap-1 rounded-full bg-surf2 px-2.5 py-1 text-muted"><Stars value={user.rating.avg} size={11} />{user.rating.avg ?? '—'} ({user.rating.count})</span>
              </div>
              <small className="mt-2 block text-xs text-muted">{t('profile.since', { d: dateLong(user.createdAt, d) })}{user.email ? ` · ${user.email}` : ''}</small>
            </div>
            {user.avatarUrl && <Button size="sm" variant="danger" onClick={() => call(() => api<Me>('/users/me/avatar', { method: 'DELETE' }))}><Trash2 className="size-4" />{d.profile.avatarRemove}</Button>}
          </div>

          {user.role !== 'ADMIN' && (
            <div className="mt-6"><span className="mb-2 block text-[13px] font-semibold">{d.profile.role}</span>
              <div className="grid gap-2 sm:grid-cols-3">
                {ROLES.map(({ role: r, icon: I }) => (
                  <button key={r} onClick={() => setRole(r)} className={clsx('flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition', role === r ? 'border-ocean bg-[color-mix(in_srgb,var(--color-ocean)_7%,white)]' : 'border-line hover:border-muted/50')}>
                    <span className={clsx('grid size-10 place-items-center rounded-xl', role === r ? 'bg-ocean text-white' : 'bg-surf2 text-ocean')}><I className="size-5" /></span>
                    <b className="text-sm">{d.roles[r]}</b>{role === r && <Check className="ml-auto size-4 text-ocean" />}
                  </button>
                ))}
              </div></div>
          )}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label><span className="mb-1.5 block text-[13px] font-semibold">{d.profile.name}</span><input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} maxLength={60} className={inputCls} /></label>
            <label><span className="mb-1.5 block text-[13px] font-semibold">{d.profile.company}</span><input value={v.company} onChange={(e) => setV({ ...v, company: e.target.value })} maxLength={80} className={inputCls} /></label>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3"><span className="text-[13px] font-semibold">{d.profile.lang}</span><LangSwitch /></div>
            <Button variant="accent" loading={busy} disabled={v.name.trim().length < 2}
              onClick={() => call(() => api<Me>('/users/me', { method: 'PATCH', body: { name: v.name.trim(), company: v.company.trim(), ...(user.role !== 'ADMIN' && role !== user.role ? { role } : {}) } }))}>
              <Check className="size-4" />{d.common.save}</Button>
          </div>
        </Reveal>

        {ref && (
          <Reveal delay={0.08} className="overflow-hidden rounded-[22px] bg-[radial-gradient(120%_140%_at_100%_0%,#0f2a47_0%,#06090f_60%)] p-6 text-white">
            <b className="flex items-center gap-2 font-display text-lg"><ShieldCheck className="size-5 text-gold" />{d.profile.referral}</b>
            <p className="mt-1 text-sm text-white/70">{d.profile.referralText}</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button onClick={() => { navigator.clipboard?.writeText(ref.code); toast(d.common.copied); }} className="flex items-center gap-3 rounded-xl border border-dashed border-gold/60 px-5 py-3 font-display text-xl font-extrabold tracking-[4px] text-gold hover:bg-white/5">{ref.code}<Copy className="size-4" /></button>
              <Button variant="accent" onClick={() => window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent('Fast Logistika')}`, '_blank', 'noopener')}><Send className="size-4" />{d.profile.shareLink}</Button>
            </div>
            <div className="mt-3 flex gap-6 text-sm text-white/80"><span>{t('my.invited', { n: ref.invited })}</span><span>{t('my.bonus', { n: ref.boostDays })}</span></div>
          </Reveal>
        )}

        <SecurityCard me={user} />
        <div className="flex justify-center">
          <Button variant="ghost" onClick={async () => { await logout(); router.push('/'); }}><LogOut className="size-4" />{d.nav.logout}</Button>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return <Suspense><ProfileInner /></Suspense>;
}
