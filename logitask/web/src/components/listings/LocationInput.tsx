'use client';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe2, MapPin, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { locName } from '@/lib/format';
import type { Loc } from '@/lib/types';

type Props = {
  label: string; value: Loc | null; onChange: (l: Loc | null) => void; placeholder?: string;
  dark?: boolean; error?: string; className?: string; compact?: boolean;
};

/** Shahar/viloyat tanlash: yozganda takliflar (kirill/lotin farqi yo'q), klaviatura bilan boshqarish */
export function LocationInput({ label, value, onChange, placeholder, dark, error, className, compact }: Props) {
  const { lang, d } = useT();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Loc[]>([]);
  const [hi, setHi] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => { setQ(value ? locName(value, lang) : ''); }, [value, lang]);

  useEffect(() => {
    if (!open) return;
    const ctrl = setTimeout(() => {
      api<Loc[]>('/locations', { query: { q: value && q === locName(value, lang) ? '' : q, limit: 8 } }).then((r) => { setItems(r); setHi(0); }).catch(() => setItems([]));
    }, 150);
    return () => clearTimeout(ctrl);
  }, [q, open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) { setOpen(false); setQ(value ? locName(value, lang) : ''); } };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [value, lang]);

  const pick = (l: Loc) => { onChange(l); setOpen(false); };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter' && open && items[hi]) { e.preventDefault(); pick(items[hi]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div ref={box} className={clsx('relative', className)}>
      <label className={clsx('flex items-center gap-2.5 rounded-xl border px-3.5 transition-colors', compact ? 'min-h-12 py-1.5' : 'min-h-14 py-2',
        dark ? 'glass-field text-white focus-within:border-aqua/60' : 'border-line bg-surf focus-within:border-ocean focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-ocean)_14%,transparent)]',
        error && 'border-bad')}>
        <MapPin className={clsx('size-[18px] shrink-0', dark ? 'text-aqua' : 'text-ocean')} />
        <span className="min-w-0 flex-1">
          <small className={clsx('block text-[10.5px] font-bold font-semibold', dark ? 'text-white/55' : 'text-muted')}>{label}</small>
          <input value={q} placeholder={placeholder} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); if (!e.target.value) onChange(null); }} onKeyDown={key}
            role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" autoComplete="off" spellCheck={false}
            className={clsx('w-full bg-transparent text-[15px] font-semibold outline-none', dark ? 'placeholder:text-white/45' : 'placeholder:text-muted/70')} />
        </span>
        {value && (
          <button type="button" onClick={() => { onChange(null); setQ(''); }} className={clsx('grid size-7 place-items-center rounded-lg', dark ? 'text-white/60 hover:bg-white/10' : 'text-muted hover:bg-surf2')} aria-label="clear">
            <X className="size-4" />
          </button>
        )}
      </label>
      {error && <p className="mt-1 text-xs font-medium text-bad">{error}</p>}
      <AnimatePresence>
        {open && (
          <motion.ul id={listId} role="listbox" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: .16 }}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-40 max-h-80 overflow-auto rounded-2xl border border-line bg-surf p-1.5 text-ink shadow-lift">
            {items.length === 0 && <li className="px-3 py-3 text-sm text-muted">{d.search.notFound}</li>}
            {items.map((l, i) => (
              <li key={l.id} role="option" aria-selected={i === hi}>
                <button type="button" onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); pick(l); }}
                  className={clsx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left', i === hi && 'bg-surf2')}>
                  {l.kind === 'COUNTRY' ? <Globe2 className="size-4 shrink-0 text-aqua" /> : <MapPin className="size-4 shrink-0 text-ocean" />}
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm">{locName(l, lang)}</b>
                    {(l.parent || l.kind !== 'DISTRICT') && <small className="text-xs text-muted">{l.parent ? locName(l.parent, lang) : l.kind === 'COUNTRY' ? d.extra.country : l.kind === 'REGION' ? 'UZ' : l.country}</small>}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
