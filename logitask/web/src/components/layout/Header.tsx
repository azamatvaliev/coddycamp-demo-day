'use client';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, LogOut, MessageSquare, Package, Plus, Shield, Truck, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/context/LangContext';
import { useSocket } from '@/context/SocketContext';
import { Avatar } from '../ui/bits';
import { Button } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { LangSwitch } from './LangSwitch';

export function Header() {
  const { t, d } = useT();
  const { user, logout } = useAuth();
  const { unread } = useSocket();
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setMenu(false);
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  useEffect(() => setMenu(false), [path]);

  const nav = [
    { href: '/cargo', label: t('nav.cargo'), icon: Package },
    { href: '/transport', label: t('nav.transport'), icon: Truck },
    ...(user ? [{ href: '/my', label: t('nav.my'), icon: FileText }, { href: '/chat', label: t('nav.chat'), icon: MessageSquare, badge: unread }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surf/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-4 md:h-[70px] md:px-8">
        <Logo />
        <nav className="hidden flex-1 items-center gap-1 lg:flex">
          {nav.map(({ href, label, icon: I, badge }) => (
            <Link key={href} href={href}
              className={clsx('relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                path.startsWith(href) ? 'bg-[color-mix(in_srgb,var(--color-ocean)_10%,white)] text-ocean' : 'text-muted hover:text-ink')}>
              <I className="size-4" />{label}
              {!!badge && <span className="rounded-full bg-bad px-1.5 text-[10.5px] font-bold text-white">{badge > 9 ? '9+' : badge}</span>}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2.5">
          <LangSwitch className="hidden md:flex" />
          <div className="hidden md:block"><Button variant="accent" size="sm" onClick={() => router.push('/new')}><Plus className="size-4" />{d.nav.post}</Button></div>
          {user ? (
            <div className="relative" ref={ref}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 transition hover:bg-surf2 md:pr-3" aria-label={d.nav.profile}>
                <Avatar name={user.name} src={user.avatarUrl} size={38} />
                <span className="hidden max-w-[140px] flex-col text-left leading-tight xl:flex">
                  <b className="truncate text-[13.5px]">{user.name}</b>
                  <small className="truncate text-xs text-muted">{user.company || d.roles[user.role]}</small>
                </span>
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: -6, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .18 }}
                    className="absolute right-0 top-[calc(100%+8px)] w-60 rounded-2xl border border-line bg-surf p-1.5 shadow-lift">
                    <div className="border-b border-line px-3 py-2.5"><b className="block truncate text-sm">{user.name}</b><small className="text-xs text-muted">{d.roles[user.role]}</small></div>
                    {[{ href: '/profile', label: d.nav.profile, icon: User }, { href: '/my', label: d.nav.my, icon: FileText }, { href: '/chat', label: d.nav.chat, icon: MessageSquare },
                      ...(user.role === 'ADMIN' ? [{ href: '/admin', label: d.nav.admin, icon: Shield }] : [])].map(({ href, label, icon: I }) => (
                      <Link key={href} href={href} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-surf2"><I className="size-4 text-muted" />{label}</Link>
                    ))}
                    <button onClick={async () => { await logout(); router.push('/'); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-bad hover:bg-red-50">
                      <LogOut className="size-4" />{d.nav.logout}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Button variant="ghost" size="sm" href="/auth">{d.nav.login}</Button>
          )}
        </div>
      </div>
    </header>
  );
}
