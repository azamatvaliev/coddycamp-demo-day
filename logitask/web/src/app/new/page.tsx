'use client';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, BookmarkPlus, Check, CheckCircle2, Copy, FileClock, HeartHandshake, Lightbulb, ListChecks, Minus, Package, Pencil, Plus,
  Satellite, Send, Sparkles, Trash2, Truck, X,
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Suspense, useEffect, useRef, useState } from 'react';
import { shareListing } from '@/components/listings/ListingCard';
import { LocationInput } from '@/components/listings/LocationInput';
import { BODY_TYPES, CURRENCIES, PAYMENTS, WAGON_BODIES } from '@/components/listings/Search';
import { OptionChips, OptionsModal, type OptState } from '@/components/listings/OptionsPanel';
import { CATEGORIES, LOAD_MODES, MESSENGERS, PRICE_UNITS, VEHICLE_KINDS, VehicleGlyph, categoryIcon } from '@/components/listings/meta';
import { toGeo } from '@/components/map/geo';
import { Skeleton } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { dm, locName, money } from '@/lib/format';
import type { BodyType, CargoCategory, Currency, Listing, ListingDetail, ListingType, LoadMode, Loc, Messenger, Payment, PriceUnit, VehicleKind } from '@/lib/types';

/* ============================================================
 * E'lon berish ustasi (wizard): Turi → Marshrut → Yuk/Mashina → Narx va aloqa → Qo'shimcha → Ko'rib chiqish.
 * Qoralama avtomatik saqlanadi; shablonlar; "o'xshash e'lon" yaratish.
 * ============================================================ */

type Form = {
  type: ListingType; from: Loc | null; to: Loc | null; dateFrom: string; dateTo: string; cargoName: string; bodyType: BodyType;
  weightT: string; volumeM3: string; price: string; currency: Currency; payment: Payment; contactPhone: string; contactName: string; note: string;
  from2: Loc | null; to2: Loc | null; via: boolean; category: CargoCategory | null; vehicleKind: VehicleKind | null; trucks: number; loadMode: LoadMode;
  lengthM: string; widthM: string; heightM: string; hasGps: boolean; priceUnit: PriceUnit; messengers: Messenger[];
  humanitarian: boolean; opt: OptState;
};
// 3D xarita alohida bo'lak bo'lib yuklanadi
const RouteGlobe = dynamic(() => import('@/components/map/RouteGlobe'), { ssr: false, loading: () => <div className="mt-3 h-[240px] animate-pulse rounded-2xl bg-[#071526]" /> });

type StepKey = 'type' | 'route' | 'details' | 'price' | 'extra' | 'review';
type Template = { id: string; name: string; form: Form };

const DRAFT_KEY = 'fl_post_draft_v1';
const TPL_KEY = 'fl_post_templates_v1';
const dayStr = (add = 0) => new Date(Date.now() + add * 86_400_000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const empty = (): Form => ({
  type: 'CARGO', from: null, to: null, dateFrom: dayStr(), dateTo: '', cargoName: '', bodyType: 'TENT', weightT: '', volumeM3: '', price: '', currency: 'UZS',
  payment: 'NEGOTIABLE', contactPhone: '', contactName: '', note: '', from2: null, to2: null, via: false, category: null, vehicleKind: null, trucks: 1,
  loadMode: 'FULL', lengthM: '', widthM: '', heightM: '', hasGps: false, priceUnit: 'TOTAL', messengers: [], humanitarian: false, opt: { options: [], values: {} },
});
const str = (n: number | null | undefined) => (n != null ? String(n) : '');
const fromListing = (l: Listing, keepDates: boolean): Form => ({
  type: l.type, from: l.from, to: l.to, dateFrom: keepDates ? l.dateFrom.slice(0, 10) : dayStr(), dateTo: keepDates && l.dateTo ? l.dateTo.slice(0, 10) : '',
  cargoName: l.cargoName ?? '', bodyType: l.bodyType, weightT: String(l.weightT), volumeM3: str(l.volumeM3),
  price: str(l.price), currency: l.currency, payment: l.payment, contactPhone: l.contactPhone ?? '', contactName: l.contactName ?? '', note: l.note ?? '',
  from2: l.from2, to2: l.to2, via: !!(l.from2 || l.to2), category: l.category, vehicleKind: l.vehicleKind, trucks: l.trucks, loadMode: l.loadMode,
  lengthM: str(l.size?.l), widthM: str(l.size?.w), heightM: str(l.size?.h), hasGps: l.hasGps, priceUnit: l.priceUnit, messengers: l.messengers,
  humanitarian: l.humanitarian, opt: { options: l.options, values: l.optionValues ?? {} },
});

/** Namunaviy mashinalar — bir bosishda og'irlik, hajm, kuzov va turi to'ladi */
const PRESETS: { key: 'pFura' | 'pRef' | 'pCont' | 'pIso' | 'pTruck' | 'pIsuzu' | 'pGazel' | 'pWagon'; vk: VehicleKind; body: BodyType; w: number; v: number; size?: [number, number, number] }[] = [
  { key: 'pFura', vk: 'SEMI', body: 'TENT', w: 20, v: 82, size: [13.6, 2.45, 2.7] },
  { key: 'pRef', vk: 'SEMI', body: 'REFRIGERATOR', w: 20, v: 86, size: [13.6, 2.46, 2.6] },
  { key: 'pIso', vk: 'SEMI', body: 'ISOTHERM', w: 20, v: 86 },
  { key: 'pCont', vk: 'SEMI', body: 'CONTAINER', w: 26, v: 67, size: [12.03, 2.35, 2.39] },
  { key: 'pTruck', vk: 'TRUCK', body: 'TENT', w: 10, v: 45 },
  { key: 'pIsuzu', vk: 'TRUCK', body: 'TENT', w: 5, v: 25 },
  { key: 'pGazel', vk: 'TRUCK', body: 'TENT', w: 1.5, v: 10 },
  { key: 'pWagon', vk: 'WAGON', body: 'COVERED_WAGON', w: 68, v: 120 },
];

const inputCls = 'h-12 w-full rounded-xl border border-line bg-surf px-3.5 text-[15px] font-medium outline-none transition focus:border-ocean focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-ocean)_14%,transparent)]';
const pill = (on: boolean) => clsx('shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition', on ? 'border-ink bg-ink text-white' : 'border-line bg-surf hover:border-muted');
const store = {
  get<T>(k: string, fb: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fb; } catch { return fb; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* xotira to'la yoki yopiq */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* */ } },
};

function F({ label, hint, error, children, req }: { label: string; hint?: string; error?: string; children: React.ReactNode; req?: boolean }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[13px] font-semibold">{label}{req && <em className="not-italic text-bad"> *</em>}</span>
      {children}
      {error ? <p className="mt-1 text-xs font-medium text-bad">{error}</p> : hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </label>
  );
}
function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[22px] border border-line bg-surf p-4 shadow-soft md:p-6">
      <h2 className="font-display text-lg font-bold md:text-xl">{title}</h2>
      {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function NewListing() {
  const { d, t, lang } = useT();
  const { user, ready } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get('edit');
  const toast = useToast();
  const err = useErrorText();
  const [f, setF] = useState<Form>(empty());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(!editId);
  const [last, setLast] = useState<Listing | null>(null);
  const [done, setDone] = useState<Listing | null>(null);
  const [optOpen, setOptOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<{ f: Form; step: number } | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [saveTpl, setSaveTpl] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const set = (p: Partial<Form>) => {
    touched.current = true;
    setF((x) => ({ ...x, ...p }));
    setErrors((e) => { const n = { ...e }; Object.keys(p).forEach((k) => delete n[k]); return n; });
  };

  const isCargo = f.type === 'CARGO';
  const STEPS: StepKey[] = editId ? ['route', 'details', 'price', 'extra', 'review'] : ['type', 'route', 'details', 'price', 'extra', 'review'];
  const key = STEPS[step];
  const stepLabel = (k: StepKey) => ({ type: d.wiz.sType, route: d.wiz.sRoute, details: isCargo ? d.wiz.sCargo : d.wiz.sTruck, price: d.wiz.sPrice, extra: d.wiz.sExtra, review: d.wiz.sReview })[k];

  useEffect(() => { if (ready && !user) router.replace(`/auth?next=/new${editId ? `?edit=${editId}` : ''}`); }, [ready, user, editId, router]);
  useEffect(() => {
    if (!user) return;
    setTemplates(store.get<Template[]>(TPL_KEY, []));
    if (editId) {
      api<ListingDetail>(`/listings/${editId}`).then((l) => { if (!l.isMine) router.replace('/my'); else setF(fromListing(l, true)); }).finally(() => setLoaded(true));
    } else {
      setF((x) => ({ ...x, contactPhone: x.contactPhone || user.phone || '', contactName: x.contactName || user.name }));
      const dr = store.get<{ f: Form; step: number } | null>(DRAFT_KEY, null);
      if (dr?.f?.from || dr?.f?.cargoName) setDraft(dr);
      api<{ items: Listing[] }>('/listings/mine', { query: { tab: 'active' } }).then((r) => setLast(r.items[0] ?? null)).catch(() => undefined);
    }
  }, [user?.id, editId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Qoralamani avtomatik saqlash (tahrirlashda emas)
  useEffect(() => {
    if (editId || !touched.current || done) return;
    const id = setTimeout(() => store.set(DRAFT_KEY, { f, step }), 500);
    return () => clearTimeout(id);
  }, [f, step, editId, done]);

  /* ---------- Tekshirish (har qadam alohida) ---------- */
  const validateStep = (k: StepKey): Record<string, string> => {
    const e: Record<string, string> = {};
    if (k === 'route') {
      if (!f.from) e.from = d.post.vFrom;
      if (isCargo && !f.to) e.to = d.post.vTo;
      if (f.from && f.to && f.from.id === f.to.id) e.to = d.post.vSame;
      if (!f.dateFrom) e.dateFrom = d.post.vDate;
      if (f.dateTo && f.dateTo < f.dateFrom) e.dateTo = d.post.vDateTo;
    }
    if (k === 'details') {
      if (isCargo && !f.category) e.category = d.extra.vCategory;
      if (isCargo && f.cargoName.trim().length < 2) e.cargoName = d.post.vCargo;
      const w = Number(f.weightT); if (!f.weightT || !(w >= 0.1 && w <= 100)) e.weightT = d.post.vWeight;
      if (f.volumeM3 && !(Number(f.volumeM3) >= 0 && Number(f.volumeM3) <= 200)) e.volumeM3 = d.post.vVolume;
      ([['lengthM', 30], ['widthM', 10], ['heightM', 10]] as const).forEach(([kk, max]) => { const v = Number(f[kk]); if (f[kk] && !(v >= 0.1 && v <= max)) e.size = d.extra.vSize; });
    }
    if (k === 'price') {
      if (f.price && !(Number(f.price) >= 0)) e.price = d.post.vPrice;
      if (f.contactPhone.replace(/\D/g, '').length < 9) e.contactPhone = d.post.vPhone;
    }
    return e;
  };
  const stepOk = (k: StepKey) => Object.keys(validateStep(k)).length === 0;
  const firstInvalid = STEPS.findIndex((k) => !stepOk(k));
  const canOpen = (i: number) => i <= step || firstInvalid === -1 || i <= firstInvalid;

  const go = (i: number) => {
    setStep(i); setErrors({});
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const next = () => {
    const e = validateStep(key);
    setErrors(e);
    if (Object.keys(e).length) { toast(Object.values(e)[0], 'error'); return; }
    go(Math.min(step + 1, STEPS.length - 1));
  };

  /* ---------- Joylash ---------- */
  const body = () => ({
    type: f.type, fromId: f.from!.id, toId: f.to?.id ?? null, dateFrom: new Date(`${f.dateFrom}T09:00:00`).toISOString(),
    dateTo: f.dateTo ? new Date(`${f.dateTo}T18:00:00`).toISOString() : undefined, cargoName: isCargo ? f.cargoName.trim() : undefined,
    bodyType: f.bodyType, weightT: Number(f.weightT), volumeM3: f.volumeM3 ? Number(f.volumeM3) : undefined, price: f.price ? Number(f.price) : undefined,
    currency: f.currency, payment: f.payment, contactPhone: f.contactPhone.trim(), contactName: f.contactName.trim() || undefined, note: f.note.trim() || undefined,
    from2Id: f.via ? f.from2?.id ?? null : null, to2Id: f.via ? f.to2?.id ?? null : null,
    category: isCargo ? f.category : undefined, vehicleKind: f.vehicleKind, trucks: f.trucks, loadMode: f.loadMode,
    lengthM: f.lengthM ? Number(f.lengthM) : null, widthM: f.widthM ? Number(f.widthM) : null, heightM: f.heightM ? Number(f.heightM) : null,
    hasGps: !isCargo ? f.hasGps : undefined, priceUnit: f.priceUnit, messengers: f.messengers,
    humanitarian: f.humanitarian, options: f.opt.options, optionValues: f.opt.values,
  });
  const routeText = `${f.from ? locName(f.from, lang) : '…'} → ${f.to ? locName(f.to, lang) : isCargo ? '…' : d.list.anyDest}`;

  const submit = async () => {
    const bad = STEPS.findIndex((k) => !stepOk(k));
    if (bad !== -1) { go(bad); setErrors(validateStep(STEPS[bad])); toast(Object.values(validateStep(STEPS[bad]))[0], 'error'); return; }
    setBusy(true);
    try {
      if (saveTpl) {
        const tpl: Template = { id: String(Date.now()), name: routeText, form: { ...f, dateFrom: '', dateTo: '' } };
        const list = [tpl, ...store.get<Template[]>(TPL_KEY, []).filter((x) => x.name !== tpl.name)].slice(0, 10);
        store.set(TPL_KEY, list); setTemplates(list); toast(d.wiz.templateSaved);
      }
      if (editId) { await api(`/listings/${editId}`, { method: 'PATCH', body: body() }); toast(d.common.save + ' ✓'); router.push(`/listing/${editId}`); }
      else { setDone(await api<Listing>('/listings', { body: body() })); store.del(DRAFT_KEY); }
    } catch (e2) {
      toast(err(e2), 'error');
      if ((e2 as { code?: string }).code === 'PHONE_REQUIRED') router.push(`/profile?verify=phone&next=${encodeURIComponent('/new')}`);
    } finally { setBusy(false); }
  };

  const applyTemplate = (tpl: Template) => { setF({ ...tpl.form, dateFrom: dayStr(), dateTo: '', contactPhone: tpl.form.contactPhone || user?.phone || '' }); touched.current = true; go(1); };
  const delTemplate = (id: string) => { const list = templates.filter((x) => x.id !== id); setTemplates(list); store.set(TPL_KEY, list); };

  if (!user || !loaded) return <div className="mx-auto max-w-[1180px] px-4 py-8"><Skeleton className="h-[640px]" /></div>;
  const price = money(f.price ? Number(f.price) : null, f.currency, d);

  /* ---------- Maslahatlar (ko'rib chiqish qadamida) ---------- */
  const tips = [
    !f.price && d.wiz.tipPrice,
    !f.volumeM3 && d.wiz.tipVolume,
    !f.note.trim() && d.wiz.tipNote,
    f.messengers.length === 0 && d.wiz.tipMessenger,
    !f.dateTo && d.wiz.tipDate,
  ].filter(Boolean) as string[];

  /* ---------- Jonli ko'rinish (kartochka) ---------- */
  const preview = (
    <div className="rounded-[20px] border border-line bg-surf p-5 shadow-soft">
      <div className="flex items-start justify-between"><span className="text-sm"><b>{f.dateFrom ? dm(f.dateFrom) : '—'}</b>{f.dateTo && <span className="text-muted"> — {dm(f.dateTo)}</span>}</span><b className="font-display text-lg text-deep">{price ? price + d.unitShort[f.priceUnit] : d.list.negotiable}</b></div>
      <div className="mt-2 flex flex-wrap items-center gap-2 font-display text-lg font-bold">{f.from ? locName(f.from, lang) : <span className="text-muted">…</span>}<ArrowRight className="size-4 text-aqua" />{f.to ? locName(f.to, lang) : <span className="font-sans text-sm text-muted">{isCargo ? '…' : d.list.anyDest}</span>}</div>
      <RouteGlobe from={toGeo(f.from, lang)} to={toGeo(f.to, lang)} distanceLabel={d.wiz.airDistance} className="mt-3 h-[240px] rounded-2xl" />
      <p className="mt-3 text-sm"><b>{isCargo ? (f.cargoName || '…') : f.vehicleKind ? d.vk[f.vehicleKind] : d.type.TRANSPORT}</b> <span className="text-muted">· {f.weightT || '—'} {d.common.t}{f.volumeM3 ? ` · ${f.volumeM3} ${d.common.m3}` : ''}</span></p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {isCargo && f.category && (() => { const I = categoryIcon(f.category); return <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-ocean)_9%,white)] px-2.5 py-0.5 text-xs font-semibold text-ocean"><I className="size-3" />{d.cat[f.category]}</span>; })()}
        <span className="inline-flex rounded-full bg-surf2 px-2.5 py-0.5 text-xs font-semibold text-muted">{d.body[f.bodyType]}</span>
        {f.trucks > 1 && <span className="inline-flex rounded-full bg-surf2 px-2.5 py-0.5 text-xs font-semibold text-muted">× {f.trucks}</span>}
        {f.loadMode !== 'FULL' && <span className="inline-flex rounded-full bg-[color-mix(in_srgb,var(--color-gold)_16%,white)] px-2.5 py-0.5 text-xs font-semibold text-[#8a6a25]">{d.mode[f.loadMode]}</span>}
        {f.humanitarian && <span className="inline-flex items-center gap-1 rounded-full bg-[#fff1f3] px-2.5 py-0.5 text-xs font-semibold text-[#e11d48]"><HeartHandshake className="size-3" />{d.more.humOnly}</span>}
        {!isCargo && f.hasGps && <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-aqua)_14%,white)] px-2.5 py-0.5 text-xs font-semibold text-[#0f766e]"><Satellite className="size-3" />GPS</span>}
      </div>
    </div>
  );

  /* ---------- Qadamlar mazmuni ---------- */
  const stepType = (
    <div className="flex flex-col gap-4">
      {draft && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gold/50 bg-[color-mix(in_srgb,var(--color-gold)_10%,white)] p-4">
          <FileClock className="size-5 text-[#8a6a25]" />
          <span className="min-w-0 flex-1 text-sm"><b className="block">{d.wiz.draftFound}</b><span className="text-muted">{draft.f.from ? locName(draft.f.from, lang) : '…'} → {draft.f.to ? locName(draft.f.to, lang) : '…'}{draft.f.cargoName ? ` · ${draft.f.cargoName}` : ''}</span></span>
          <Button size="sm" onClick={() => { setF(draft.f); touched.current = true; setDraft(null); go(Math.max(1, Math.min(draft.step, 5))); }}>{d.wiz.draftContinue}</Button>
          <Button size="sm" variant="ghost" onClick={() => { store.del(DRAFT_KEY); setDraft(null); }}>{d.wiz.draftDiscard}</Button>
        </div>
      )}
      <Card title={d.wiz.typeTitle} sub={d.wiz.typeSub}>
        <div className="grid gap-3 sm:grid-cols-2">
          {([['CARGO', Package, d.wiz.cargoCard, d.wiz.cargoCardSub], ['TRANSPORT', Truck, d.wiz.truckCard, d.wiz.truckCardSub]] as const).map(([ty, I, title, sub]) => {
            const on = f.type === ty;
            return (
              <button key={ty} type="button" onClick={() => { set({ type: ty }); go(1); }}
                className={clsx('group relative flex items-start gap-4 overflow-hidden rounded-2xl border-2 p-5 text-left transition', on ? 'border-ocean bg-[color-mix(in_srgb,var(--color-ocean)_6%,white)]' : 'border-line hover:-translate-y-0.5 hover:border-ocean/50 hover:shadow-lift')}>
                <span className={clsx('grid size-14 shrink-0 place-items-center rounded-2xl transition', on ? 'bg-ocean text-white' : 'bg-surf2 text-ocean group-hover:bg-ocean group-hover:text-white')}><I className="size-7" /></span>
                <span className="min-w-0"><b className="block font-display text-lg">{title}</b><span className="text-sm text-muted">{sub}</span>
                  <span className="mt-3 flex items-center gap-1 text-sm font-bold text-ocean">{d.wiz.next}<ArrowRight className="size-4 transition group-hover:translate-x-1" /></span></span>
              </button>
            );
          })}
        </div>
      </Card>
      {(templates.length > 0 || last) && (
        <Card title={d.wiz.quick} sub={d.wiz.templatesHint}>
          <div className="flex flex-col gap-2">
            {last && (
              <button type="button" onClick={() => { setF(fromListing(last, false)); touched.current = true; go(1); }} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-left text-sm transition hover:border-ocean">
                <Copy className="size-4 text-ocean" /><span className="min-w-0 flex-1"><b>{d.post.repeat}</b><span className="block truncate text-muted">{locName(last.from, lang)} → {last.to ? locName(last.to, lang) : d.list.anyDest}</span></span><ArrowRight className="size-4 text-muted" />
              </button>
            )}
            {templates.map((tpl) => (
              <div key={tpl.id} className="flex items-center gap-2 rounded-xl border border-line pl-4 text-sm transition hover:border-ocean">
                <button type="button" onClick={() => applyTemplate(tpl)} className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left">
                  <BookmarkPlus className="size-4 text-gold" /><span className="min-w-0 flex-1"><b className="block truncate">{tpl.name}</b><span className="text-muted">{tpl.form.type === 'CARGO' ? d.wiz.cargoCard : d.wiz.truckCard}{tpl.form.cargoName ? ` · ${tpl.form.cargoName}` : ''}</span></span>
                </button>
                <button type="button" onClick={() => delTemplate(tpl.id)} className="grid size-10 place-items-center text-muted hover:text-bad" aria-label={d.common.delete}><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );

  const stepRoute = (
    <Card title={d.post.s1}>
      <div className="grid gap-4 md:grid-cols-2">
        <div><LocationInput label={`${d.search.from} *`} placeholder={d.search.fromPh} value={f.from} onChange={(from) => set({ from })} error={errors.from} />{!errors.from && <p className="mt-1 text-xs text-muted">{d.wiz.hFrom}</p>}</div>
        <div><LocationInput label={`${d.search.to}${isCargo ? ' *' : ''}`} placeholder={isCargo ? d.search.fromPh : d.post.toAny} value={f.to} onChange={(to) => set({ to })} error={errors.to} />{!errors.to && <p className="mt-1 text-xs text-muted">{isCargo ? d.wiz.hTo : d.wiz.hToT}</p>}</div>
      </div>
      <AnimatePresence initial={false}>
        {f.via ? (
          <motion.div key="via" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-3 grid gap-3 rounded-2xl border border-dashed border-line bg-surf2/60 p-3 md:grid-cols-[1fr_1fr_auto]">
              <LocationInput label={d.extra.from2} placeholder={d.search.fromPh} value={f.from2} onChange={(from2) => set({ from2 })} />
              <LocationInput label={d.extra.to2} placeholder={d.search.fromPh} value={f.to2} onChange={(to2) => set({ to2 })} />
              <button type="button" onClick={() => set({ via: false, from2: null, to2: null })} className="grid size-10 place-items-center self-end rounded-xl text-muted hover:bg-surf hover:text-bad md:mb-1" aria-label={d.common.delete}><X className="size-5" /></button>
            </div>
          </motion.div>
        ) : (
          <button type="button" onClick={() => set({ via: true })} className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ocean"><Plus className="size-4" />{d.extra.addVia}</button>
        )}
      </AnimatePresence>
      <div className="mt-5 border-t border-line pt-5">
        <span className="mb-2 block text-[13px] font-semibold">{isCargo ? d.post.dateFrom : d.post.dateFromT}<em className="not-italic text-bad"> *</em> <span className="font-normal text-muted">— {isCargo ? d.wiz.hDate : d.wiz.hDateT}</span></span>
        <div className="mb-3 flex flex-wrap gap-2">
          {([[0, d.wiz.today], [1, d.wiz.tomorrow], [2, d.wiz.after]] as const).map(([n, label]) => (
            <button key={n} type="button" onClick={() => set({ dateFrom: dayStr(n), ...(f.dateTo && f.dateTo < dayStr(n) ? { dateTo: '' } : {}) })} className={pill(f.dateFrom === dayStr(n))}>{label} · {dm(dayStr(n))}</button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <F label={d.search.date} error={errors.dateFrom}><input type="date" min={dayStr()} value={f.dateFrom} onChange={(e) => set({ dateFrom: e.target.value })} className={inputCls} /></F>
          <F label={`${d.post.dateTo} (${d.common.optional})`} error={errors.dateTo}><input type="date" min={f.dateFrom} value={f.dateTo} onChange={(e) => set({ dateTo: e.target.value })} className={inputCls} /></F>
        </div>
      </div>
    </Card>
  );

  const stepDetails = (
    <Card title={isCargo ? d.post.s2 : d.post.s2t}>
      {/* Namunaviy mashinalar */}
      <span className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold"><Sparkles className="size-4 text-gold" />{d.wiz.presets}</span>
      <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {PRESETS.map((p) => {
          const on = f.vehicleKind === p.vk && f.bodyType === p.body && Number(f.weightT) === p.w && Number(f.volumeM3) === p.v;
          return (
            <button key={p.key} type="button" onClick={() => set({ vehicleKind: p.vk, bodyType: p.body, weightT: String(p.w), volumeM3: String(p.v), ...(p.size ? { lengthM: String(p.size[0]), widthM: String(p.size[1]), heightM: String(p.size[2]) } : { lengthM: '', widthM: '', heightM: '' }) })}
              className={clsx('flex shrink-0 items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left transition', on ? 'border-ocean bg-[color-mix(in_srgb,var(--color-ocean)_7%,white)]' : 'border-line hover:border-ocean/50')}>
              <VehicleGlyph kind={p.vk} className="h-5 w-11 shrink-0 text-ocean" />
              <span className="leading-tight"><b className="block text-[13px]">{d.wiz[p.key]}</b><small className="text-[11.5px] text-muted">{p.w} {d.common.t} · {p.v} {d.common.m3}</small></span>
            </button>
          );
        })}
      </div>

      {isCargo && (
        <div className="mb-4">
          <span className="mb-1.5 block text-[13px] font-semibold">{d.extra.category}<em className="not-italic text-bad"> *</em> <span className="font-normal text-muted">— {d.wiz.hCategory}</span></span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {CATEGORIES.map(({ id, icon: I }) => {
              const on = f.category === id;
              return (
                <button type="button" key={id} onClick={() => set({ category: id, ...(!f.cargoName.trim() || CATEGORIES.some((c) => d.cat[c.id] === f.cargoName) ? { cargoName: id === 'OTHER' ? '' : d.cat[id] } : {}) })}
                  className={clsx('flex flex-col items-center gap-1.5 rounded-2xl border-2 px-1.5 py-3 text-center text-[12px] font-semibold leading-tight transition',
                    on ? 'border-ocean bg-[color-mix(in_srgb,var(--color-ocean)_7%,white)] text-ocean' : 'border-line hover:-translate-y-0.5 hover:border-muted/50')}>
                  <span className={clsx('grid size-9 place-items-center rounded-xl transition', on ? 'bg-ocean text-white' : 'bg-surf2 text-ocean')}><I className="size-[18px]" /></span>{d.cat[id]}
                </button>
              );
            })}
          </div>
          {errors.category && <p className="mt-1 text-xs font-medium text-bad">{errors.category}</p>}
          <div className="mt-3"><F label={d.post.cargoName} error={errors.cargoName} req><input value={f.cargoName} onChange={(e) => set({ cargoName: e.target.value })} placeholder={d.post.cargoNamePh} maxLength={100} className={inputCls} /></F></div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <F label={isCargo ? d.post.weight : d.post.capacity} error={errors.weightT} hint={d.wiz.hWeight} req><input inputMode="decimal" value={f.weightT} onChange={(e) => set({ weightT: e.target.value.replace(/[^\d.]/g, '') })} placeholder="20" className={inputCls} /></F>
        <F label={d.post.volume} error={errors.volumeM3}><input inputMode="decimal" value={f.volumeM3} onChange={(e) => set({ volumeM3: e.target.value.replace(/[^\d.]/g, '') })} placeholder="82" className={inputCls} /></F>
        <F label={f.vehicleKind === 'WAGON' ? d.extra.wagons : d.extra.trucks}>
          <div className="flex h-12 items-center rounded-xl border border-line bg-surf">
            <button type="button" onClick={() => set({ trucks: Math.max(1, f.trucks - 1) })} className="grid h-full w-12 place-items-center text-muted hover:text-ink" aria-label="-"><Minus className="size-4" /></button>
            <b className="flex-1 text-center font-display text-lg">{f.trucks}</b>
            <button type="button" onClick={() => set({ trucks: Math.min(50, f.trucks + 1) })} className="grid h-full w-12 place-items-center text-muted hover:text-ink" aria-label="+"><Plus className="size-4" /></button>
          </div>
        </F>
      </div>

      <div className="mt-5"><span className="mb-1.5 block text-[13px] font-semibold">{d.extra.vehicleKind}</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {([null, ...VEHICLE_KINDS] as (VehicleKind | null)[]).map((k) => {
            const on = f.vehicleKind === k;
            return (
              <button type="button" key={k ?? 'any'} onClick={() => { const list = k === 'WAGON' ? WAGON_BODIES : BODY_TYPES; set({ vehicleKind: k, ...(list.includes(f.bodyType) ? {} : { bodyType: list[0] }) }); }}
                className={clsx('flex items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left text-[13px] font-semibold transition', on ? 'border-ocean bg-[color-mix(in_srgb,var(--color-ocean)_7%,white)] text-ocean' : 'border-line hover:border-muted/50')}>
                {k ? <VehicleGlyph kind={k} className="h-5 w-12 shrink-0" /> : <Truck className="size-5 shrink-0" />}<span className="leading-tight">{k ? d.vk[k] : d.extra.anyVehicle}</span>
              </button>
            );
          })}
        </div></div>
      <div className="mt-4"><span className="mb-1.5 block text-[13px] font-semibold">{f.vehicleKind === 'WAGON' ? d.extra.wagonBody : d.search.body}<em className="not-italic text-bad"> *</em></span>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">{(f.vehicleKind === 'WAGON' ? WAGON_BODIES : BODY_TYPES).map((b) => <button type="button" key={b} onClick={() => set({ bodyType: b })} className={pill(f.bodyType === b)}>{d.body[b]}</button>)}</div></div>
      <div className="mt-4"><span className="mb-1.5 block text-[13px] font-semibold">{d.extra.loadMode}</span>
        <div className="flex flex-wrap gap-2">{LOAD_MODES.map((m) => <button type="button" key={m} onClick={() => set({ loadMode: m })} className={pill(f.loadMode === m)}>{d.mode[m]}</button>)}</div></div>
      <div className="mt-4"><span className="mb-1.5 block text-[13px] font-semibold">{isCargo ? d.extra.sizeCargo : d.extra.sizeTruck} <span className="font-normal text-muted">({d.common.optional})</span></span>
        <div className="grid grid-cols-3 gap-2 sm:max-w-md">
          {([['lengthM', d.extra.sizeL, '13.6'], ['widthM', d.extra.sizeW, '2.45'], ['heightM', d.extra.sizeH, '2.7']] as const).map(([k, label, ph]) => (
            <label key={k} className="block"><input inputMode="decimal" value={f[k]} onChange={(e) => set({ [k]: e.target.value.replace(/[^\d.]/g, '') } as Partial<Form>)} placeholder={ph} className={clsx(inputCls, 'text-center')} />
              <small className="mt-1 block text-center text-[11.5px] text-muted">{label}</small></label>
          ))}
        </div>
        {errors.size && <p className="mt-1 text-xs font-medium text-bad">{errors.size}</p>}</div>
      {!isCargo && (
        <button type="button" onClick={() => set({ hasGps: !f.hasGps })} className={clsx('mt-4 flex w-full items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition', f.hasGps ? 'border-aqua bg-[color-mix(in_srgb,var(--color-aqua)_8%,white)]' : 'border-line hover:border-muted/50')}>
          <span className={clsx('grid size-10 shrink-0 place-items-center rounded-xl', f.hasGps ? 'bg-aqua text-white' : 'bg-surf2 text-ocean')}><Satellite className="size-5" /></span>
          <span className="min-w-0 flex-1"><b className="block text-sm">{d.extra.gps}</b><small className="text-[12.5px] text-muted">{d.extra.gpsHint}</small></span>
          <span className={clsx('mt-1 grid size-5 shrink-0 place-items-center rounded-md border-2', f.hasGps ? 'border-aqua bg-aqua text-white' : 'border-line')}>{f.hasGps && <Check className="size-3.5" />}</span>
        </button>
      )}
    </Card>
  );

  const negotiable = !f.price;
  const stepPrice = (
    <Card title={d.post.s3}>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => set({ price: '', payment: 'NEGOTIABLE' })} className={pill(negotiable)}>{d.wiz.negotiable}</button>
        <span className="self-center text-xs text-muted">{d.common.or}</span>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
        <F label={d.post.price} error={errors.price} hint={d.wiz.hPrice}><input inputMode="numeric" value={f.price} onChange={(e) => set({ price: e.target.value.replace(/\D/g, ''), ...(f.payment === 'NEGOTIABLE' && e.target.value ? { payment: 'CASH' } : {}) })} placeholder="2 500 000" className={inputCls} /></F>
        <F label={d.post.currency}><div className="flex h-12 items-center gap-2">{CURRENCIES.map((c) => <button type="button" key={c} onClick={() => set({ currency: c })} className={pill(f.currency === c)}>{d.currency[c]}</button>)}</div></F>
      </div>
      {!negotiable && (
        <div className="mt-4"><span className="mb-1.5 block text-[13px] font-semibold">{d.extra.priceUnit}</span>
          <div className="flex flex-wrap gap-2">{PRICE_UNITS.map((u) => <button type="button" key={u} onClick={() => set({ priceUnit: u })} className={pill(f.priceUnit === u)}>{d.unit[u]}</button>)}</div></div>
      )}
      <div className="mt-4"><span className="mb-1.5 block text-[13px] font-semibold">{d.post.payment}</span>
        <div className="flex flex-wrap gap-2">{PAYMENTS.map((p) => <button type="button" key={p} onClick={() => set({ payment: p })} className={pill(f.payment === p)}>{d.payment[p]}</button>)}</div></div>
      <div className="mt-5 grid gap-3 border-t border-line pt-5 md:grid-cols-2">
        <F label={d.post.phone} error={errors.contactPhone} hint={d.wiz.hPhone} req><input type="tel" value={f.contactPhone} onChange={(e) => set({ contactPhone: e.target.value })} placeholder="+998 90 123 45 67" className={inputCls} /></F>
        <F label={d.post.contactName}><input value={f.contactName} onChange={(e) => set({ contactName: e.target.value })} maxLength={60} className={inputCls} /></F>
      </div>
      <div className="mt-3"><span className="mb-1.5 block text-[13px] font-semibold">{d.extra.messengers}</span>
        <div className="flex flex-wrap gap-2">{MESSENGERS.map((m) => {
          const on = f.messengers.includes(m.id);
          return (
            <button type="button" key={m.id} onClick={() => set({ messengers: on ? f.messengers.filter((x) => x !== m.id) : [...f.messengers, m.id] })}
              className={clsx('flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-[13px] font-semibold transition', on ? 'text-white' : 'border-line bg-surf text-muted hover:text-ink')}
              style={on ? { background: m.color, borderColor: m.color } : undefined}>
              <span className={clsx('grid size-4 place-items-center rounded border', on ? 'border-white bg-white/25' : 'border-line')}>{on && <Check className="size-3" />}</span>{m.label}
            </button>
          );
        })}</div></div>
      <div className="mt-4"><F label={`${d.post.note} (${d.common.optional})`}><textarea value={f.note} onChange={(e) => set({ note: e.target.value })} rows={3} maxLength={500} placeholder={d.post.notePh} className="w-full rounded-xl border border-line p-3.5 text-[15px] outline-none focus:border-ocean" /></F>
        <p className="mt-1 text-right text-xs text-muted">{f.note.length}/500</p></div>
    </Card>
  );

  const stepExtra = (
    <Card title={d.wiz.extraTitle} sub={d.wiz.extraSub}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--color-ocean)_10%,white)] text-ocean"><ListChecks className="size-5" /></span>
          <span className="text-sm">{f.opt.options.length ? <b>{d.more.selected.replace('{n}', String(f.opt.options.length))}</b> : <span className="text-muted">{d.more.none}</span>}</span>
        </div>
        <Button type="button" variant={f.opt.options.length ? 'ghost' : 'primary'} size="sm" onClick={() => setOptOpen(true)}>
          {f.opt.options.length ? <><Pencil className="size-4" />{d.more.edit}</> : <><Plus className="size-4" />{d.more.add}</>}
        </Button>
        {f.opt.options.length > 0 && <div className="w-full"><OptionChips options={f.opt.options} values={f.opt.values} /></div>}
      </div>
      <button type="button" onClick={() => set({ humanitarian: !f.humanitarian })}
        className={clsx('mt-3 flex w-full items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition', f.humanitarian ? 'border-[#e11d48] bg-[#fff1f3]' : 'border-line hover:border-muted/50')}>
        <span className={clsx('grid size-10 shrink-0 place-items-center rounded-xl', f.humanitarian ? 'bg-[#e11d48] text-white' : 'bg-surf2 text-[#e11d48]')}><HeartHandshake className="size-5" /></span>
        <span className="min-w-0 flex-1"><b className="block text-sm">{d.more.humanitarian}</b><small className="text-[12.5px] leading-snug text-muted">{isCargo ? d.more.humCargo : d.more.humTransport}</small></span>
        <span className={clsx('mt-1 grid size-5 shrink-0 place-items-center rounded-md border-2', f.humanitarian ? 'border-[#e11d48] bg-[#e11d48] text-white' : 'border-line')}>{f.humanitarian && <Check className="size-3.5" />}</span>
      </button>
    </Card>
  );

  const row = (label: string, value: React.ReactNode) => (
    <div className="grid grid-cols-[130px_1fr] gap-3 py-1.5 text-sm"><span className="text-muted">{label}</span><span className="min-w-0 font-semibold">{value || '—'}</span></div>
  );
  const block = (title: string, target: StepKey, children: React.ReactNode) => (
    <div className="rounded-2xl border border-line p-4">
      <div className="mb-1 flex items-center justify-between"><b className="font-display">{title}</b>
        <button type="button" onClick={() => go(STEPS.indexOf(target))} className="flex items-center gap-1 text-sm font-semibold text-ocean"><Pencil className="size-3.5" />{d.wiz.edit}</button></div>
      {children}
    </div>
  );
  const stepReview = (
    <div className="flex flex-col gap-4">
      <Card title={d.wiz.reviewTitle} sub={d.wiz.reviewSub}>
        <div className="flex flex-col gap-3">
          {block(d.wiz.route, 'route', <>
            {row(d.search.from, f.from ? locName(f.from, lang) : '')}
            {row(d.search.to, f.to ? locName(f.to, lang) : d.list.anyDest)}
            {f.via && (f.from2 || f.to2) && row(d.extra.via, [f.from2 && locName(f.from2, lang), f.to2 && locName(f.to2, lang)].filter(Boolean).join(', '))}
            {row(d.search.date, `${dm(f.dateFrom)}${f.dateTo ? ` — ${dm(f.dateTo)}` : ''}`)}
          </>)}
          {block(isCargo ? d.wiz.cargoInfo : d.wiz.truckInfo, 'details', <>
            {isCargo && row(d.extra.category, f.category ? `${d.cat[f.category]} · ${f.cargoName}` : '')}
            {row(d.post.weight, `${f.weightT} ${d.common.t}${f.volumeM3 ? ` · ${f.volumeM3} ${d.common.m3}` : ''}${f.trucks > 1 ? ` · × ${f.trucks}` : ''}`)}
            {row(d.search.body, `${d.body[f.bodyType]}${f.vehicleKind ? ` · ${d.vk[f.vehicleKind]}` : ''} · ${d.mode[f.loadMode]}`)}
            {(f.lengthM || f.widthM || f.heightM) && row(d.extra.size, `${f.lengthM || '—'} × ${f.widthM || '—'} × ${f.heightM || '—'} m`)}
          </>)}
          {block(d.wiz.priceInfo, 'price', <>
            {row(d.post.price, price ? `${price}${d.unitShort[f.priceUnit]} · ${d.payment[f.payment]}` : d.wiz.negotiable)}
            {row(d.wiz.contact, `${f.contactPhone}${f.contactName ? ` · ${f.contactName}` : ''}${f.messengers.length ? ` · ${f.messengers.map((m) => MESSENGERS.find((x) => x.id === m)?.label).join(', ')}` : ''}`)}
            {f.note && row(d.post.note, f.note)}
          </>)}
          {(f.opt.options.length > 0 || f.humanitarian) && block(d.wiz.extraInfo, 'extra', <div className="pt-1">
            {f.humanitarian && <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#fff1f3] px-2.5 py-0.5 text-xs font-semibold text-[#e11d48]"><HeartHandshake className="size-3" />{d.more.humOnly}</span>}
            <OptionChips options={f.opt.options} values={f.opt.values} /></div>)}
        </div>
      </Card>
      <div className="lg:hidden"><span className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-muted"><i className="live-dot" />{d.wiz.asCard}</span>{preview}</div>
      <div className={clsx('rounded-[22px] p-5', tips.length ? 'border border-gold/40 bg-[color-mix(in_srgb,var(--color-gold)_8%,white)]' : 'border border-green-200 bg-green-50')}>
        <b className="flex items-center gap-2 font-display">{tips.length ? <><Lightbulb className="size-5 text-gold" />{d.wiz.tips}</> : <><CheckCircle2 className="size-5 text-ok" />{d.wiz.allGood}</>}</b>
        {tips.length > 0 && <ul className="mt-2 flex flex-col gap-1.5 text-sm">{tips.map((x) => <li key={x} className="flex gap-2"><ArrowRight className="mt-0.5 size-4 shrink-0 text-gold" />{x}</li>)}</ul>}
      </div>
      {!editId && (
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surf p-4 text-sm">
          <input type="checkbox" checked={saveTpl} onChange={(e) => setSaveTpl(e.target.checked)} className="size-5 accent-[var(--color-ocean)]" />
          <BookmarkPlus className="size-5 text-gold" /><span><b className="block">{d.wiz.saveTemplate}</b><span className="text-muted">{d.wiz.templatesHint}</span></span>
        </label>
      )}
    </div>
  );

  const content: Record<StepKey, React.ReactNode> = { type: stepType, route: stepRoute, details: stepDetails, price: stepPrice, extra: stepExtra, review: stepReview };
  const isLast = key === 'review';
  const missing = isLast ? STEPS.filter((k) => !stepOk(k)).map(stepLabel) : [];

  /* ---------- Sahifa ---------- */
  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-36 pt-6 md:px-8 lg:pb-12">
      <div ref={top} className="scroll-mt-24" />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-[30px]">{editId ? d.post.editTitle : d.post.title}</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">{d.post.sub}{!editId && <span className="hidden items-center gap-1 sm:inline-flex">· <FileClock className="size-3.5" />{d.wiz.draftAuto}</span>}</p>
        </div>
      </div>

      {/* Bosqichlar ko'rsatkichi */}
      <nav aria-label="steps" className="mb-5">
        <ol className="hidden gap-2 md:flex">
          {STEPS.map((k, i) => {
            const state = i === step ? 'cur' : i < step && stepOk(k) ? 'done' : 'todo';
            const open = canOpen(i);
            return (
              <li key={k} className="flex-1">
                <button type="button" disabled={!open} onClick={() => open && go(i)}
                  className={clsx('group flex w-full items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition',
                    state === 'cur' ? 'border-ocean bg-surf shadow-soft' : state === 'done' ? 'border-line bg-surf hover:border-ocean/50' : 'border-line bg-surf2/60', !open && 'cursor-not-allowed opacity-60')}>
                  <span className={clsx('grid size-7 shrink-0 place-items-center rounded-lg text-[13px] font-bold transition',
                    state === 'cur' ? 'bg-ocean text-white' : state === 'done' ? 'bg-ok text-white' : 'bg-surf2 text-muted')}>{state === 'done' ? <Check className="size-4" /> : i + 1}</span>
                  <span className={clsx('truncate text-[13px] font-semibold', state === 'todo' && 'text-muted')}>{stepLabel(k)}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="md:hidden">
          <div className="mb-2 flex items-center justify-between text-sm"><b className="font-display">{stepLabel(key)}</b><span className="text-muted">{t('wiz.stepOf', { n: step + 1, m: STEPS.length })}</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surf2"><motion.div className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-aqua),var(--color-ocean))]" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: .5 }} /></div>
        </div>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.div key={key} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .32, ease: [0.2, 0.8, 0.2, 1] }}>
              {content[key]}
            </motion.div>
          </AnimatePresence>
          {missing.length > 0 && <p className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-bad">{d.wiz.missing.replace('{list}', missing.join(', '))}</p>}
          {/* Navigatsiya (kompyuter) */}
          {key !== 'type' && (
            <div className="mt-5 hidden items-center justify-between gap-3 lg:flex">
              <Button variant="ghost" size="lg" onClick={() => go(Math.max(0, step - 1))} disabled={step === 0}><ArrowLeft className="size-5" />{d.wiz.back}</Button>
              <div className="flex gap-3">
                {key === 'extra' && <Button variant="ghost" size="lg" onClick={() => go(step + 1)}>{d.wiz.skip}</Button>}
                {isLast
                  ? <Button variant="accent" size="lg" magnetic loading={busy} onClick={submit}><Check className="size-5" />{editId ? d.post.saveChanges : d.post.publish}</Button>
                  : <Button variant="accent" size="lg" onClick={next}>{d.wiz.next}<ArrowRight className="size-5" /></Button>}
              </div>
            </div>
          )}
        </div>

        <aside className="hidden flex-col gap-3 lg:sticky lg:top-24 lg:flex">
          <span className="flex items-center gap-2 text-[13px] font-semibold text-muted"><i className="live-dot" />{d.post.preview}</span>
          {preview}
          {[[Lightbulb, d.post.tipPrice, 'text-ocean'], [Send, d.post.tipShare, 'text-[#229ed9]']].map(([I, txt, c]) => {
            const Icon = I as typeof Send;
            return <div key={txt as string} className="flex gap-2.5 rounded-2xl bg-surf2 px-4 py-3 text-[13px] leading-relaxed"><Icon className={`mt-0.5 size-4 shrink-0 ${c as string}`} />{txt as string}</div>;
          })}
        </aside>
      </div>

      {/* Navigatsiya (telefon) */}
      {key !== 'type' && (
        <div className="fixed inset-x-0 bottom-[68px] z-40 flex gap-2.5 border-t border-line bg-surf/95 px-4 py-3 backdrop-blur lg:hidden">
          <Button variant="ghost" size="lg" onClick={() => go(Math.max(0, step - 1))} aria-label={d.wiz.back}><ArrowLeft className="size-5" /></Button>
          {isLast
            ? <Button variant="accent" size="lg" className="flex-1" loading={busy} onClick={submit}><Check className="size-5" />{editId ? d.post.saveChanges : d.post.publish}</Button>
            : <Button variant="accent" size="lg" className="flex-1" onClick={next}>{key === 'extra' && !f.opt.options.length && !f.humanitarian ? d.wiz.skip : d.wiz.next}<ArrowRight className="size-5" /></Button>}
        </div>
      )}

      <OptionsModal open={optOpen} onClose={() => setOptOpen(false)} value={f.opt} onSave={(opt) => set({ opt })} />

      {/* Muvaffaqiyat oynasi */}
      <AnimatePresence>
        {done && (
          <motion.div className="fixed inset-0 z-[95] grid place-items-center bg-ink/55 p-4 backdrop-blur-[6px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ y: 24, scale: .95, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="w-full max-w-[460px] rounded-[26px] bg-surf p-7 text-center shadow-lift">
              <svg viewBox="0 0 220 120" className="mx-auto h-[120px] w-[220px]">
                <path d="M190 96 C150 70 90 40 30 30" stroke="#2dd4bf" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="260" className="draw" style={{ ['--len' as string]: 260 }} />
                <circle cx="190" cy="96" r="7" fill="#0b74c8" /><circle cx="30" cy="30" r="7" fill="#fff" stroke="#0b74c8" strokeWidth="3" />
                <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.1, type: 'spring', stiffness: 400, damping: 14 }} style={{ transformOrigin: '110px 60px' }}>
                  <circle cx="110" cy="60" r="30" fill="#16a34a" /><path d="M96 60 l10 10 l18 -20" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>
              </svg>
              <h3 className="mt-2 font-display text-2xl font-extrabold">{d.post.successTitle}</h3>
              <p className="mb-5 mt-2 text-sm leading-relaxed text-muted">{t('post.successText', { route: routeText })}</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Button variant="ghost" className="text-[#229ed9]" onClick={() => shareListing(done, routeText)}><Send className="size-4" />{d.list.shareTg}</Button>
                <Button onClick={() => router.push(`/listing/${done.id}`)}>{d.post.viewListing}</Button>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold">
                {/* O'xshash e'lon: hammasi saqlanadi, faqat sana yangilanadi (Lardi-Trans uslubi) */}
                <button onClick={() => { setDone(null); setF({ ...f, dateFrom: dayStr(), dateTo: '' }); go(STEPS.indexOf('route')); }} className="flex items-center gap-1.5 text-ocean"><Copy className="size-4" />{d.wiz.similar}</button>
                <button onClick={() => { setDone(null); setF({ ...empty(), contactPhone: f.contactPhone, contactName: f.contactName }); go(0); }} className="text-muted hover:text-ink">{d.post.another}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Page() {
  return <Suspense><NewListing /></Suspense>;
}
