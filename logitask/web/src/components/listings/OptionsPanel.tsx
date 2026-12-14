'use client';
import clsx from 'clsx';
import { Check, ClipboardList, FileText, Settings2, Sparkles, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useT } from '@/context/LangContext';
import type { Dict } from '@/lib/i18n';
import { dm } from '@/lib/format';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { OPTION_GROUPS, OPTION_MAP, PALLET_TYPES, type OptGroup } from './options';

export type OptState = { options: string[]; values: Record<string, string> };

const GROUP_ICON: Record<OptGroup, LucideIcon> = { docs: FileText, loading: ClipboardList, cond: Settings2, extra: Sparkles };

export const optLabel = (code: string, d: Dict) => OPTION_MAP[code]?.fixed ?? (d.opt as Record<string, string>)[code] ?? code;

/** "ADR 3", "Palletlar soni: 33", "Yuklash vaqti 09:30" */
export function optText(code: string, values: Record<string, string>, d: Dict) {
  const o = OPTION_MAP[code];
  const v = values[code];
  const label = optLabel(code, d);
  if (!o || !v) return label;
  if (o.kind === 'pallet') return `${label}: ${(d.pallet as Record<string, string>)[v] ?? v}`;
  if (o.kind === 'date') return `${label}: ${dm(v)}`;
  if (code === 'ADR') return `ADR ${v}`;
  return `${label}: ${v}`;
}

/** Della'dagi "Дополнительная информация" oynasi: 4 guruh, belgilar va qiymatlar */
export function OptionsModal({ open, onClose, value, onSave }: { open: boolean; onClose: () => void; value: OptState; onSave: (v: OptState) => void }) {
  const { d } = useT();
  const [draft, setDraft] = useState<OptState>(value);
  useEffect(() => { if (open) setDraft(value); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (code: string) => setDraft((x) => (x.options.includes(code)
    ? { options: x.options.filter((c) => c !== code), values: Object.fromEntries(Object.entries(x.values).filter(([k]) => k !== code)) }
    : { ...x, options: [...x.options, code] }));
  const setVal = (code: string, v: string) => setDraft((x) => ({ options: x.options.includes(code) ? x.options : [...x.options, code], values: { ...x.values, [code]: v } }));
  const field = 'h-8 rounded-lg border border-line bg-surf px-2 text-[13px] font-semibold outline-none focus:border-ocean';

  return (
    <Modal open={open} onClose={onClose} title={d.more.title} xl>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {OPTION_GROUPS.map((g) => {
          const I = GROUP_ICON[g.id];
          return (
            <div key={g.id}>
              <b className="mb-2 flex items-center gap-2 font-display text-[15px]"><span className="grid size-7 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--color-ocean)_10%,white)] text-ocean"><I className="size-4" /></span>{(d.optGroup as Record<string, string>)[g.id]}</b>
              <div className="flex flex-col">
                {g.items.map((o) => {
                  const on = draft.options.includes(o.code);
                  return (
                    <div key={o.code} className={clsx('flex min-h-10 items-center gap-2.5 rounded-xl px-2 transition', on ? 'bg-[color-mix(in_srgb,var(--color-ocean)_6%,white)]' : 'hover:bg-surf2')}>
                      <button type="button" onClick={() => toggle(o.code)} className="flex min-w-0 flex-1 items-center gap-2.5 py-2 text-left text-[13.5px]">
                        <span className={clsx('grid size-[18px] shrink-0 place-items-center rounded-md border-2 transition', on ? 'border-ocean bg-ocean text-white' : 'border-line')}>{on && <Check className="size-3" strokeWidth={3} />}</span>
                        <span className={clsx('leading-tight', on && 'font-semibold text-ink')}>{optLabel(o.code, d)}</span>
                      </button>
                      {o.kind === 'int' && <input inputMode="numeric" value={draft.values[o.code] ?? ''} onChange={(e) => setVal(o.code, e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder={o.ph} className={clsx(field, 'w-14 text-center')} />}
                      {o.kind === 'text' && <input value={draft.values[o.code] ?? ''} onChange={(e) => setVal(o.code, e.target.value.slice(0, 20))} placeholder={o.ph} className={clsx(field, 'w-24')} />}
                      {o.kind === 'time' && <input type="time" value={draft.values[o.code] ?? ''} onChange={(e) => setVal(o.code, e.target.value)} className={clsx(field, 'w-[88px]')} />}
                      {o.kind === 'date' && <input type="date" value={draft.values[o.code] ?? ''} onChange={(e) => setVal(o.code, e.target.value)} className={clsx(field, 'w-[124px]')} />}
                      {o.kind === 'pallet' && (
                        <select value={draft.values[o.code] ?? ''} onChange={(e) => setVal(o.code, e.target.value)} className={clsx(field, 'w-24')}>
                          <option value="">—</option>{PALLET_TYPES.map((p) => <option key={p} value={p}>{d.pallet[p]}</option>)}
                        </select>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="sticky -bottom-8 -mx-5 mt-5 flex items-center justify-between gap-3 border-t border-line bg-surf px-5 pb-1 pt-4 sm:-mx-7 sm:px-7">
        <span className="text-sm text-muted">{d.more.selected.replace('{n}', String(draft.options.length))}</span>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setDraft({ options: [], values: {} })}>{d.more.clear}</Button>
          <Button variant="accent" onClick={() => {
            // qiymatsiz (bo'sh) maydonlarni tozalab saqlash
            const values = Object.fromEntries(Object.entries(draft.values).filter(([k, v]) => v && draft.options.includes(k)));
            onSave({ options: draft.options, values }); onClose();
          }}><Check className="size-4" />{d.more.done}</Button>
        </div>
      </div>
    </Modal>
  );
}

/** Tanlangan belgilar — guruhlab ko'rsatish (e'lon sahifasi, forma) */
export function OptionChips({ options, values, grouped }: { options: string[]; values: Record<string, string>; grouped?: boolean }) {
  const { d } = useT();
  if (!options.length) return null;
  const chip = (code: string) => (
    <span key={code} className={clsx('inline-flex items-center rounded-lg px-2.5 py-1 text-[12.5px] font-semibold',
      code === 'ADR' ? 'bg-[#fff1e6] text-[#c2410c]' : code === 'URGENT' || code === 'PERISHABLE' ? 'bg-[#fdecec] text-bad' : 'bg-surf2 text-ink')}>{optText(code, values, d)}</span>
  );
  if (!grouped) return <div className="flex flex-wrap gap-1.5">{options.map(chip)}</div>;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {OPTION_GROUPS.map((g) => {
        const items = g.items.filter((o) => options.includes(o.code));
        if (!items.length) return null;
        const I = GROUP_ICON[g.id];
        return (
          <div key={g.id} className="rounded-2xl border border-line p-3.5">
            <b className="mb-2 flex items-center gap-1.5 text-[13px] text-muted"><I className="size-4 text-ocean" />{(d.optGroup as Record<string, string>)[g.id]}</b>
            <div className="flex flex-wrap gap-1.5">{items.map((o) => chip(o.code))}</div>
          </div>
        );
      })}
    </div>
  );
}
