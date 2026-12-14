'use client';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { forwardRef, useRef } from 'react';

type Variant = 'accent' | 'primary' | 'ghost' | 'dark' | 'danger' | 'soft';
type Size = 'sm' | 'md' | 'lg';
const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition-[transform,box-shadow,background-color,color,border-color] duration-300 ease-[var(--ease-premium)] disabled:cursor-not-allowed disabled:opacity-55 active:scale-[.98]';
const variants: Record<Variant, string> = {
  accent: 'btn-shine text-white bg-[linear-gradient(135deg,var(--color-aqua),var(--color-ocean))] shadow-[0_10px_30px_color-mix(in_srgb,var(--color-aqua)_35%,transparent)] hover:shadow-[0_14px_40px_color-mix(in_srgb,var(--color-aqua)_55%,transparent)]',
  primary: 'btn-shine text-white bg-ocean hover:bg-[#0a66b0] shadow-[0_6px_16px_rgba(11,116,200,.28)]',
  ghost: 'border border-line bg-surf text-ink hover:border-ocean hover:text-ocean',
  dark: 'bg-ink text-white hover:bg-black',
  danger: 'border border-line bg-surf text-bad hover:border-bad hover:bg-red-50',
  soft: 'bg-surf2 text-ink hover:bg-line/70',
};
const sizes: Record<Size, string> = { sm: 'h-9 px-3.5 text-[13px]', md: 'h-11 px-5 text-sm', lg: 'h-13 px-7 text-[15px]' };

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean; magnetic?: boolean; href?: string; wrapClassName?: string };

/** Tugma. magnetic — kompyuterda sichqonchaga yengil tortiladi */
export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', loading, magnetic, href, className, wrapClassName, children, disabled, ...rest }, ref,
) {
  const wrap = useRef<HTMLSpanElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (!magnetic || e.pointerType !== 'mouse' || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    wrap.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.22}px)`;
  };
  const onLeave = () => { if (wrap.current) wrap.current.style.transform = ''; };
  const cls = clsx(base, variants[variant], sizes[size], className);
  const inner = <>{loading && <Loader2 className="size-4 animate-spin" />}{children}</>;
  const el = href
    ? <Link href={href} className={cls}>{inner}</Link>
    : <button ref={ref} className={cls} disabled={disabled || loading} {...rest}>{inner}</button>;
  if (!magnetic) return el;
  return (
    <span ref={wrap} onPointerMove={onMove} onPointerLeave={onLeave} className={clsx('inline-flex transition-transform duration-300 ease-[var(--ease-premium)]', wrapClassName)}>{el}</span>
  );
});
