import './globals.css';
import './theme-mode.css';
import type { Metadata, Viewport } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AuthProvider from '@/components/layout/AuthProvider';
import PwaRegister from '@/components/layout/PwaRegister';

export const metadata: Metadata = {
  metadataBase: new URL('https://christ-rhythm-411z.vercel.app'),
  title: {
    default: 'Christ Rhythm | Worship • Praise • Be Blessed',
    template: '%s | Christ Rhythm',
  },
  description: 'Explore Christian worship song lyrics, 1000 praises, and daily manna Bible verses.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: '#06295c',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 font-sans antialiased min-h-screen flex flex-col">
        <AuthProvider>
          <PwaRegister />
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
