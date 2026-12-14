'use client';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import { dm, locName, priceOf } from '@/lib/format';
import type { Listing, Page } from '@/lib/types';
import type { GlobeFocus } from './Globe3D';

const STEP_MS = 6000;
type Mappable = Listing & { to: NonNullable<Listing['to']> };
const onMap = (l: Listing): l is Mappable => l.from.lat != null && l.from.lng != null && l.to?.lat != null && l.to.lng != null
  && Math.hypot(l.to.lat - l.from.lat, (l.to.lng - l.from.lng) * 0.75) > 14; // ~1500 km dan qisqa yo'l sharda nuqta bo'lib, chiziq ko'rinmaydi

/** Eng yangi haqiqiy yuklar navbat bilan: kartochkada matni, globusda yo'li */
export function useLiveCargo() {
  const { lang } = useT();
  const { ready } = useAuth();
  const [items, setItems] = useState<Mappable[]>([]);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (!ready) return;
    api<Page<Listing>>('/listings', { query: { type: 'CARGO', limit: 30 } }).then((r) => setItems(r.items.filter(onMap))).catch(() => undefined);
  }, [ready]);

  useEffect(() => {
    if (hold || items.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => setI((x) => x + 1), STEP_MS);
    return () => clearTimeout(id);
  }, [i, hold, items.length]);

  const current = items.length ? items[i % items.length] : null;
  const focus = useMemo<GlobeFocus | null>(() => current && {
    key: `${current.id}-${lang}`,
    from: { lat: current.from.lat!, lng: current.from.lng!, name: locName(current.from, lang) },
    to: { lat: current.to.lat!, lng: current.to.lng!, name: locName(current.to, lang) },
  }, [current, lang]);

  return { current, focus, setHold };
}

export function LiveCargoCard({ l, onHold, className }: { l: Mappable | null; onHold: (v: boolean) => void; className?: string }) {
  const { d, lang } = useT();
  if (!l) return null;
  return (
    <div className={className} onPointerEnter={() => onHold(true)} onPointerLeave={() => onHold(false)} onFocus={() => onHold(true)} onBlur={() => onHold(false)}>
      <AnimatePresence mode="wait">
        <motion.div key={l.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
          <Link href={`/listing/${l.id}`} className="glass block rounded-2xl !bg-[#07121f]/80 p-4 transition-colors hover:!border-gold/60">
            <b className="block font-display text-[17px] leading-snug">{locName(l.from, lang)} <span className="text-gold">→</span> {locName(l.to, lang)}</b>
            <span className="mt-1 block truncate text-[13px] text-white/70">{l.cargoName}, {l.weightT} {d.common.t}, {d.body[l.bodyType].toLowerCase()}</span>
            <span className="mt-2.5 flex items-baseline justify-between gap-3">
              <b className="tnum text-lg text-gold">{priceOf(l, d) ?? d.list.negotiable}</b>
              <span className="tnum text-xs font-semibold text-white/55">{d.search.date}: {dm(l.dateFrom)}</span>
            </span>
          </Link>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
