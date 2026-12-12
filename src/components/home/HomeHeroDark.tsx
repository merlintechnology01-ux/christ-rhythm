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
    <section className="w-full bg-gradient-to-b from-[#111214] via-[#18191b] to-[#111214] border-b border-slate-800/80 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
        <div className="space-y-2 max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-amber-400/10 border border-amber-400/30 px-3 py-1 text-xs font-bold text-amber-300 tracking-wide">
            ✝ 5 Languages · Bible · 1000 Praises · Daily Devotion
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Every song of praise,{' '}
            <span className="text-[#f5ad42]">in one place.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            துதியின் பாடல்கள், ஒரே இடத்தில் — Tamil, English, Hindi, Telugu &amp; Malayalam.
          </p>
        </div>

        <form onSubmit={onSearch} className="flex flex-wrap items-center gap-3 max-w-2xl">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs, lyrics, artists..."
            className="flex-1 min-w-[220px] rounded-xl bg-[#0e1015] border border-slate-700/80 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#f5ad42] hover:bg-[#ffba55] text-[#111214] font-extrabold text-sm px-6 py-3 transition shadow-sm"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {QUICK_CHIPS.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#18191b] border border-slate-700/70 hover:border-amber-400/70 px-3.5 py-1.5 text-xs font-bold text-slate-100 transition"
            >
              <span>{c.label}</span>
              <span className="text-[#f5b041] font-semibold">{c.sub}</span>
            </Link>
          ))}
        </div>

        {verse && (
          <div className="pt-2">
            <div className="max-w-2xl rounded-2xl bg-[#16181c] border border-slate-800 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                <span className="text-amber-400 font-bold uppercase tracking-wider mr-2 text-[11px]">
                  Today&apos;s Verse
                </span>
                “{verse}”
                {reference && <span className="text-slate-400 font-semibold ml-2">— {reference}</span>}
              </div>
              <Link
                href="/verse-image"
                className="shrink-0 text-xs font-bold text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                Make Image →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
