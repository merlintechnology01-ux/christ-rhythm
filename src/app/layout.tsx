import './globals.css';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AuthProvider from '@/components/layout/AuthProvider';

export const metadata: Metadata = {
  metadataBase: new URL('https://christrythm.com'),
  title: {
    default: 'Christ Rhythm | Worship • Praise • Be Blessed',
    template: '%s | Christ Rhythm',
  },
  description: 'Explore Christian worship song lyrics, 1000 praises, and daily manna Bible verses.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 font-sans antialiased min-h-screen flex flex-col">
        <AuthProvider>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
