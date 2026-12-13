'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const QUICK_LINKS = [
  { label: 'Tamil Songs', href: '/songs?language=Tamil' },
  { label: 'English Songs', href: '/songs?language=English' },
  { label: 'Audio Bible', href: '/bible' },
  { label: '1000 Praises', href: '/praises' },
  { label: 'Daily Manna', href: '/daily-manna' },
  { label: 'Bible Quiz', href: '/quiz' },
  { label: 'Christ Kids', href: '/kids' },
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
    <section
      className="relative w-full overflow-hidden border-b border-teal-900/50 text-white"
      style={{
        background:
          'radial-gradient(ellipse at top right, rgba(20,184,166,0.18), transparent 55%), radial-gradient(ellipse at bottom left, rgba(245,173,66,0.14), transparent 55%), linear-gradient(135deg, #07131c 0%, #0b2230 50%, #07131c 100%)',
      }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-7">
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 border border-teal-400/30 px-4 py-1.5 text-xs font-bold tracking-wide text-teal-200">
          <span className="text-[#f5ad42]">✝</span>
          <span>Christ Rhythm · Worship Hub</span>
        </div>

        <div className="space-y-4 max-w-3xl">
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08] text-white">
            Lift your voice.{' '}
            <span className="text-[#f5ad42]">Live the rhythm.</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed">
            கிறிஸ்துவின் இசையோடு, தினமும் ஆராதனை — 5-language worship lyrics, Audio Bible, 1000 Praises, Christ Kids &amp; Daily Manna crafted for homes and churches.
          </p>
        </div>

        <form onSubmit={onSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-2xl">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a worship song, verse, or artist..."
            className="flex-1 rounded-xl bg-[#0d1f2d]/90 border border-teal-700/60 px-4 py-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f5ad42]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#f5ad42] hover:bg-amber-400 text-[#07131c] font-extrabold text-sm px-7 py-3.5 transition shadow-lg"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-full bg-white/5 border border-teal-400/25 hover:border-[#f5ad42]/70 hover:bg-white/10 px-4 py-1.5 text-xs font-semibold text-slate-100 transition"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {verse && (
          <div className="pt-2">
            <div className="max-w-3xl rounded-2xl bg-[#0d1f2d]/85 border border-teal-500/25 px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                <span className="text-[#f5ad42] font-bold uppercase tracking-wider text-[10px] mr-2">
                  Daily Manna
                </span>
                “{verse}”
                {reference && (
                  <span className="text-teal-300 font-semibold ml-1.5">— {reference}</span>
                )}
              </p>
              <Link
                href="/daily-manna"
                className="shrink-0 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/30 px-3.5 py-1.5 text-xs font-bold text-teal-200 whitespace-nowrap transition"
              >
                Daily Manna Makeover →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
