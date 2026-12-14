'use client';
import clsx from 'clsx';
import { MessageSquare, Package, Plus, Truck, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/context/LangContext';
import { useSocket } from '@/context/SocketContext';

/** Telefon uchun pastki menyu */
export function MobileTabBar() {
  const { d } = useT();
  const { user } = useAuth();
  const { unread } = useSocket();
  const path = usePathname();
  const items = [
    { href: '/cargo', label: d.nav.cargo, icon: Package },
    { href: '/transport', label: d.nav.transport, icon: Truck },
    { href: '/new', label: '', icon: Plus, fab: true },
    { href: user ? '/chat' : '/auth', label: d.nav.chat, icon: MessageSquare, badge: unread },
    { href: user ? '/profile' : '/auth', label: user ? d.nav.profile : d.nav.login, icon: User },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-line bg-surf/90 px-1 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur-xl lg:hidden">
      {items.map(({ href, label, icon: I, fab, badge }) => {
        const on = !fab && path.startsWith(href);
        return fab ? (
          <Link key="fab" href={href} className="flex justify-center" aria-label={d.nav.post}>
            <span className="-mt-7 grid size-[52px] place-items-center rounded-[17px] border-4 border-bg bg-[linear-gradient(135deg,var(--color-aqua),var(--color-ocean))] text-white shadow-[0_10px_20px_rgba(11,116,200,.35)]"><Plus className="size-6" /></span>
          </Link>
        ) : (
          <Link key={href + label} href={href} className={clsx('relative flex flex-col items-center gap-0.5 text-[10.5px] font-semibold', on ? 'text-ocean' : 'text-muted')}>
            {on && <span className="absolute -top-2 h-[3px] w-6 rounded-full bg-ocean" />}
            <I className="size-[21px]" />{label}
            {!!badge && <span className="absolute -top-1 left-1/2 ml-1.5 rounded-full bg-bad px-1.5 text-[9.5px] font-bold text-white">{badge > 9 ? '9+' : badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
