'use client';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, MessageSquare, Package, Search, ShieldCheck, Star, Truck, Users } from 'lucide-react';
import Link from 'next/link';
import { useT } from '@/context/LangContext';
import { locName } from '@/lib/format';
import type { PopularRoute, Stats } from '@/lib/types';
import { CountUp, Reveal, Tilt } from '../ui/bits';
import { Button } from '../ui/Button';
import { CinematicVideo } from './CinematicVideo';

const HOW_CLIPS = [{ src: '/media/video/mountain.mp4', poster: '/media/video/mountain.jpg' }, { src: '/media/video/canyon.mp4', poster: '/media/video/canyon.jpg' }];

export function StatsBand({ stats }: { stats: Stats | null }) {
  const { d } = useT();
  const items = [
    { icon: Package, n: stats?.cargo, label: d.home.bandCargo },
    { icon: Truck, n: stats?.transport, label: d.home.bandTransport },
    { icon: Users, n: stats?.users, label: d.home.bandUsers },
    { icon: Clock, n: stats?.todayNew, label: d.home.bandToday },
  ].filter((x) => x.n !== 0); // "0 ta yangi e'lon" ko'rsatilmaydi
  return (
    <Reveal className="relative z-10 mx-4 -mt-10 md:mx-8 md:-mt-14">
      <div className={`mx-auto grid max-w-[1264px] overflow-hidden rounded-[22px] border border-line bg-surf shadow-[0_24px_60px_rgba(6,9,15,.10)] ${items.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'}`}>
        {items.map(({ icon: I, n, label }, i) => (
          <Tilt key={label} className={`flex items-center gap-3 border-line p-4 md:gap-4 md:p-6 ${items.length === 4 ? `${i % 2 ? 'border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}` : i ? 'border-t sm:border-l sm:border-t-0' : ''}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-[linear-gradient(135deg,color-mix(in_srgb,var(--color-aqua)_18%,white),color-mix(in_srgb,var(--color-ocean)_14%,white))] text-ocean md:size-12"><I className="size-5 md:size-[22px]" /></span>
            <span><b className="block font-display text-xl tracking-tight md:text-[28px]">{n == null ? '—' : <CountUp to={n} />}</b><span className="text-[11.5px] text-muted md:text-[13px]">{label}</span></span>
          </Tilt>
        ))}
      </div>
    </Reveal>
  );
}

export function PopularRoutes({ routes }: { routes: PopularRoute[] }) {
  const { d, t, lang } = useT();
  if (!routes.length) return null;
  return (
    <Reveal className="mx-auto max-w-[1320px] px-4 pt-12 md:px-8">
      <h2 className="mb-4 font-display text-xl font-bold tracking-tight md:text-2xl">{d.home.popular}</h2>
      <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {routes.map((r) => (
          <Link key={`${r.from.id}-${r.to.id}`} href={`/cargo?from=${r.from.id}&to=${r.to.id}`}
            className="flex shrink-0 items-center gap-2 rounded-2xl border border-line bg-surf px-4 py-2.5 text-sm font-bold shadow-soft transition hover:-translate-y-0.5 hover:border-aqua">
            {locName(r.from, lang)}<ArrowRight className="size-3.5 text-aqua" />{locName(r.to, lang)}
            <span className="text-xs font-semibold text-muted">{t('home.nListings', { n: r.count })}</span>
          </Link>
        ))}
      </div>
    </Reveal>
  );
}

export function HowItWorks() {
  const { d } = useT();
  const steps = [
    { icon: Search, t: d.home.how1, s: d.home.how1d }, { icon: MessageSquare, t: d.home.how2, s: d.home.how2d }, { icon: Star, t: d.home.how3, s: d.home.how3d },
  ];
  return (
    <Reveal className="mx-auto max-w-[1320px] px-4 pt-14 md:px-8">
      <div className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(120%_120%_at_0%_0%,#0d2a45_0%,#050b14_55%)] text-white shadow-[0_40px_80px_-30px_rgba(6,42,77,.55)]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(45,212,191,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(45,212,191,.06)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_75%)]" />
        <div className="relative grid items-center lg:grid-cols-[1.15fr_1fr]">
          <div className="relative h-[260px] sm:h-[340px] lg:h-[440px]">
            <CinematicVideo clips={HOW_CLIPS} className="absolute inset-0 lg:[mask-image:linear-gradient(90deg,black_70%,transparent)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050b14] to-transparent lg:hidden" />
          </div>
          <div className="relative px-5 pb-7 pt-2 sm:px-8 lg:py-10 lg:pl-2 lg:pr-10">
            <h2 className="mb-5 mt-1 font-display text-2xl font-extrabold tracking-tight md:text-[30px]">{d.home.howTitle}</h2>
            <ol className="relative flex flex-col gap-3">
              <span className="absolute bottom-6 left-[21px] top-6 w-px bg-gradient-to-b from-aqua via-ocean to-transparent" aria-hidden />
              {steps.map(({ icon: I, t: title, s }, i) => (
                <motion.li key={title} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-40px' }}
                  transition={{ delay: 0.15 + i * 0.14, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                  className="group relative flex gap-4 rounded-2xl p-2 transition hover:bg-white/[.04]">
                  <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-[13px] border border-aqua/30 bg-[#06131f] text-aqua shadow-[0_0_24px_-4px_rgba(45,212,191,.55)] transition group-hover:scale-110"><I className="size-5" /></span>
                  <span className="pt-0.5"><b className="flex items-center gap-2 font-display text-[16px]"><span className="text-xs text-aqua/80">0{i + 1}</span>{title}</b><span className="mt-0.5 block text-sm text-white/65">{s}</span></span>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function ReferralBanner() {
  const { d } = useT();
  return (
    <Reveal className="mx-auto max-w-[1320px] px-4 pt-14 md:px-8">
      <div className="relative overflow-hidden rounded-[26px] bg-[radial-gradient(120%_140%_at_100%_0%,#0f2a47_0%,#06090f_60%)] p-6 text-white md:p-9">
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[radial-gradient(var(--color-gold),transparent_70%)] opacity-25" />
        <div className="relative grid items-center gap-5 md:grid-cols-[1fr_auto]">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight md:text-[26px]">{d.home.refTitle}</h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">{d.home.refText}</p>
          </div>
          <Button variant="accent" size="lg" magnetic href="/profile"><ShieldCheck className="size-5" />{d.home.refBtn}</Button>
        </div>
      </div>
    </Reveal>
  );
}
