'use client';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, Eye, Flag, HeartHandshake, Layers, Lock, MessageSquare, Package, Pencil, Phone, Ruler, Satellite, Send, ShieldCheck, Truck, Wallet, Weight } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toGeo } from '@/components/map/geo';
import { ListingCard, shareListing, useWrite } from '@/components/listings/ListingCard';
import { OptionChips } from '@/components/listings/OptionsPanel';
import { MESSENGERS, VehicleGlyph, categoryIcon, messengerLink } from '@/components/listings/meta';
import { Avatar, Chip, Empty, Reveal, Skeleton, Stars } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { ago, dateLong, daysLeft, dm, locFull, locName, phoneFmt, priceOf } from '@/lib/format';
import type { ListingDetail } from '@/lib/types';

// 3D marshrut xaritasi alohida bo'lak bo'lib yuklanadi
const RouteGlobe = dynamic(() => import('@/components/map/RouteGlobe'), { ssr: false, loading: () => <div className="mt-5 h-[300px] animate-pulse rounded-2xl bg-[#071526] md:h-[380px]" /> });

export default function ListingPage() {
  const { id } = useParams<{ id: string }>();
  const { d, t, lang } = useT();
  const { user, ready } = useAuth();
  const write = useWrite();
  const toast = useToast();
  const err = useErrorText();
  const [l, setL] = useState<ListingDetail | null>(null);
  const [missing, setMissing] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [report, setReport] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!ready) return;
    api<ListingDetail>(`/listings/${id}`).then(setL).catch(() => setMissing(true));
  }, [id, ready, user?.id]);

  if (missing) return <div className="mx-auto max-w-xl px-4 py-16"><Empty icon={<Package className="size-8" />} title={d.detail.notFound} action={<Button href="/cargo">{d.nav.cargo}</Button>} /></div>;
  if (!l) return <div className="mx-auto grid max-w-[1320px] gap-5 px-4 py-8 md:px-8 lg:grid-cols-[1fr_380px]"><Skeleton className="h-[520px]" /><Skeleton className="h-[360px]" /></div>;

  const price = priceOf(l, d);
  const left = daysLeft(l.expiresAt);
  const status = l.status === 'CLOSED' ? <Chip tone="muted">{d.detail.closed}</Chip> : l.isExpired ? <Chip tone="warn">{d.detail.expired}</Chip> : <Chip tone="ok">{t('detail.active', { n: left })}</Chip>;
  const routeText = `${locName(l.from, lang)} → ${l.to ? locName(l.to, lang) : d.list.anyDest}`;
  const sendReport = async () => {
    setBusy(true);
    try { await api(`/listings/${l.id}/complaints`, { body: { reason } }); toast(d.detail.reportSent); setReport(false); setReason(''); }
    catch (e) { toast(err(e), 'error'); } finally { setBusy(false); }
  };

  const ContactActions = ({ mobile }: { mobile?: boolean }) => l.isMine ? (
    <Button variant="dark" href={`/new?edit=${l.id}`} className={mobile ? 'flex-1' : 'w-full'}><Pencil className="size-4" />{d.common.edit}</Button>
  ) : l.contactHidden ? (
    <Button variant="accent" href={`/auth?next=/listing/${l.id}`} className={mobile ? 'flex-1' : 'w-full'}><Lock className="size-4" />{d.list.loginPhone}</Button>
  ) : (
    <>
      {showPhone && l.contactPhone
        ? <a href={`tel:${l.contactPhone}`} className={clsx('flex h-11 items-center justify-center gap-2 rounded-xl bg-ocean font-bold text-white', mobile ? 'flex-1' : 'w-full')}><Phone className="size-4" />{phoneFmt(l.contactPhone)}</a>
        : <Button onClick={() => setShowPhone(true)} className={mobile ? 'flex-1' : 'w-full'}><Phone className="size-4" />{d.list.call}</Button>}
      <Button variant="ghost" onClick={() => write(l)} className={mobile ? 'flex-1' : 'w-full'}><MessageSquare className="size-4" />{d.list.write}</Button>
      {!mobile && l.contactPhone && l.messengers.length > 0 && (
        <div className="flex gap-2">{MESSENGERS.filter((m) => l.messengers.includes(m.id)).map((m) => (
          <a key={m.id} href={messengerLink(m.id, l.contactPhone!)} target="_blank" rel="noopener noreferrer" className="flex h-10 flex-1 items-center justify-center rounded-xl text-[13px] font-bold text-white transition hover:brightness-110" style={{ background: m.color }}>{m.label}</a>
        ))}</div>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-28 pt-5 md:px-8 lg:pb-6">
      <Link href={l.type === 'CARGO' ? '/cargo' : '/transport'} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" />{l.type === 'CARGO' ? d.list.titleCargo : d.list.titleTransport}
      </Link>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [0.2, 0.8, 0.2, 1] }}
          className="rounded-[22px] border border-line bg-surf p-5 shadow-soft md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap gap-2">{status}<Chip tone="muted"><Eye className="size-3" />{t('detail.views', { n: l.views })}</Chip><Chip tone="muted"><Clock className="size-3" />{ago(l.createdAt, d, (s, v) => s.replace('{n}', String(v.n)))}</Chip>
              {l.isBoosted && <Chip tone="gold">{d.list.top}</Chip>}</div>
            <div className="text-right"><b className="block font-display text-[30px] font-extrabold tracking-tight text-deep">{price ?? d.list.negotiable}</b><span className="text-sm text-muted">{d.payment[l.payment]}</span></div>
          </div>
          <div className="mt-4 grid grid-cols-[18px_1fr] items-center gap-x-3 gap-y-1">
            <span className="mx-auto size-3.5 rounded-full border-[3px] border-ocean bg-surf" /><span className="font-display text-xl font-extrabold tracking-tight md:text-[22px]">{locName(l.from, lang)}<small className="ml-2 text-[13px] font-semibold text-muted">{l.from.parent ? locName(l.from.parent, lang) + ', ' : ''}{l.from.country}</small></span>
            {l.from2 && <><span className="mx-auto h-3 w-0.5 bg-line" /><span /><span className="mx-auto size-2.5 rounded-full border-2 border-ocean bg-surf" /><span className="text-[15px] font-semibold">{locName(l.from2, lang)} <small className="font-medium text-muted">· {d.extra.from2}</small></span></>}
            <span className="mx-auto h-6 w-0.5 bg-[repeating-linear-gradient(var(--color-line)_0_4px,transparent_4px_8px)]" /><span />
            {l.to2 && <><span className="mx-auto size-2.5 rounded-full bg-ocean/60" /><span className="text-[15px] font-semibold">{locName(l.to2, lang)} <small className="font-medium text-muted">· {d.extra.to2}</small></span><span className="mx-auto h-3 w-0.5 bg-line" /><span /></>}
            <span className="mx-auto size-3.5 rounded-full bg-ocean" /><span className="font-display text-xl font-extrabold tracking-tight md:text-[22px]">{l.to ? locName(l.to, lang) : d.list.anyDest}{l.to && <small className="ml-2 text-[13px] font-semibold text-muted">{l.to.parent ? locName(l.to.parent, lang) + ', ' : ''}{l.to.country}</small>}</span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {[[Package, d.detail.cargo, l.cargoName ?? (l.vehicleKind ? d.vk[l.vehicleKind] : d.type.TRANSPORT)], [Weight, d.detail.weightVolume, `${l.weightT} ${d.common.t}${l.volumeM3 ? ` · ${l.volumeM3} ${d.common.m3}` : ''}`],
              [Truck, d.detail.body, d.body[l.bodyType]], [Calendar, d.detail.dates, `${dm(l.dateFrom)}${l.dateTo ? ` – ${dm(l.dateTo)}` : ''}`]].map(([I, label, val]) => {
              const Icon = I as typeof Package;
              return <div key={label as string} className="rounded-2xl bg-surf2 px-4 py-3"><span className="flex items-center gap-1.5 text-xs font-semibold text-muted"><Icon className="size-3.5" />{label as string}</span><b className="mt-0.5 block text-[15px]">{val as string}</b></div>;
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {l.category && (() => { const I = categoryIcon(l.category); return <span className="inline-flex items-center gap-1.5 rounded-xl bg-[color-mix(in_srgb,var(--color-ocean)_8%,white)] px-3 py-2 text-[13px] font-semibold text-ocean"><I className="size-4" />{d.extra.category}: {d.cat[l.category]}</span>; })()}
            {l.vehicleKind && <span className="inline-flex items-center gap-2 rounded-xl bg-surf2 px-3 py-2 text-[13px] font-semibold"><VehicleGlyph kind={l.vehicleKind} className="h-4 w-10 text-ocean" />{d.vk[l.vehicleKind]}</span>}
            {l.trucks > 1 && <span className="inline-flex items-center gap-1.5 rounded-xl bg-surf2 px-3 py-2 text-[13px] font-semibold"><Truck className="size-4 text-ocean" />{t(l.vehicleKind === 'WAGON' ? 'extra.wagonsN' : 'extra.trucksN', { n: l.trucks })}</span>}
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-surf2 px-3 py-2 text-[13px] font-semibold"><Layers className="size-4 text-ocean" />{d.mode[l.loadMode]}</span>
            {l.size && <span className="inline-flex items-center gap-1.5 rounded-xl bg-surf2 px-3 py-2 text-[13px] font-semibold"><Ruler className="size-4 text-ocean" />{[l.size.l, l.size.w, l.size.h].map((x) => x ?? '—').join(' × ')} m</span>}
            {l.hasGps && <span className="inline-flex items-center gap-1.5 rounded-xl bg-[color-mix(in_srgb,var(--color-aqua)_14%,white)] px-3 py-2 text-[13px] font-semibold text-[#0f766e]"><Satellite className="size-4" />{d.extra.gps}</span>}
          </div>
          {l.humanitarian && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#fecdd3] bg-[#fff1f3] p-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e11d48] text-white"><HeartHandshake className="size-5" /></span>
              <span><b className="block text-sm text-[#be123c]">{d.more.humanitarian}</b><small className="text-[12.5px] text-[#9f1239]/80">{l.type === 'CARGO' ? d.more.humCargo : d.more.humTransport}</small></span>
            </div>
          )}
          {l.options.length > 0 && <div className="mt-4"><b className="mb-2 block font-display text-[15px]">{d.more.title}</b><OptionChips options={l.options} values={l.optionValues} grouped /></div>}
          <RouteGlobe from={toGeo(l.from, lang)} to={toGeo(l.to, lang)} distanceLabel={d.wiz.airDistance} className="mt-5 h-[300px] rounded-2xl md:h-[380px]" />
          {l.note && <p className="mt-5 leading-relaxed text-muted"><b className="text-ink">{d.detail.note}:</b> {l.note}</p>}
          <p className="mt-4 text-xs text-muted">{locFull(l.from, lang)} {l.to ? `→ ${locFull(l.to, lang)}` : ''} · {dateLong(l.createdAt, d)}</p>
        </motion.section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1, duration: .7, ease: [0.2, 0.8, 0.2, 1] }}
            className="rounded-[22px] border border-line bg-surf p-5 shadow-soft">
            <Link href={`/u/${l.owner.id}`} className="flex items-center gap-3">
              <Avatar name={l.owner.name} src={l.owner.avatarUrl} size={52} />
              <span className="min-w-0"><b className="flex items-center gap-1.5 truncate font-display text-[17px]">{l.owner.company || l.owner.name}{l.owner.phoneVerified && <ShieldCheck className="size-4 text-ocean" />}</b>
                <span className="text-xs text-muted">{d.roles[l.owner.role]} · {t('detail.since', { d: dateLong(l.owner.createdAt, d) })}</span></span>
            </Link>
            <div className="my-4 flex items-center gap-2.5"><b className="font-display text-2xl">{l.owner.rating.avg ?? '—'}</b><Stars value={l.owner.rating.avg} /><span className="text-sm text-muted">({l.owner.rating.count})</span></div>
            <div className="hidden flex-col gap-2 lg:flex"><ContactActions /></div>
            <button onClick={() => shareListing(l, routeText)} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-[#229ed9] transition hover:border-[#229ed9]"><Send className="size-4" />{d.list.shareTg}</button>
            <Link href={`/u/${l.owner.id}`} className="mt-3 block text-center text-sm font-semibold text-ocean">{d.detail.profile}</Link>
          </motion.div>
          {!l.isMine && user && (
            <button onClick={() => setReport(true)} className="flex items-center gap-2 px-1 text-sm text-muted hover:text-bad"><Flag className="size-4" />{d.detail.suspicious} <b className="text-bad">{d.detail.report}</b></button>
          )}
          {l.isMine && <Button variant="ghost" href="/my"><Wallet className="size-4" />{d.detail.manage}</Button>}
        </aside>
      </div>

      {l.similar.length > 0 && (
        <Reveal className="mt-10">
          <h2 className="mb-4 font-display text-xl font-bold">{d.detail.similar}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{l.similar.map((s) => <ListingCard key={s.id} l={s} />)}</div>
        </Reveal>
      )}

      {/* Telefonda pastki harakat paneli */}
      <div className="fixed inset-x-0 bottom-[68px] z-40 flex gap-2 border-t border-line bg-surf/95 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => shareListing(l, routeText)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line text-[#229ed9]" aria-label={d.list.shareTg}><Send className="size-5" /></button>
        <ContactActions mobile />
      </div>

      <Modal open={report} onClose={() => setReport(false)} title={d.detail.reportTitle}>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} maxLength={500} placeholder={d.detail.reportPh}
          className="w-full rounded-xl border border-line p-3.5 text-sm outline-none focus:border-ocean" />
        <div className="mt-4 grid grid-cols-2 gap-2.5"><Button variant="ghost" onClick={() => setReport(false)}>{d.common.cancel}</Button>
          <Button variant="danger" loading={busy} disabled={reason.trim().length < 3} onClick={sendReport}><Flag className="size-4" />{d.detail.report}</Button></div>
      </Modal>
    </div>
  );
}
