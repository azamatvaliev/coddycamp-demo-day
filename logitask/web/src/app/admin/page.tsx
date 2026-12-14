'use client';
import clsx from 'clsx';
import { Ban, CheckCircle2, Flag, RotateCcw, Search, ShieldAlert, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Avatar, Chip, Empty } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { dateLong, locName, phoneFmt } from '@/lib/format';
import type { Loc, PublicUser } from '@/lib/types';

type Stats = { users: number; blocked: number; listings: number; active: number; removed: number; openComplaints: number; messages: number };
type Complaint = { id: string; reason: string; status: string; createdAt: string; reporter: PublicUser; listing: { id: string; status: string; route: string; cargoName: string | null; owner: PublicUser & { isBlocked: boolean } } };
type AListing = { id: string; type: string; status: string; cargoName: string | null; createdAt: string; from: Loc; to: Loc | null; owner: PublicUser; complaints: number };
type AUser = PublicUser & { email: string | null; phone: string | null; isBlocked: boolean; listings: number };
type Tab = 'complaints' | 'listings' | 'users';

export default function AdminPage() {
  const { d, lang } = useT();
  const { user, ready } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const err = useErrorText();
  const [tab, setTab] = useState<Tab>('complaints');
  const [stats, setStats] = useState<Stats | null>(null);
  const [q, setQ] = useState('');
  const [cStatus, setCStatus] = useState<'OPEN' | 'RESOLVED'>('OPEN');
  const [rows, setRows] = useState<(Complaint | AListing | AUser)[] | null>(null);

  useEffect(() => { if (ready && !user) router.replace('/auth?next=/admin'); }, [ready, user, router]);
  const load = useCallback(async () => {
    setRows(null);
    api<Stats>('/admin/stats').then(setStats).catch(() => undefined);
    const path = tab === 'complaints' ? '/admin/complaints' : tab === 'listings' ? '/admin/listings' : '/admin/users';
    api<(Complaint | AListing | AUser)[]>(path, { query: tab === 'complaints' ? { status: cStatus } : { q } }).then(setRows).catch((e) => { toast(err(e), 'error'); setRows([]); });
  }, [tab, cStatus, q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (user?.role === 'ADMIN') { const id = setTimeout(load, 250); return () => clearTimeout(id); } }, [load, user?.role]);

  const act = async (path: string) => { try { await api(path, { method: 'POST' }); toast('✓'); load(); } catch (e) { toast(err(e), 'error'); } };
  if (!user) return null;
  if (user.role !== 'ADMIN') return <div className="mx-auto max-w-xl px-4 py-16"><Empty icon={<ShieldAlert className="size-8" />} title={d.admin.forbidden} /></div>;

  const cards = stats ? [[d.admin.sUsers, stats.users], [d.admin.sBlocked, stats.blocked], [d.admin.sListings, stats.listings], [d.admin.sActive, stats.active], [d.admin.sRemoved, stats.removed], [d.admin.sComplaints, stats.openComplaints], [d.admin.sMessages, stats.messages]] as const : [];
  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-10 pt-6 md:px-8 md:pt-9">
      <h1 className="mb-5 font-display text-2xl font-extrabold tracking-tight md:text-[30px]">{d.admin.title}</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {cards.map(([label, n]) => <div key={label} className="rounded-2xl border border-line bg-surf p-4 shadow-soft"><b className="block font-display text-2xl">{n}</b><span className="text-xs text-muted">{label}</span></div>)}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {([['complaints', Flag, d.admin.complaints], ['listings', CheckCircle2, d.admin.listings], ['users', Users, d.admin.users]] as const).map(([k, I, label]) => (
          <button key={k} onClick={() => setTab(k)} className={clsx('flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold', tab === k ? 'border-ink bg-ink text-white' : 'border-line bg-surf text-muted')}><I className="size-4" />{label}</button>
        ))}
        <div className="ml-auto">
          {tab === 'complaints' ? (
            <div className="flex rounded-xl border border-line bg-surf p-1">{(['OPEN', 'RESOLVED'] as const).map((s) => <button key={s} onClick={() => setCStatus(s)} className={clsx('rounded-lg px-3 py-1.5 text-[13px] font-semibold', cStatus === s ? 'bg-ink text-white' : 'text-muted')}>{s === 'OPEN' ? d.admin.open : d.admin.resolved}</button>)}</div>
          ) : (
            <label className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surf px-3"><Search className="size-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.admin.searchPh} className="bg-transparent text-sm outline-none" /></label>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2.5">
        {!rows ? <div className="h-40 animate-pulse rounded-2xl bg-surf" /> : rows.length === 0 ? <div className="rounded-2xl border border-line bg-surf"><Empty icon={<CheckCircle2 className="size-7" />} title={d.admin.noData} /></div>
          : tab === 'complaints' ? (rows as Complaint[]).map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surf p-4 shadow-soft">
              <div className="min-w-0 flex-1"><Link href={`/listing/${c.listing.id}`} className="font-bold hover:text-ocean">{c.listing.route}</Link> <span className="text-sm text-muted">· {c.listing.cargoName ?? '—'}</span>
                <p className="mt-1 text-sm">“{c.reason}”</p><small className="text-xs text-muted">{d.admin.reporter}: {c.reporter.name} · {dateLong(c.createdAt, d)} · {c.listing.owner.name}{c.listing.owner.isBlocked && ` (${d.admin.blocked})`}</small></div>
              {c.status === 'OPEN' && <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="danger" onClick={() => act(`/admin/listings/${c.listing.id}/remove`)}><Trash2 className="size-4" />{d.admin.remove}</Button>
                <Button size="sm" variant="ghost" onClick={() => act(`/admin/complaints/${c.id}/resolve`)}><CheckCircle2 className="size-4" />{d.admin.resolve}</Button></div>}
            </div>
          )) : tab === 'listings' ? (rows as AListing[]).map((l) => (
            <div key={l.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surf p-4 shadow-soft">
              <div className="min-w-0 flex-1"><Link href={`/listing/${l.id}`} className="font-bold hover:text-ocean">{locName(l.from, lang)} → {l.to ? locName(l.to, lang) : '…'}</Link>
                <small className="block text-xs text-muted">{l.cargoName ?? d.type.TRANSPORT} · {l.owner.name} · {dateLong(l.createdAt, d)}</small></div>
              {l.complaints > 0 && <Chip tone="bad"><Flag className="size-3" />{l.complaints}</Chip>}
              <Chip tone={l.status === 'ACTIVE' ? 'ok' : l.status === 'REMOVED' ? 'bad' : 'muted'}>{l.status}</Chip>
              {l.status === 'REMOVED' ? <Button size="sm" variant="ghost" onClick={() => act(`/admin/listings/${l.id}/restore`)}><RotateCcw className="size-4" />{d.admin.restore}</Button>
                : <Button size="sm" variant="danger" onClick={() => act(`/admin/listings/${l.id}/remove`)}><Trash2 className="size-4" />{d.admin.remove}</Button>}
            </div>
          )) : (rows as AUser[]).map((u) => (
            <div key={u.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surf p-4 shadow-soft">
              <Avatar name={u.name} src={u.avatarUrl} size={40} />
              <div className="min-w-0 flex-1"><b>{u.name}</b> <span className="text-sm text-muted">· {d.roles[u.role]}{u.company ? ` · ${u.company}` : ''}</span>
                <small className="block text-xs text-muted">{[u.phone && phoneFmt(u.phone), u.email].filter(Boolean).join(' · ')} · {u.listings} e&apos;lon</small></div>
              {u.isBlocked && <Chip tone="bad">{d.admin.blocked}</Chip>}
              {u.role !== 'ADMIN' && (u.isBlocked ? <Button size="sm" variant="ghost" onClick={() => act(`/admin/users/${u.id}/unblock`)}><RotateCcw className="size-4" />{d.admin.unblock}</Button>
                : <Button size="sm" variant="danger" onClick={() => act(`/admin/users/${u.id}/block`)}><Ban className="size-4" />{d.admin.block}</Button>)}
            </div>
          ))}
      </div>
    </div>
  );
}
