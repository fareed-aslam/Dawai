import type { Metadata, Viewport } from 'next';
import { Public_Sans, Noto_Nastaliq_Urdu } from 'next/font/google';
import { DawaiProvider } from '@/context/DawaiContext';
import { AppShell } from '@/components/AppShell';
import './globals.css';

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-public-sans',
  display: 'swap',
});

const notoUrdu = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-noto-urdu',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Dawai — Generic Medicine Finder | Pakistan',
  description:
    'Same molecule. A fraction of the price. Compare every interchangeable brand in Pakistan sorted by price per unit, manage a family medicine cabinet, prescriptions, antibiotic courses, drug interactions and dose reminders.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#0f9d8a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${publicSans.variable} ${notoUrdu.variable}`} suppressHydrationWarning>
      <body>
        <DawaiProvider>
          <AppShell>{children}</AppShell>
        </DawaiProvider>
      </body>
    </html>
  );
}
