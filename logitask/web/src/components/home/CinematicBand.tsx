'use client';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { useT } from '@/context/LangContext';
import { locName } from '@/lib/format';
import type { PopularRoute } from '@/lib/types';
import { Button } from '../ui/Button';
import { CinematicVideo, type Clip } from './CinematicVideo';

/**
 * Bosh sahifadagi kinematik bo'lim: haqiqiy fura videolari (tungi palitrada) + futuristik
 * matn. Pastida — bazadagi eng mashhur yo'nalish (to'qima raqamlarsiz).
 */
const CLIPS: Clip[] = [
  { src: '/media/video/bridge.mp4', poster: '/media/video/bridge.jpg' },
  { src: '/media/video/mountain.mp4', poster: '/media/video/mountain.jpg' },
  { src: '/media/video/canyon.mp4', poster: '/media/video/canyon.jpg' },
];

export function CinematicBand({ routes }: { routes: PopularRoute[] }) {
  const { d, t, lang } = useT();
  const ref = useRef<HTMLElement>(null);
  const [clip, setClip] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], [60, -60]); // parallaks
  const r = routes.length ? routes[clip % Math.min(routes.length, 3)] : null;

  return (
    <section ref={ref} className="relative mt-14 overflow-hidden bg-[#03070d] text-white">
      <CinematicVideo clips={CLIPS} onClip={setClip} className="absolute inset-0" />
      {/* Matn o'qilishi uchun gradientlar va saytning fon rangiga silliq o'tish */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(3,7,13,.88)_0%,rgba(3,7,13,.55)_38%,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#03070d] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#03070d] to-transparent" />

      <div className="relative mx-auto flex min-h-[560px] max-w-[1320px] flex-col justify-between px-4 py-10 md:min-h-[78vh] md:px-8 md:py-14">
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

        {/* Eng ko'p e'lon bo'lgan haqiqiy yo'nalish */}
        <div className="flex min-h-[92px] justify-end">
          {r && (
            <motion.div key={`${r.from.id}-${r.to.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, ease: [0.2, 0.8, 0.2, 1] }} className="w-full max-w-[360px]">
              <Link href={`/cargo?from=${r.from.id}&to=${r.to.id}`} className="block rounded-2xl border border-white/15 bg-[rgba(6,16,28,.55)] p-4 backdrop-blur-md transition hover:border-aqua/60">
                <span className="flex items-center gap-2 font-display text-lg font-bold">{locName(r.from, lang)}<ArrowRight className="size-4 shrink-0 text-aqua" />{locName(r.to, lang)}</span>
                <span className="mt-1 block text-sm text-white/65">{t('home.nListings', { n: r.count })}</span>
              </Link>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
