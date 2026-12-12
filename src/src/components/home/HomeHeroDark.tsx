'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const QUICK_CHIPS = [
  { label: 'Worship', sub: 'ஆராதனை', href: '/songs?q=worship' },
  { label: 'New Songs', sub: 'புதிய பாடல்கள்', href: '/songs' },
  { label: 'Tamil Bible', sub: 'வேதாகமம்', href: '/bible' },
  { label: '1000 Praises', sub: 'ஸ்தோத்திரம்', href: '/praises' },
  { label: 'Daily Devotion', sub: 'தியானம்', href: '/devotion' },
  { label: 'Bible Quiz', sub: 'வினா', href: '/quiz' },
  { label: 'Verse Images', sub: 'வசன படம்', href: '/verse-image' },
];

export default function HomeHeroDark({ verse, reference }: { verse?: string; reference?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/songs?q=${encodeURIComponent(q)}`);
  };

  return (
    <section className="relative overflow-hidden w-full bg-[#0d1017] text-white border-b border-slate-800/80">
      {/* Ambient glowing radial gradients */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-1/4 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
        <div className="space-y-3 max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-3.5 py-1 text-xs font-bold text-amber-300 tracking-wide shadow-sm">
            ✝ 5 Languages · Bible Audio · 1000 Praises · Daily Devotion
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Every song of praise,{' '}
            <span className="bg-gradient-to-r from-[#f5ad42] via-amber-300 to-yellow-200 bg-clip-text text-transparent">
              in one place.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            துதியின் பாடல்கள், ஒரே இடத்தில் — Tamil, English, Hindi, Telugu &amp; Malayalam lyrics,
            audio Bible, daily devotion, and church presenter tools.
          </p>
        </div>

        <form onSubmit={onSearch} className="flex flex-wrap items-center gap-3 max-w-2xl">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs, lyrics, artists..."
            className="flex-1 min-w-[220px] rounded-xl bg-[#090b10]/90 border border-slate-700/90 px-4 py-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-inner"
          />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-[#f5ad42] to-amber-500 hover:from-amber-400 hover:to-amber-300 text-[#0d1017] font-extrabold text-sm px-7 py-3.5 transition shadow-lg shadow-amber-500/20"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {QUICK_CHIPS.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-slate-700/80 hover:border-amber-400/70 px-4 py-2 text-xs font-bold text-slate-100 transition"
            >
              <span>{c.label}</span>
              <span className="text-[#f5b041] font-semibold">{c.sub}</span>
            </Link>
          ))}
        </div>

        {verse && (
          <div className="pt-2">
            <div className="max-w-3xl rounded-2xl bg-gradient-to-r from-indigo-950/60 via-[#151822]/90 to-[#18151d]/90 border border-indigo-400/25 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-lg">
              <div className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                <span className="inline-block rounded bg-amber-400/15 text-amber-300 font-bold uppercase tracking-wider px-2 py-0.5 mr-2 text-[10px]">
                  Today&apos;s Verse
                </span>
                “{verse}”
                {reference && <span className="text-amber-300/90 font-semibold ml-2">— {reference}</span>}
              </div>
              <Link
                href="/verse-image"
                className="shrink-0 inline-flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white transition"
              >
                🖼️ Make Image
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
