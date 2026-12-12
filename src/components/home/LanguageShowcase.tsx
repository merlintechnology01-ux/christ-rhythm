'use client';

import Link from 'next/link';

const LANGS = [
  { name: 'Tamil', native: 'தமிழ்', href: '/songs?language=Tamil', color: 'from-amber-500/20 to-orange-500/10 border-amber-400/30 hover:border-amber-400' },
  { name: 'English', native: 'English', href: '/songs?language=English', color: 'from-sky-500/20 to-blue-500/10 border-sky-400/30 hover:border-sky-400' },
  { name: 'Hindi', native: 'हिंदी', href: '/songs?language=Hindi', color: 'from-rose-500/20 to-pink-500/10 border-rose-400/30 hover:border-rose-400' },
  { name: 'Telugu', native: 'తెలుగు', href: '/songs?language=Telugu', color: 'from-emerald-500/20 to-teal-500/10 border-emerald-400/30 hover:border-emerald-400' },
  { name: 'Malayalam', native: 'മലയാളം', href: '/songs?language=Malayalam', color: 'from-violet-500/20 to-purple-500/10 border-violet-400/30 hover:border-violet-400' },
];

export default function LanguageShowcase() {
  return (
    <section className="w-full bg-[#0d1017] py-7 px-4 sm:px-6 lg:px-8 border-b border-slate-800/70">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {LANGS.map((l) => (
            <Link
              key={l.name}
              href={l.href}
              className={`rounded-2xl bg-gradient-to-br ${l.color} border px-4 py-4 text-center transition hover:-translate-y-0.5`}
            >
              <span className="block text-lg font-extrabold text-white">{l.native}</span>
              <span className="block text-xs font-semibold text-slate-300 mt-0.5">{l.name} Songs</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
