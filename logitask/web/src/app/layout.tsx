import type { Metadata, Viewport } from 'next';
import { Onest, Unbounded } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { LangProvider } from '@/context/LangContext';
import { SocketProvider } from '@/context/SocketContext';
import { ToastProvider } from '@/components/ui/Toast';
import { Shell } from '@/components/layout/Shell';
import './globals.css';

// Ikkala shrift ham kirill va o'zbek lotinini to'liq qo'llaydi (Sora'da kirill yo'q edi)
const onest = Onest({ subsets: ['latin', 'cyrillic'], variable: '--font-onest', display: 'swap' });
const unbounded = Unbounded({ subsets: ['latin', 'cyrillic'], variable: '--font-unbounded', display: 'swap', weight: ['500', '600', '700', '800'] });

// HTML har so'rovda yangidan beriladi (Cache-Control: no-store) — sayt yangilanganda brauzer eski nusxani ko'rsatib qolmaydi
export const dynamic = 'force-dynamic';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100';
const DESC = "Yukingizga mashina, mashinangizga yuk. O'zbekiston, MDH, Yevropa va Osiyo bo'ylab bepul yuk va transport e'lonlari.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Fast Logistika — yuk va transport birjasi', template: '%s · Fast Logistika' },
  description: DESC,
  keywords: ['yuk', 'transport', 'fura', 'yuk tashish', 'logistika', 'груз', 'грузоперевозки', 'Узбекистан', 'Fast Logistika'],
  icons: { icon: '/icon.svg' },
  openGraph: { type: 'website', siteName: 'Fast Logistika', title: 'Fast Logistika — yuk va transport birjasi', description: DESC, locale: 'uz_UZ', url: SITE },
  twitter: { card: 'summary', title: 'Fast Logistika', description: DESC },
  alternates: { canonical: SITE },
};
export const viewport: Viewport = { themeColor: '#06090f', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${onest.variable} ${unbounded.variable}`}>
      <body className="font-sans">
        <LangProvider>
          <AuthProvider>
            <SocketProvider>
              <ToastProvider>
                <Shell>{children}</Shell>
              </ToastProvider>
            </SocketProvider>
          </AuthProvider>
        </LangProvider>
      </body>
    </html>
  );
}
