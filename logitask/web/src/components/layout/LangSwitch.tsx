'use client';
import clsx from 'clsx';
import { useT } from '@/context/LangContext';
import { LANGS } from '@/lib/i18n';

export function LangSwitch({ dark = false, className }: { dark?: boolean; className?: string }) {
  const { lang, setLang } = useT();
  return (
    <div className={clsx('flex overflow-hidden rounded-[10px] border text-xs font-bold', dark ? 'border-white/20' : 'border-line', className)} role="group" aria-label="Til">
      {LANGS.map((l) => (
        <button key={l.code} onClick={() => setLang(l.code)} title={l.label}
          className={clsx('px-2.5 py-1.5 transition-colors', lang === l.code ? (dark ? 'bg-white text-ink' : 'bg-ink text-white') : dark ? 'text-white/70 hover:text-white' : 'text-muted hover:text-ink')}>
          {l.short}
        </button>
      ))}
    </div>
  );
}
