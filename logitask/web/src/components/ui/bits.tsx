'use client';
import clsx from 'clsx';
import { Star } from 'lucide-react';
import { assetUrl } from '@/lib/api';
import { initials } from '@/lib/format';

export function Avatar({ name, src, size = 36, className }: { name: string; src?: string | null; size?: number; className?: string }) {
  const url = assetUrl(src);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} loading="lazy" decoding="async" alt={name} width={size} height={size} className={clsx('shrink-0 rounded-full object-cover ring-2 ring-surf', className)} style={{ width: size, height: size }} />
  ) : (
    <span className={clsx('grid shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--color-aqua),var(--color-ocean))] font-bold text-white ring-2 ring-surf', className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials(name)}</span>
  );
}

export function Stars({ value, size = 13 }: { value: number | null; size?: number }) {
  const v = value ?? 0;
  return (
    <span className="inline-flex gap-px text-[#f5a400]" aria-label={`${v} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(v) ? 'fill-current' : 'opacity-30'} />)}
    </span>
  );
}

export function Chip({ children, tone = 'ocean', className }: { children: React.ReactNode; tone?: 'ocean' | 'muted' | 'ok' | 'warn' | 'gold' | 'bad'; className?: string }) {
  const tones = {
    ocean: 'bg-[color-mix(in_srgb,var(--color-ocean)_10%,white)] text-ocean', muted: 'bg-surf2 text-muted',
    ok: 'bg-green-50 text-ok', warn: 'bg-amber-50 text-warn', gold: 'bg-[color-mix(in_srgb,var(--color-gold)_18%,white)] text-[#9a7a35]', bad: 'bg-red-50 text-bad',
  };
  return <span className={clsx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)}>{children}</span>;
}

export const Skeleton = ({ className }: { className?: string }) => <div className={clsx('skeleton rounded-2xl border border-line', className)} />;

export function Empty({ icon, title, text, action }: { icon: React.ReactNode; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
      <span className="mb-2 grid size-16 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-ocean)_9%,white)] text-ocean">{icon}</span>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {text && <p className="max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Aylantirganda yumshoq paydo bo'lish */
/** Oddiy konteyner (avval har bo'lim pastdan chiqib kelardi — sahifa sokin bo'lishi uchun olib tashlandi) */
export function Reveal({ children, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}

/** Raqam sanab chiqadi (ko'rinishga kirganda) */
export function CountUp({ to, className }: { to: number; className?: string }) {
  return <span className={clsx('tnum', className)}>{to.toLocaleString('ru-RU').replace(/ /g, '\u00a0')}</span>;
}

/** Kartochka: kompyuterda sichqonchaga qarab yengil 3D egiladi */
/** Oddiy konteyner (egilish effekti olib tashlandi) */
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
