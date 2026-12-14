'use client';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Radio } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useT } from '@/context/LangContext';
import { Button } from '../ui/Button';
import { CinematicVideo, type Clip } from './CinematicVideo';

/**
 * Bosh sahifadagi kinematik bo'lim: haqiqiy fura videolari (tungi palitrada) + futuristik
 * logistika paneli (HUD). Saytga kirgan odam "boshqa olamga" tushgandek his qilishi uchun.
 */
const CLIPS: Clip[] = [
  { src: '/media/video/bridge.mp4', poster: '/media/video/bridge.jpg' },
  { src: '/media/video/mountain.mp4', poster: '/media/video/mountain.jpg' },
  { src: '/media/video/canyon.mp4', poster: '/media/video/canyon.jpg' },
];

// Har bir klipga bitta namunaviy marshrut (HUD kartasi)
const ROUTES = [
  { from: { uz: 'Toshkent', ru: 'Ташкент' }, to: { uz: 'Moskva', ru: 'Москва' }, km: 3412, days: 5, lat: 41.2995, lng: 69.2401 },
  { from: { uz: 'Samarqand', ru: 'Самарканд' }, to: { uz: 'Istanbul', ru: 'Стамбул' }, km: 4127, days: 6, lat: 39.6542, lng: 66.9597 },
  { from: { uz: 'Olmaota', ru: 'Алматы' }, to: { uz: 'Berlin', ru: 'Берлин' }, km: 5846, days: 8, lat: 43.2389, lng: 76.8897 },
];

function Corners() {
  const c = 'absolute size-7 border-aqua/70';
  return (
    <div className="pointer-events-none absolute inset-4 md:inset-7" aria-hidden>
      <span className={`${c} left-0 top-0 border-l-2 border-t-2`} /><span className={`${c} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${c} bottom-0 left-0 border-b-2 border-l-2`} /><span className={`${c} bottom-0 right-0 border-b-2 border-r-2`} />
    </div>
  );
}

/** Jonli soat va koordinatalar — faqat brauzerda (server bilan nomuvofiqlik bo'lmasligi uchun) */
function Telemetry({ lat, lng }: { lat: number; lng: number }) {
  const [now, setNow] = useState<Date | null>(null);
  const [jit, setJit] = useState(0);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => { setNow(new Date()); setJit((x) => x + 1); }, 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  const d = (n: number) => (n + Math.sin(jit * 0.7) * 0.0004).toFixed(4);
  return (
    <span className="font-mono text-[11px] tracking-wider text-white/70">
      {d(lat)}°N · {d(lng)}°E · {now.toISOString().slice(11, 19)} UTC
    </span>
  );
}

export function CinematicBand() {
  const { d, t, lang } = useT();
  const ref = useRef<HTMLElement>(null);
  const [clip, setClip] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], [60, -60]); // parallaks
  const r = ROUTES[clip % ROUTES.length];
  const name = (x: { uz: string; ru: string }) => (lang === 'RU' ? x.ru : x.uz);

  return (
    <section ref={ref} className="relative mt-14 overflow-hidden bg-[#03070d] text-white">
      <CinematicVideo clips={CLIPS} onClip={setClip} className="absolute inset-0" />
      {/* Matn o'qilishi uchun gradientlar va saytning fon rangiga silliq o'tish */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(3,7,13,.88)_0%,rgba(3,7,13,.55)_38%,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#03070d] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#03070d] to-transparent" />
      <div className="hud-scan pointer-events-none absolute inset-x-0 h-24" aria-hidden />
      <Corners />

      <div className="relative mx-auto flex min-h-[620px] max-w-[1320px] flex-col justify-between px-4 py-10 md:min-h-[86vh] md:px-8 md:py-14">
        {/* Yuqori panel */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[2px] backdrop-blur">
            <i className="size-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]" />{d.cine.live}
          </span>
          <Telemetry lat={r.lat} lng={r.lng} />
        </div>

        {/* Sarlavha */}
        <motion.div style={{ y: textY }} className="max-w-[640px] py-10">
          <h2 className="mt-3 font-display text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl md:text-[64px]">
            {[d.cine.title1, d.cine.title2, d.cine.title3].map((line, i) => (
              <motion.span key={line} initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-60px' }} transition={{ delay: 0.15 + i * 0.18, duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
                className={`block  ${i === 2 ? 'mt-2 text-[22px] font-bold tracking-tight text-white/80 sm:text-3xl md:text-[34px]' : ''}`}>{line}</motion.span>
            ))}
          </h2>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: .7, duration: 1 }}
            className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-white/75 md:text-[17px]">{d.cine.sub}</motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: .9, duration: .8 }}
            className="mt-7 flex flex-wrap gap-3">
            <Button variant="accent" size="lg" magnetic href="/cargo">{d.cine.ctaCargo}<ArrowRight className="size-5" /></Button>
            <Link href="/transport" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 font-bold text-white backdrop-blur-md transition hover:border-aqua/60 hover:bg-white/15">{d.cine.ctaTruck}</Link>
          </motion.div>
        </motion.div>

        {/* Pastki panel: marshrut telemetriyasi */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[2px] text-white/55 sm:flex">
            <Radio className="size-4 text-aqua" />{d.cine.signal}
            <span className="flex items-end gap-0.5">{[6, 9, 12, 15].map((h, i) => <i key={h} className="w-1 rounded-sm bg-aqua" style={{ height: h, opacity: 0.35 + i * 0.2 }} />)}</span>
          </div>
          <motion.div key={clip} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, ease: [0.2, 0.8, 0.2, 1] }}
            className="ml-auto w-full max-w-[360px] rounded-2xl border border-white/15 bg-[rgba(6,16,28,.55)] p-4 shadow-[0_20px_60px_-20px_rgba(45,212,191,.35)] backdrop-blur-md">
            <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-[2px] text-white/50">
              <span>{d.cine.route}</span><span className="text-aqua">#{(4200 + clip * 137).toString(16).toUpperCase()}</span>
            </div>
            <div className="mt-2 flex items-center gap-2 font-display text-lg font-bold">
              {name(r.from)}<ArrowRight className="size-4 text-aqua" />{name(r.to)}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div key={clip} className="hud-progress h-full rounded-full bg-[linear-gradient(90deg,var(--color-aqua),var(--color-ocean))]" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <span><small className="block text-[10.5px] uppercase tracking-wider text-white/45">{d.cine.distance}</small><b className="font-mono">{r.km.toLocaleString('ru-RU')} {d.cine.km}</b></span>
              <span><small className="block text-[10.5px] uppercase tracking-wider text-white/45">{d.cine.eta}</small><b className="font-mono">{t('cine.days', { n: r.days })}</b></span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
