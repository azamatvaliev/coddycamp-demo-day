'use client';
import clsx from 'clsx';
import { ArrowRight, HeartHandshake, Lock, MessageSquare, Phone, Satellite, Send, Truck, Weight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { dm, locName, phoneFmt, priceOf } from '@/lib/format';
import type { Conversation, Listing } from '@/lib/types';
import { Avatar, Chip, Stars, Tilt } from '../ui/bits';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { categoryIcon } from './meta';

/** Yuk turi, dogruz, GPS, mashinalar soni — kichik belgilar */
export function Badges({ l, compact }: { l: Listing; compact?: boolean }) {
  const { d } = useT();
  const I = categoryIcon(l.category);
  return (
    <>
      {l.humanitarian && <span className="inline-flex items-center gap-1 rounded-full bg-[#fff1f3] px-2 py-0.5 text-[11.5px] font-semibold text-[#e11d48]"><HeartHandshake className="size-3" />{d.more.humOnly}</span>}
      {l.options.includes('ADR') && <span className="rounded-full bg-[#fff1e6] px-2 py-0.5 text-[11.5px] font-bold text-[#c2410c]">ADR{l.optionValues.ADR ? ` ${l.optionValues.ADR}` : ''}</span>}
      {l.options.includes('URGENT') && <span className="rounded-full bg-[#fdecec] px-2 py-0.5 text-[11.5px] font-semibold text-bad">{d.opt.URGENT}</span>}
      {l.category && <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-ocean)_9%,white)] px-2 py-0.5 text-[11.5px] font-semibold text-ocean"><I className="size-3" />{d.cat[l.category]}</span>}
      {l.loadMode !== 'FULL' && <span className="rounded-full bg-[color-mix(in_srgb,var(--color-gold)_16%,white)] px-2 py-0.5 text-[11.5px] font-semibold text-[#8a6a25]">{d.mode[l.loadMode]}</span>}
      {l.hasGps && <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-aqua)_14%,white)] px-2 py-0.5 text-[11.5px] font-semibold text-[#0f766e]"><Satellite className="size-3" />GPS</span>}
      {l.trucks > 1 && <span className="rounded-full bg-surf2 px-2 py-0.5 text-[11.5px] font-semibold text-muted">× {l.trucks}</span>}
      {!compact && l.vehicleKind && <span className="rounded-full bg-surf2 px-2 py-0.5 text-[11.5px] font-semibold text-muted">{d.vk[l.vehicleKind]}</span>}
    </>
  );
}

/** Telegram'da ulashish havolasi */
export function shareListing(l: Listing, text: string) {
  const url = `${window.location.origin}/listing/${l.id}`;
  void api(`/listings/${l.id}/share`, { method: 'POST' }).catch(() => undefined);
  window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

export function useWrite() {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const err = useErrorText();
  return async (l: Listing) => {
    if (!user) { router.push(`/auth?next=/listing/${l.id}`); return; }
    try { const c = await api<Conversation>('/conversations', { body: { listingId: l.id } }); router.push(`/chat/${c.id}`); }
    catch (e) {
      toast(err(e), 'error');
      // Telefon tasdiqlanmagan — profilga, tasdiqlagach e'longa qaytadi
      if ((e as { code?: string }).code === 'PHONE_REQUIRED') router.push(`/profile?verify=phone&next=${encodeURIComponent(`/listing/${l.id}`)}`);
    }
  };
}

function Route({ l, big }: { l: Listing; big?: boolean }) {
  const { lang, d } = useT();
  return (
    <div className={clsx('flex flex-wrap items-center gap-x-2 gap-y-0.5 font-display font-bold', big ? 'text-lg' : 'text-[15.5px]')}>
      <span>{locName(l.from, lang)}</span><small className="rounded border border-line px-1 text-[10px] font-bold text-muted">{l.from.country}</small>
      <ArrowRight className="size-4 shrink-0 text-aqua" />
      {l.to ? <><span>{locName(l.to, lang)}</span><small className="rounded border border-line px-1 text-[10px] font-bold text-muted">{l.to.country}</small></>
        : <span className="font-sans text-sm font-semibold text-muted">{d.list.anyDest}</span>}
    </div>
  );
}

const fresh = (l: Listing) => Date.now() - new Date(l.createdAt).getTime() < 6 * 3600_000;

/** Jadval qatori (kompyuter, "aralash" uslub) */
export function ListingRow({ l }: { l: Listing }) {
  const { d, lang } = useT();
  const write = useWrite();
  const price = priceOf(l, d);
  return (
    <div className="group relative grid grid-cols-[84px_minmax(0,1.7fr)_minmax(0,1.2fr)_minmax(0,.9fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto] items-center gap-4 px-5 py-3.5 transition-colors hover:bg-[color-mix(in_srgb,var(--color-ocean)_4%,white)]">
      <span className="absolute inset-y-[16%] left-0 w-[3px] rounded-full bg-[linear-gradient(var(--color-aqua),var(--color-ocean))] opacity-0 transition-opacity group-hover:opacity-100" />
      <div><b className="block text-[15px]">{dm(l.dateFrom)}</b><small className="text-xs font-semibold text-muted">{l.dateTo ? `— ${dm(l.dateTo)}` : ''}</small></div>
      <Link href={`/listing/${l.id}`} className="min-w-0">
        {(l.isBoosted || fresh(l)) && <span className={clsx('mb-1 inline-block rounded-full px-2 py-px text-[11px] font-bold text-white', l.isBoosted ? 'bg-gold' : 'badge-new')}>{l.isBoosted ? d.list.top : d.home.newBadge}</span>}
        <Route l={l} />
        {l.to?.parent || l.from.parent ? <small className="block truncate text-xs text-muted">{[l.from.parent && locName(l.from.parent, lang), l.to?.parent && locName(l.to.parent, lang)].filter(Boolean).join(' → ')}</small> : null}
      </Link>
      <div className="min-w-0"><b className="block truncate text-sm">{l.cargoName ?? (l.vehicleKind ? d.vk[l.vehicleKind] : d.type.TRANSPORT)}</b><span className="text-[12.5px] text-muted">{l.weightT} {d.common.t}{l.volumeM3 ? ` · ${l.volumeM3} ${d.common.m3}` : ''}</span>
        <div className="mt-1 flex flex-wrap gap-1"><Badges l={l} compact /></div></div>
      <div><Chip tone="muted"><Truck className="size-3" />{d.body[l.bodyType]}</Chip></div>
      <div><b className="block font-display text-[16.5px] text-deep">{price ?? d.list.negotiable}</b><span className="text-xs text-muted">{d.payment[l.payment]}</span></div>
      <Link href={`/u/${l.owner.id}`} className="flex min-w-0 items-center gap-2.5">
        <Avatar name={l.owner.name} src={l.owner.avatarUrl} size={34} />
        <span className="min-w-0"><b className="block truncate text-[13.5px]">{l.owner.company || l.owner.name}</b>
          <span className="flex items-center gap-1 text-xs text-muted"><Stars value={l.owner.rating.avg} size={11} />{l.owner.rating.avg ?? '—'}</span></span>
      </Link>
      <div className="flex items-center justify-end gap-1.5">
        <button onClick={() => shareListing(l, `${locName(l.from, lang)} → ${l.to ? locName(l.to, lang) : ''}`)} className="grid size-9 place-items-center rounded-xl border border-line text-[#229ed9] transition hover:border-[#229ed9]" aria-label={d.list.shareTg} title={d.list.shareTg}><Send className="size-4" /></button>
        {!l.isMine && <Button size="sm" onClick={() => write(l)}><MessageSquare className="size-4" />{d.list.write}</Button>}
      </div>
    </div>
  );
}

/** Kartochka (zamonaviy uslub, telefon) */
export function ListingCard({ l }: { l: Listing }) {
  const { d, lang } = useT();
  const write = useWrite();
  const [showPhone, setShowPhone] = useState(false);
  const price = priceOf(l, d);
  return (
    <Tilt className="h-full">
      <article className="flex h-full flex-col gap-3 rounded-[20px] border border-line bg-surf p-4 shadow-soft transition-shadow duration-500 hover:shadow-lift sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-baseline gap-1.5 text-sm"><b>{dm(l.dateFrom)}</b>{l.dateTo && <span className="text-xs text-muted">— {dm(l.dateTo)}</span>}
            {(l.isBoosted || fresh(l)) && <span className={clsx('ml-1 rounded-full px-2 py-px text-[11px] font-bold text-white', l.isBoosted ? 'bg-gold' : 'badge-new')}>{l.isBoosted ? d.list.top : d.home.newBadge}</span>}</div>
          <b className="font-display text-[17px] text-deep">{price ?? d.list.negotiable}</b>
        </div>
        <Link href={`/listing/${l.id}`}><Route l={l} big /></Link>
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          {l.cargoName && <b>{l.cargoName}</b>}
          <span className="inline-flex items-center gap-1 text-muted"><Weight className="size-3.5" />{l.weightT} {d.common.t}{l.volumeM3 ? ` · ${l.volumeM3} ${d.common.m3}` : ''}</span>
          <Chip tone="muted"><Truck className="size-3" />{d.body[l.bodyType]}</Chip>
          <Badges l={l} compact />
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
          <Link href={`/u/${l.owner.id}`} className="flex min-w-0 items-center gap-2">
            <Avatar name={l.owner.name} src={l.owner.avatarUrl} size={30} />
            <span className="min-w-0"><b className="block truncate text-[13px]">{l.owner.company || l.owner.name}</b><span className="flex items-center gap-1 text-[11.5px] text-muted"><Stars value={l.owner.rating.avg} size={10} />{l.owner.rating.avg ?? '—'}</span></span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5">
            <button onClick={() => shareListing(l, `${locName(l.from, lang)} → ${l.to ? locName(l.to, lang) : ''}`)} className="grid size-9 place-items-center rounded-xl border border-line text-[#229ed9]" aria-label={d.list.shareTg}><Send className="size-4" /></button>
            {l.contactHidden ? (
              <Button size="sm" variant="ghost" href={`/auth?next=/listing/${l.id}`}><Lock className="size-3.5" />{d.list.call}</Button>
            ) : !l.isMine && (showPhone && l.contactPhone ? (
              <a href={`tel:${l.contactPhone}`} className="text-sm font-bold text-ocean">{phoneFmt(l.contactPhone)}</a>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => setShowPhone(true)} aria-label={d.list.call}><Phone className="size-4" /></Button>
                <Button size="sm" onClick={() => write(l)}><MessageSquare className="size-4" />{d.list.write}</Button>
              </>
            ))}
          </div>
        </div>
      </article>
    </Tilt>
  );
}
