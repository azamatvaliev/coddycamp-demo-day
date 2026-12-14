'use client';
import clsx from 'clsx';
import { ArrowLeftRight, ArrowUpDown, Calendar, Clock, Package, Search as SearchIcon, SlidersHorizontal, Truck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { locName } from '@/lib/format';
import type { BodyType, CargoCategory, Currency, ListingType, Loc, Payment, VehicleKind } from '@/lib/types';
import { CATEGORIES, CATEGORY_IDS, VEHICLE_KINDS, VehicleGlyph } from './meta';
import { FILTER_OPTIONS } from './options';
import { optLabel } from './OptionsPanel';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { LocationInput } from './LocationInput';

export const BODY_TYPES: BodyType[] = ['TENT', 'REFRIGERATOR', 'ISOTHERM', 'CONTAINER', 'OPEN', 'TANKER', 'CAR_CARRIER', 'OTHER'];
/** Temir yo'l vagonlari turlari */
export const WAGON_BODIES: BodyType[] = ['COVERED_WAGON', 'GONDOLA', 'PLATFORM', 'HOPPER', 'TANKER', 'REFRIGERATOR', 'CONTAINER', 'OTHER'];
export const ALL_BODIES: BodyType[] = [...BODY_TYPES.filter((b) => b !== 'OTHER'), 'COVERED_WAGON', 'GONDOLA', 'PLATFORM', 'HOPPER', 'OTHER'];
export const PAYMENTS: Payment[] = ['CASH', 'TRANSFER', 'CARD', 'NEGOTIABLE'];
export const CURRENCIES: Currency[] = ['UZS', 'USD', 'RUB', 'KZT'];

export type Filters = {
  type: ListingType; from: Loc | null; to: Loc | null; date: string; body: BodyType[];
  wMin: string; wMax: string; vMin: string; pMin: string; pMax: string; cur: Currency; pay: Payment[];
  cat: CargoCategory[]; vk: VehicleKind[]; mode: '' | 'FULL' | 'PARTIAL'; gps: boolean; opt: string[]; hum: boolean;
};
export const emptyFilters = (type: ListingType): Filters => ({ type, from: null, to: null, date: '', body: [], wMin: '', wMax: '', vMin: '', pMin: '', pMax: '', cur: 'USD', pay: [], cat: [], vk: [], mode: '', gps: false, opt: [], hum: false });

/** Filtrlar ↔ URL so'rovi */
export function filtersToQuery(f: Filters): Record<string, string> {
  const q: Record<string, string> = {};
  if (f.from) q.from = f.from.id;
  if (f.to) q.to = f.to.id;
  if (f.date) q.date = f.date;
  if (f.body.length) q.body = f.body.join(',');
  if (f.pay.length) q.pay = f.pay.join(',');
  if (f.cat.length && f.type === 'CARGO') q.cat = f.cat.join(',');
  if (f.vk.length) q.vk = f.vk.join(',');
  if (f.mode) q.mode = f.mode;
  if (f.gps && f.type === 'TRANSPORT') q.gps = '1';
  if (f.opt.length) q.opt = f.opt.join(',');
  if (f.hum) q.hum = '1';
  if (f.wMin) q.wMin = f.wMin;
  if (f.wMax) q.wMax = f.wMax;
  if (f.vMin) q.vMin = f.vMin;
  if (f.pMin || f.pMax) { if (f.pMin) q.pMin = f.pMin; if (f.pMax) q.pMax = f.pMax; q.cur = f.cur; }
  return q;
}

export async function filtersFromParams(type: ListingType, p: URLSearchParams): Promise<Filters> {
  const f = emptyFilters(type);
  const ids = [p.get('from'), p.get('to')].filter(Boolean) as string[];
  const locs = ids.length ? await api<Loc[]>('/locations/by-ids', { query: { ids: ids.join(',') } }).catch(() => [] as Loc[]) : [];
  f.from = locs.find((l) => l.id === p.get('from')) ?? null;
  f.to = locs.find((l) => l.id === p.get('to')) ?? null;
  f.date = p.get('date') ?? '';
  f.body = (p.get('body')?.split(',').filter((x) => ALL_BODIES.includes(x as BodyType)) ?? []) as BodyType[];
  f.pay = (p.get('pay')?.split(',').filter((x) => PAYMENTS.includes(x as Payment)) ?? []) as Payment[];
  f.cat = (p.get('cat')?.split(',').filter((x) => CATEGORY_IDS.includes(x as CargoCategory)) ?? []) as CargoCategory[];
  f.vk = (p.get('vk')?.split(',').filter((x) => VEHICLE_KINDS.includes(x as VehicleKind)) ?? []) as VehicleKind[];
  const m = p.get('mode'); f.mode = m === 'FULL' || m === 'PARTIAL' ? m : '';
  f.gps = p.get('gps') === '1';
  f.opt = p.get('opt')?.split(',').filter((x) => FILTER_OPTIONS.includes(x)) ?? [];
  f.hum = p.get('hum') === '1';
  f.wMin = p.get('wMin') ?? ''; f.wMax = p.get('wMax') ?? ''; f.vMin = p.get('vMin') ?? '';
  f.pMin = p.get('pMin') ?? ''; f.pMax = p.get('pMax') ?? '';
  const c = p.get('cur'); if (c && CURRENCIES.includes(c as Currency)) f.cur = c as Currency;
  return f;
}

export const extraCount = (f: Filters) => [f.body.length > 0, f.pay.length > 0, !!(f.wMin || f.wMax), !!f.vMin, !!(f.pMin || f.pMax), !!f.date, f.type === 'CARGO' && f.cat.length > 0, f.vk.length > 0, !!f.mode, f.type === 'TRANSPORT' && f.gps, f.opt.length > 0, f.hum].filter(Boolean).length;

/* ===== Oxirgi qidiruvlar (brauzerda) ===== */
type Recent = { type: ListingType; from: Loc | null; to: Loc | null };
const RKEY = 'lt_recent';
export function saveRecent(f: Filters) {
  if (!f.from && !f.to) return;
  try {
    const list: Recent[] = JSON.parse(localStorage.getItem(RKEY) ?? '[]');
    const key = (r: Recent) => `${r.type}|${r.from?.id}|${r.to?.id}`;
    const item = { type: f.type, from: f.from, to: f.to };
    localStorage.setItem(RKEY, JSON.stringify([item, ...list.filter((r) => key(r) !== key(item))].slice(0, 4)));
  } catch { /* */ }
}
function useRecent() {
  const [list, setList] = useState<Recent[]>([]);
  useEffect(() => { try { setList(JSON.parse(localStorage.getItem(RKEY) ?? '[]')); } catch { /* */ } }, []);
  return list;
}

/* ===== Kichik maydonlar ===== */
const fieldCls = (dark?: boolean) => clsx('flex min-h-14 items-center gap-2.5 rounded-xl border px-3.5 py-2', dark ? 'glass-field text-white' : 'border-line bg-surf');
const labelCls = (dark?: boolean) => clsx('block text-[11.5px] font-semibold', dark ? 'text-white/55' : 'text-muted');

function Field({ icon: I, label, dark, children, className }: { icon: typeof Calendar; label: string; dark?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <label className={clsx(fieldCls(dark), className)}>
      <I className={clsx('size-[18px] shrink-0', dark ? 'text-aqua' : 'text-ocean')} />
      <span className="min-w-0 flex-1"><small className={labelCls(dark)}>{label}</small>{children}</span>
    </label>
  );
}
const inputCls = (dark?: boolean) => clsx('w-full bg-transparent text-[15px] font-semibold outline-none [color-scheme:light]', dark && 'text-white [color-scheme:dark] placeholder:text-white/45');

/** Qo'shimcha filtrlar (kompyuterda ikkinchi qator, telefonda oyna ichida) */
export function ExtraFilters({ f, set, dark }: { f: Filters; set: (p: Partial<Filters>) => void; dark?: boolean }) {
  const { d } = useT();
  const pill = (on: boolean) => clsx('rounded-full border px-3 py-1.5 text-[13px] font-semibold transition', on ? 'border-ink bg-ink text-white' : dark ? 'border-white/20 text-white/80 hover:border-white/50' : 'border-line bg-surf hover:border-muted');
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  return (
    <div className="flex flex-col gap-4">
      {f.type === 'CARGO' && (
        <div><small className={clsx(labelCls(dark), 'mb-2')}>{d.extra.category}</small>
          <div className="flex flex-wrap gap-2">{CATEGORIES.map(({ id, icon: I }) => (
            <button type="button" key={id} onClick={() => set({ cat: toggle(f.cat, id) })} className={clsx(pill(f.cat.includes(id)), 'inline-flex items-center gap-1.5')}><I className="size-3.5" />{d.cat[id]}</button>
          ))}</div></div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <div><small className={clsx(labelCls(dark), 'mb-2')}>{d.extra.vehicleKind}</small>
          <div className="flex flex-wrap gap-2">{VEHICLE_KINDS.map((k) => (
            <button type="button" key={k} onClick={() => set({ vk: toggle(f.vk, k) })} className={clsx(pill(f.vk.includes(k)), 'inline-flex items-center gap-2')}><VehicleGlyph kind={k} className="h-3.5 w-9" />{d.vk[k]}</button>
          ))}</div></div>
        <div><small className={clsx(labelCls(dark), 'mb-2')}>{d.extra.loadMode}</small>
          <div className="flex flex-wrap gap-2">
            {(['', 'FULL', 'PARTIAL'] as const).map((m) => <button type="button" key={m || 'any'} onClick={() => set({ mode: m })} className={pill(f.mode === m)}>{m ? d.mode[m] : d.extra.anyMode}</button>)}
            {f.type === 'TRANSPORT' && <button type="button" onClick={() => set({ gps: !f.gps })} className={pill(f.gps)}>📡 {d.extra.gpsOnly}</button>}
          </div></div>
      </div>
      <div><small className={clsx(labelCls(dark), 'mb-2')}>{d.more.requirements}</small>
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((c) => <button type="button" key={c} onClick={() => set({ opt: toggle(f.opt, c) })} className={pill(f.opt.includes(c))}>{optLabel(c, d)}</button>)}
          <button type="button" onClick={() => set({ hum: !f.hum })} className={pill(f.hum)}>❤ {d.more.humOnly}</button>
        </div></div>
      <div><small className={clsx(labelCls(dark), 'mb-2')}>{d.search.body}</small>
        <div className="flex flex-wrap gap-2">{(f.vk.length === 1 && f.vk[0] === 'WAGON' ? WAGON_BODIES : f.vk.includes('WAGON') ? ALL_BODIES : BODY_TYPES).map((b) => <button type="button" key={b} onClick={() => set({ body: toggle(f.body, b) })} className={pill(f.body.includes(b))}>{d.body[b]}</button>)}</div></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field icon={Package} label={`${d.search.weight} ${d.search.min}`} dark={dark}><input inputMode="decimal" value={f.wMin} onChange={(e) => set({ wMin: e.target.value.replace(/[^\d.]/g, '') })} className={inputCls(dark)} placeholder="0" /></Field>
        <Field icon={Package} label={`${d.search.weight} ${d.search.max}`} dark={dark}><input inputMode="decimal" value={f.wMax} onChange={(e) => set({ wMax: e.target.value.replace(/[^\d.]/g, '') })} className={inputCls(dark)} placeholder="100" /></Field>
        <Field icon={Package} label={`${d.search.volume} ${d.search.min}`} dark={dark}><input inputMode="decimal" value={f.vMin} onChange={(e) => set({ vMin: e.target.value.replace(/[^\d.]/g, '') })} className={inputCls(dark)} placeholder="0" /></Field>
      </div>
      <div><small className={clsx(labelCls(dark), 'mb-2')}>{d.search.price}</small>
        <div className="flex flex-wrap items-center gap-2">
          <input inputMode="numeric" value={f.pMin} onChange={(e) => set({ pMin: e.target.value.replace(/\D/g, '') })} placeholder={d.search.min} className={clsx(fieldCls(dark), '!min-h-11 w-28 text-sm font-semibold outline-none', dark && 'placeholder:text-white/45')} />
          <input inputMode="numeric" value={f.pMax} onChange={(e) => set({ pMax: e.target.value.replace(/\D/g, '') })} placeholder={d.search.max} className={clsx(fieldCls(dark), '!min-h-11 w-28 text-sm font-semibold outline-none', dark && 'placeholder:text-white/45')} />
          {CURRENCIES.map((c) => <button type="button" key={c} onClick={() => set({ cur: c })} className={pill(f.cur === c)}>{d.currency[c]}</button>)}
        </div></div>
      <div><small className={clsx(labelCls(dark), 'mb-2')}>{d.search.payment}</small>
        <div className="flex flex-wrap gap-2">{PAYMENTS.map((p) => <button type="button" key={p} onClick={() => set({ pay: toggle(f.pay, p) })} className={pill(f.pay.includes(p))}>{d.payment[p]}</button>)}</div></div>
    </div>
  );
}

/**
 * Qidiruv paneli. dark — bosh sahifadagi shisha ko'rinish.
 * onSearch berilmasa — /cargo yoki /transport sahifasiga o'tadi.
 */
export function SearchPanel({ initial, dark, onSearch, total }: { initial: Filters; dark?: boolean; onSearch?: (f: Filters) => void; total?: number }) {
  const { d, t, lang } = useT();
  const router = useRouter();
  const [f, setF] = useState<Filters>(initial);
  const [more, setMore] = useState(false);
  const [sheet, setSheet] = useState(false);
  const recent = useRecent();
  useEffect(() => setF(initial), [initial]);
  const set = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));

  const submit = (next = f) => {
    saveRecent(next);
    if (onSearch) onSearch(next);
    else router.push(`/${next.type === 'CARGO' ? 'cargo' : 'transport'}?${new URLSearchParams(filtersToQuery(next))}`);
  };
  const n = extraCount(f);

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); setSheet(false); submit(); }}
        className={clsx('rounded-[22px] p-2.5 sm:p-3.5', dark ? 'glass text-white' : 'border border-line bg-surf shadow-soft')}>
        <div className="mb-2.5 grid grid-cols-2 gap-1.5 rounded-xl p-1 sm:inline-flex sm:bg-transparent sm:p-0" style={dark ? {} : undefined}>
          {(['CARGO', 'TRANSPORT'] as ListingType[]).map((ty) => (
            <button type="button" key={ty} onClick={() => { const nf = { ...f, type: ty }; setF(nf); if (onSearch) submit(nf); }}
              className={clsx('flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition',
                f.type === ty ? (dark ? 'bg-white text-ink' : 'bg-ink text-white') : dark ? 'text-white/65 hover:text-white' : 'text-muted hover:text-ink')}>
              {ty === 'CARGO' ? <Package className="size-[17px]" /> : <Truck className="size-[17px]" />}
              {ty === 'CARGO' ? d.home.searchCargo : d.home.searchTransport}
            </button>
          ))}
        </div>
        <div className="grid gap-2 lg:grid-cols-[1.35fr_44px_1.35fr_1fr_auto]">
          <LocationInput label={d.search.from} placeholder={d.search.fromPh} value={f.from} onChange={(from) => set({ from })} dark={dark} />
          <button type="button" onClick={() => set({ from: f.to, to: f.from })} aria-label={d.search.swap}
            className={clsx('mx-auto -my-3 grid size-10 place-items-center rounded-full border transition-transform duration-300 hover:rotate-180 lg:my-auto lg:size-11 z-10',
              dark ? 'border-white/20 bg-white/10 text-white' : 'border-line bg-surf text-ocean shadow-soft')}>
            <ArrowLeftRight className="hidden size-4 lg:block" /><ArrowUpDown className="size-4 lg:hidden" />
          </button>
          <LocationInput label={d.search.to} placeholder={d.search.anywhere} value={f.to} onChange={(to) => set({ to })} dark={dark} />
          <Field icon={Calendar} label={d.search.date} dark={dark} className="max-sm:!hidden">
            <input type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} className={inputCls(dark)} />
          </Field>
          <div className="flex gap-2">
            <button type="button" onClick={() => (window.innerWidth < 1024 ? setSheet(true) : setMore((m) => !m))}
              className={clsx('relative grid min-h-14 w-14 shrink-0 place-items-center rounded-xl border transition', dark ? 'glass-field text-white hover:border-white/40' : 'border-line bg-surf hover:border-ocean', (more || n > 0) && 'border-aqua')}
              aria-label={d.search.filters} title={d.search.filters}>
              <SlidersHorizontal className="size-5" />
              {n > 0 && <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ocean text-[11px] font-bold text-white">{n}</span>}
            </button>
            <Button type="submit" variant="accent" size="lg" magnetic wrapClassName="flex-1" className="min-h-14 w-full lg:px-8"><SearchIcon className="size-[18px]" />{d.common.find}</Button>
          </div>
        </div>
        {more && <div className={clsx('mt-3 border-t pt-4', dark ? 'border-white/10' : 'border-line')}><ExtraFilters f={f} set={set} dark={dark} /></div>}
      </form>

      {recent.length > 0 && !onSearch && (
        <div className={clsx('mt-3.5 flex flex-wrap items-center gap-2 text-[13px]', dark ? 'text-white/65' : 'text-muted')}>
          <Clock className="size-3.5" /><span>{d.home.recent}</span>
          {recent.map((r, i) => (
            <button key={i} onClick={() => submit({ ...emptyFilters(r.type), from: r.from, to: r.to })}
              className={clsx('rounded-full border px-3 py-1.5 font-semibold transition hover:-translate-y-px', dark ? 'border-white/15 bg-white/[.08] text-white hover:bg-white/15' : 'border-line bg-surf text-ink')}>
              {r.from ? locName(r.from, lang) : '…'} → {r.to ? locName(r.to, lang) : '…'}
            </button>
          ))}
        </div>
      )}

      <Modal open={sheet} onClose={() => setSheet(false)} title={d.search.filters}>
        <div className="flex flex-col gap-4">
          <Field icon={Calendar} label={d.search.date}><input type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} className={inputCls()} /></Field>
          <ExtraFilters f={f} set={set} />
          <div className="grid grid-cols-[1fr_2fr] gap-2.5 pt-2">
            <Button type="button" variant="ghost" onClick={() => setF({ ...emptyFilters(f.type), from: f.from, to: f.to })}>{d.search.reset}</Button>
            <Button type="button" variant="accent" onClick={() => { setSheet(false); submit(); }}>{total != null ? t('search.showResults', { n: total }) : d.common.find}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
