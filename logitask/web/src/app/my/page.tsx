'use client';
import clsx from 'clsx';
import { ArrowRight, Check, Copy, Eye, FileText, Gift, MessageSquare, Pencil, Plus, Power, RotateCcw, Rocket, Send, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Empty, Reveal, Skeleton, Stars } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { dateLong, daysLeft, dm, locName, priceOf } from '@/lib/format';
import type { Listing } from '@/lib/types';

type Tab = 'active' | 'expired' | 'closed';

function Ring({ left }: { left: number }) {
  const c = 119.4;
  return (
    <div className="relative size-[46px] shrink-0">
      <svg viewBox="0 0 46 46" className="-rotate-90"><circle cx="23" cy="23" r="19" stroke="var(--color-surf2)" strokeWidth="5" fill="none" />
        <circle cx="23" cy="23" r="19" stroke={left <= 1 ? 'var(--color-warn)' : 'var(--color-aqua)'} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / 7)} style={{ transition: 'stroke-dashoffset 1s var(--ease-premium)' }} /></svg>
      <b className="absolute inset-0 grid place-items-center font-display text-[11.5px]">{left}k</b>
    </div>
  );
}

export default function MyPage() {
  const { d, t, lang } = useT();
  const { user, ready, refresh } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const err = useErrorText();
  const [tab, setTab] = useState<Tab>('active');
  const [data, setData] = useState<{ items: Listing[]; counts: Record<Tab, number> } | null>(null);
  const [ref, setRef] = useState<{ code: string; invited: number; boostDays: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => { if (ready && !user) router.replace('/auth?next=/my'); }, [ready, user, router]);
  const load = useCallback(() => api<{ items: Listing[]; counts: Record<Tab, number> }>('/listings/mine', { query: { tab } }).then(setData).catch((e) => toast(err(e), 'error')), [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (user) { setData(null); load(); } }, [user?.id, load]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (user) api<typeof ref>('/users/me/referrals').then(setRef).catch(() => undefined); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (l: Listing, path: string, ok: string, method = 'POST') => {
    if (method === 'DELETE' && !confirm(d.common.confirmDelete)) return;
    setBusy(l.id + path);
    try { await api(`/listings/${l.id}${path}`, { method }); toast(ok); await load(); if (path === '/boost') { refresh(); api<typeof ref>('/users/me/referrals').then(setRef); } }
    catch (e) { toast(err(e), 'error'); } finally { setBusy(null); }
  };
  if (!user) return null;
  const p = user.profile;
  const todo = [[p.phoneVerified, d.my.todoPhone], [p.company, d.my.todoCompany], [p.firstListing, d.my.todoFirst], [p.avatar, d.my.todoAvatar], [p.telegram, d.my.todoTelegram]] as const;
  const inviteLink = typeof window !== 'undefined' && ref ? `${window.location.origin}/auth?ref=${ref.code}` : '';

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-8 pt-6 md:px-8 md:pt-9">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-[30px]">{d.my.title}</h1>
            <Button variant="accent" href="/new"><Plus className="size-4" />{d.my.newListing}</Button>
          </div>
          <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
            {(['active', 'expired', 'closed'] as Tab[]).map((k) => (
              <button key={k} onClick={() => setTab(k)} className={clsx('shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition', tab === k ? 'border-ink bg-ink text-white' : 'border-line bg-surf text-muted hover:text-ink')}>
                {k === 'active' ? d.my.tabActive : k === 'expired' ? d.my.tabExpired : d.my.tabClosed}{data ? ` · ${data.counts[k]}` : ''}
              </button>
            ))}
          </div>
          {!data ? <div className="flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div> : data.items.length === 0 ? (
            <div className="rounded-3xl border border-line bg-surf"><Empty icon={<FileText className="size-8" />} title={d.my.empty} text={d.my.emptyText} action={<Button variant="accent" href="/new"><Plus className="size-4" />{d.nav.post}</Button>} /></div>
          ) : (
            <div className="flex flex-col gap-3">
              {data.items.map((l, i) => {
                const left = daysLeft(l.expiresAt);
                const price = priceOf(l, d);
                return (
                  <Reveal key={l.id} delay={i * 0.04}>
                    <article className="rounded-[20px] border border-line bg-surf p-4 shadow-soft transition hover:shadow-lift md:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/listing/${l.id}`} className="min-w-0">
                          <span className="flex flex-wrap items-center gap-2 font-display text-[17px] font-bold">{locName(l.from, lang)}<ArrowRight className="size-4 text-aqua" />{l.to ? locName(l.to, lang) : d.list.anyDest}
                            {l.isBoosted && <span className="rounded-full bg-gold px-2 py-px font-sans text-[10px] font-extrabold text-white">{d.list.top}</span>}</span>
                          <span className="mt-0.5 block text-sm text-muted">{l.cargoName ?? d.type.TRANSPORT} · {l.weightT} {d.common.t} · {d.body[l.bodyType]} · {dm(l.dateFrom)}</span>
                        </Link>
                        <div className="flex shrink-0 items-center gap-3">{tab === 'active' && <Ring left={left} />}<b className="hidden font-display text-[17px] text-deep sm:block">{price ?? d.list.negotiable}</b></div>
                      </div>
                      {tab === 'active' && (
                        <div className="mt-3 max-w-sm">
                          <span className={clsx('text-xs font-semibold', left <= 1 ? 'text-warn' : 'text-muted')}>{left <= 1 ? d.my.lastDay : t('my.daysLeft', { n: left })}</span>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surf2"><div className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-ocean),var(--color-aqua))]" style={{ width: `${(left / 7) * 100}%` }} /></div>
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                        <div className="flex flex-wrap gap-4 text-[13px] font-semibold text-muted">
                          <span className="flex items-center gap-1.5"><Eye className="size-4" />{t('my.views', { n: l.views })}</span>
                          <span className="flex items-center gap-1.5"><MessageSquare className="size-4" />{t('my.chats', { n: l.conversations })}</span>
                          <span className="flex items-center gap-1.5"><Send className="size-4" />{t('my.shares', { n: l.shares })}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {tab === 'active' && !l.isBoosted && ref && ref.boostDays > 0 && <Button size="sm" variant="ghost" loading={busy === l.id + '/boost'} onClick={() => act(l, '/boost', d.my.boostedOk)}><Rocket className="size-4 text-gold" />{d.my.boost}</Button>}
                          {tab !== 'active' && <Button size="sm" loading={busy === l.id + '/reopen'} onClick={() => act(l, '/reopen', d.my.extendedOk)}><RotateCcw className="size-4" />{tab === 'expired' ? d.my.extend : d.my.reopen}</Button>}
                          {tab === 'active' && left <= 2 && <Button size="sm" loading={busy === l.id + '/reopen'} onClick={() => act(l, '/reopen', d.my.extendedOk)}><RotateCcw className="size-4" />{d.my.extend}</Button>}
                          <Button size="sm" variant="ghost" href={`/new?edit=${l.id}`} aria-label={d.common.edit}><Pencil className="size-4" /></Button>
                          {tab === 'active' && <Button size="sm" variant="ghost" loading={busy === l.id + '/close'} onClick={() => act(l, '/close', d.my.closedOk)} aria-label={d.my.close} title={d.my.close}><Power className="size-4" /></Button>}
                          <Button size="sm" variant="danger" loading={busy === l.id} onClick={() => act(l, '', d.my.deletedOk, 'DELETE')} aria-label={d.common.delete}><Trash2 className="size-4" /></Button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="rounded-[20px] border border-line bg-surf p-5 shadow-soft">
            <div className="flex items-center justify-between"><b className="font-display">{t('my.profileTitle', { n: p.percent })}</b></div>
            <div className="my-3 h-2 overflow-hidden rounded-full bg-surf2"><div className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-ocean),var(--color-aqua))] transition-all duration-1000" style={{ width: `${p.percent}%` }} /></div>
            <ul className="flex flex-col gap-2 text-[13px]">
              {todo.map(([ok, label]) => (
                <li key={label} className={clsx('flex items-center gap-2', ok ? 'text-ink' : 'font-semibold text-ocean')}>
                  {ok ? <Check className="size-4 text-ok" /> : <ArrowRight className="size-4" />}{ok ? label : <Link href="/profile">{label}</Link>}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[20px] border border-line bg-surf p-5 shadow-soft">
            <b className="font-display">{d.my.rating}</b>
            <div className="mt-2 flex items-center gap-2.5"><b className="font-display text-3xl">{user.rating.avg ?? '—'}</b><Stars value={user.rating.avg} /></div>
            <span className="text-[13px] text-muted">{t('my.ratingCount', { n: user.rating.count })} · {dateLong(user.createdAt, d)}</span>
          </div>
          {ref && (
            <div className="relative overflow-hidden rounded-[20px] bg-[radial-gradient(120%_140%_at_100%_0%,#0f2a47_0%,#06090f_60%)] p-5 text-white">
              <b className="flex items-center gap-2 font-display"><Gift className="size-4 text-gold" />{d.my.inviteTitle}</b>
              <p className="mb-3 mt-1 text-[13px] text-white/70">{d.my.inviteText}</p>
              <button onClick={() => { navigator.clipboard?.writeText(inviteLink); toast(d.common.copied); }}
                className="flex w-full items-center justify-between rounded-xl border border-dashed border-gold/60 px-4 py-3 font-display text-lg font-extrabold tracking-[3px] text-gold transition hover:bg-white/5">
                {ref.code}<Copy className="size-4" />
              </button>
              <div className="mt-3 flex justify-between text-[13px] text-white/80"><span>{t('my.invited', { n: ref.invited })}</span><span>{t('my.bonus', { n: ref.boostDays })}</span></div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
