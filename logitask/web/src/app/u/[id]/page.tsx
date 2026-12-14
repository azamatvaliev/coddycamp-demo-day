'use client';
import { MessageSquare, Package, ShieldCheck, UserX } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ListingCard } from '@/components/listings/ListingCard';
import { Avatar, Empty, Reveal, Skeleton, Stars } from '@/components/ui/bits';
import { useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { dateLong } from '@/lib/format';
import type { Listing, Page, Profile } from '@/lib/types';

export default function PublicProfile() {
  const { id } = useParams<{ id: string }>();
  const { d, t } = useT();
  const [p, setP] = useState<Profile | null>(null);
  const [missing, setMissing] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    api<Profile>(`/users/${id}`).then(setP).catch(() => setMissing(true));
    api<Page<Listing>>('/listings', { query: { owner: id, limit: 30 } }).then((r) => setListings(r.items)).catch(() => undefined);
  }, [id]);

  if (missing) return <div className="mx-auto max-w-xl px-4 py-16"><Empty icon={<UserX className="size-8" />} title={d.errors.NOT_FOUND} /></div>;
  if (!p) return <div className="mx-auto max-w-[1000px] px-4 py-8"><Skeleton className="h-64" /></div>;
  const max = Math.max(1, ...Object.values(p.rating.dist));

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-10 pt-6 md:px-8 md:pt-9">
      <Reveal className="rounded-[22px] border border-line bg-surf p-5 shadow-soft md:p-7">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={p.name} src={p.avatarUrl} size={84} />
          <div className="min-w-0 flex-1">
            <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold">{p.company || p.name}{p.phoneVerified && <ShieldCheck className="size-5 text-ocean" />}</h1>
            <span className="text-sm text-muted">{p.company ? `${p.name} · ` : ''}{d.roles[p.role]} · {t('profile.since', { d: dateLong(p.createdAt, d) })}</span>
          </div>
          <div className="flex gap-6 text-center">
            <div><b className="block font-display text-2xl">{p.activeListings}</b><span className="text-xs text-muted">{d.profile.activeListings}</span></div>
            <div><b className="block font-display text-2xl">{p.conversations}</b><span className="text-xs text-muted">{d.profile.deals}</span></div>
          </div>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-[220px_1fr]">
          <div><b className="font-display text-4xl">{p.rating.avg ?? '—'}</b><div className="mt-1"><Stars value={p.rating.avg} size={16} /></div><span className="text-sm text-muted">{t('my.ratingCount', { n: p.rating.count })}</span>
            <div className="mt-3 flex flex-col gap-1.5">{[5, 4, 3, 2, 1].map((s) => (
              <div key={s} className="grid grid-cols-[22px_1fr_22px] items-center gap-2 text-xs font-semibold text-muted"><span>{s}★</span>
                <i className="block h-1.5 overflow-hidden rounded-full bg-surf2"><b className="block h-full rounded-full bg-[#f5a400]" style={{ width: `${((p.rating.dist[s] ?? 0) / max) * 100}%` }} /></i><span>{p.rating.dist[s] ?? 0}</span></div>
            ))}</div></div>
          <div><b className="mb-2 block font-display">{d.profile.reviews}</b>
            {p.reviews.length === 0 ? <p className="text-sm text-muted">{d.detail.noReviews}</p> : (
              <ul className="flex flex-col divide-y divide-line">{p.reviews.map((r) => (
                <li key={r.id} className="py-3"><div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><Avatar name={r.from.name} src={r.from.avatarUrl} size={28} /><b className="text-sm">{r.from.company || r.from.name}</b></span><Stars value={r.stars} /></div>
                  {r.comment && <p className="mt-1.5 text-sm text-muted">“{r.comment}”</p>}<small className="text-xs text-muted">{dateLong(r.createdAt, d)}</small></li>
              ))}</ul>
            )}</div>
        </div>
      </Reveal>
      <h2 className="mb-4 mt-8 flex items-center gap-2 font-display text-xl font-bold"><Package className="size-5" />{d.profile.activeListings}</h2>
      {listings.length === 0 ? <div className="rounded-3xl border border-line bg-surf"><Empty icon={<MessageSquare className="size-7" />} title={d.list.empty} /></div>
        : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>}
    </div>
  );
}
