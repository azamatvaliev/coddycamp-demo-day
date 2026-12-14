'use client';
import Link from 'next/link';
import { useT } from '@/context/LangContext';
import { SUPPORT } from '@/lib/legal';
import { Logo } from '../ui/Logo';

export function Footer() {
  const { d } = useT();
  return (
    <footer className="relative mt-16 bg-[linear-gradient(180deg,#06090f,#03060a)] text-[#a3acb6]">
      <div className="absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-aqua),var(--color-gold),transparent)] opacity-60" />
      <div className="mx-auto grid max-w-[1320px] gap-8 px-4 pb-6 pt-10 md:grid-cols-[2fr_1fr_1fr] md:px-8">
        <div><Logo light /><p className="mt-3 max-w-sm text-sm leading-relaxed">{d.footer.about}</p></div>
        <div className="flex flex-col gap-2 text-sm">
          <h5 className="mb-1 text-sm font-semibold text-white">{d.footer.platform}</h5>
          <Link href="/cargo" className="hover:text-white">{d.nav.cargo}</Link><Link href="/transport" className="hover:text-white">{d.nav.transport}</Link><Link href="/new" className="hover:text-white">{d.nav.post}</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <h5 className="mb-1 text-sm font-semibold text-white">{d.footer.help}</h5>
          <Link href="/faq" className="hover:text-white">{d.legal.faq}</Link>
          {SUPPORT.email && <a href={`mailto:${SUPPORT.email}`} className="hover:text-white">{SUPPORT.email}</a>}
          {SUPPORT.telegram && <a href={`https://t.me/${SUPPORT.telegram}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">Telegram: @{SUPPORT.telegram}</a>}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-2 border-t border-white/10 px-4 py-4 text-xs md:px-8">
        <span>© {new Date().getFullYear()} Fast Logistika. {d.footer.rights}</span>
        <span className="flex gap-3"><Link href="/terms" className="hover:text-white">{d.legal.terms}</Link><Link href="/privacy" className="hover:text-white">{d.legal.privacy}</Link></span>
      </div>
    </footer>
  );
}
