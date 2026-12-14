'use client';
import { motion } from 'framer-motion';
import { ShieldCheck, Zap } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useT } from '@/context/LangContext';
import type { Stats } from '@/lib/types';
import { emptyFilters, SearchPanel } from '../listings/Search';
import { LiveCargoCard, useLiveCargo } from './LiveCargo';
import { RouteMap } from './RouteMap';

// 3D shar alohida bo'lak bo'lib, sahifa ochilgandan keyin yuklanadi
const Globe3D = dynamic(() => import('./Globe3D'), { ssr: false });

/** Brauzer WebGL ni qo'llaydimi (eski qurilmalarda — oddiy SVG xarita) */
function useWebGL() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    try { const c = document.createElement('canvas'); setOk(!!(c.getContext('webgl2') || c.getContext('webgl'))); } catch { setOk(false); }
  }, []);
  return ok;
}

/** Hero osmonidagi yulduzlar (o'zgarmas joylashuv — server va brauzerda bir xil) */
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 97.13) % 100, y: (i * 53.71) % 100, s: 1 + ((i * 7) % 3) * 0.6, d: 2.5 + ((i * 13) % 40) / 10, delay: ((i * 29) % 50) / 10,
}));

const word = { hidden: { opacity: 0, y: 22, filter: 'blur(8px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)' } };

export function Hero({ stats }: { stats: Stats | null }) {
  const { d, t } = useT();
  const ref = useRef<HTMLElement>(null);
  const webgl = useWebGL();
  const live = useLiveCargo();
  const move = (e: React.PointerEvent) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const words = [...d.home.title1.split(' ').map((w) => ({ w, g: false })), { w: d.home.title2, g: true }, ...d.home.title3.split(' ').map((w) => ({ w, g: false }))];

  return (
    <section ref={ref} onPointerMove={move} className="relative overflow-hidden bg-[#050b14] text-white">
      <div className="aurora" /><div className="hero-grid" /><div className="spotlight" />
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {STARS.map((t, i) => <i key={i} className="star" style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.s, height: t.s, animationDuration: `${t.d}s`, animationDelay: `${t.delay}s` }} />)}
      </div>
      {webgl === false && <RouteMap className="pointer-events-none absolute right-6 top-6 hidden w-[560px] opacity-70 xl:block" />}
      {webgl && (
        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="pointer-events-none absolute -right-28 -top-24 size-[420px] opacity-40 sm:opacity-55 sm:-right-20 sm:size-[520px] lg:pointer-events-auto lg:-top-14 lg:right-[-60px] lg:size-[660px] lg:opacity-100 xl:right-[max(-40px,calc((100vw-1320px)/2-40px))]">
          <Globe3D className="size-full" focus={live.focus} />
        </motion.div>
      )}
      <div className="pointer-events-none relative mx-auto max-w-[1320px] px-4 pb-20 pt-9 md:px-8 md:pb-28 md:pt-14 [&>*]:pointer-events-auto">
        <div className="relative">
        <motion.h1 initial="hidden" animate="show" transition={{ staggerChildren: .07, delayChildren: .15 }}
          className="max-w-[860px] font-display lg:max-w-[600px] xl:max-w-[640px] text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-4xl md:text-[46px]">
          {words.map(({ w }, i) => (
            <motion.span key={i} variants={word} transition={{ duration: .9, ease: [0.2, 0.8, 0.2, 1] }} className={`mr-[.24em] inline-block `}>{w}</motion.span>
          ))}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: .85, y: 0 }} transition={{ delay: .6, duration: .8 }} className="mt-3 hidden max-w-[560px] text-[17px] leading-relaxed sm:block">{d.home.lead}</motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .8 }} className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-semibold sm:text-sm">
          {(stats?.online ?? 0) > 1 && <span className="flex items-center gap-2"><i className="live-dot" />{t('home.online', { n: stats!.online })}</span>}
          {(stats?.todayNew ?? 0) > 0 && <span className="flex items-center gap-2"><Zap className="size-4" />{t('home.todayNew', { n: stats!.todayNew })}</span>}
          <span className="flex items-center gap-2"><ShieldCheck className="size-4" />{d.home.verified}</span>
        </motion.div>
        <LiveCargoCard l={live.current} onHold={live.setHold} className="mt-5 hidden w-[380px] lg:block" />
        </div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .45, duration: .9, ease: [0.2, 0.8, 0.2, 1] }} className="relative z-10 mt-6 md:mt-8">
          <SearchPanel initial={emptyFilters('CARGO')} dark />
        </motion.div>
        <LiveCargoCard l={live.current} onHold={live.setHold} className="mt-4 lg:hidden" />
      </div>
    </section>
  );
}
