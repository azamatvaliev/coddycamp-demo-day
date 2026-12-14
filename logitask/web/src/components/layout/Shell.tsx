'use client';
import { usePathname } from 'next/navigation';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileTabBar } from './MobileTabBar';

/** Sahifa karkasi. Kirish sahifasi va chat o'z karkasiga ega */
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const bare = path.startsWith('/auth');
  const chat = path.startsWith('/chat');
  if (bare) return <>{children}</>;
  return (
    <div className="flex min-h-dvh flex-col pb-[76px] lg:pb-0">
      <Header />
      <main className="flex-1">{children}</main>
      {!chat && <Footer />}
      <MobileTabBar />
    </div>
  );
}
