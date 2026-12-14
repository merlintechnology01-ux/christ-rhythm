'use client';

import Link from 'next/link';
import QuoteMarquee from '@/components/home/QuoteMarquee';

const LANGS = [
  {
    name: 'Tamil',
    native: 'தமிழ்',
    href: '/songs?language=Tamil',
    bg: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
  },
  {
    name: 'English',
    native: 'English',
    href: '/songs?language=English',
    bg: 'linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%)',
  },
  {
    name: 'Hindi',
    native: 'हिंदी',
    href: '/songs?language=Hindi',
    bg: 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)',
  },
  {
    name: 'Telugu',
    native: 'తెలుగు',
    href: '/songs?language=Telugu',
    bg: 'linear-gradient(135deg, #059669 0%, #0f766e 100%)',
  },
  {
    name: 'Malayalam',
    native: 'മലയാളം',
    href: '/songs?language=Malayalam',
    bg: 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)',
  },
  {
    name: 'Kannada',
    native: 'ಕನ್ನಡ',
    href: '/songs?language=Kannada',
    bg: 'linear-gradient(135deg, #0891b2 0%, #0369a1 100%)',
  },
];

export default function LanguageShowcase() {
  return (
    <section className="w-full bg-[#0d1017] py-7 px-4 sm:px-6 lg:px-8 border-b border-slate-800/70">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {LANGS.map((l) => (
            <Link
              key={l.name}
              href={l.href}
              data-keep-dark="true"
              style={{ background: l.bg, color: '#ffffff' }}
              className="rounded-2xl px-4 py-4 text-center shadow-md ring-1 ring-white/15 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span
                className="block text-lg font-extrabold tracking-tight"
                style={{ color: '#ffffff' }}
              >
                {l.native}
              </span>
              <span
                className="block text-xs font-semibold mt-0.5"
                style={{ color: 'rgba(255,255,255,0.92)' }}
              >
                {l.name} Songs
              </span>
            </Link>
          ))}
        </div>

        {/* Auto-scrolling Worship Quotes Ticker directly below the 5 languages */}
        <QuoteMarquee />
      </div>
    </section>
  );
}
