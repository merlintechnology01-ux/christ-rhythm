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
      data-keep-dark="true"
      className="relative w-full overflow-hidden border-b border-teal-900/50"
      style={{
        background:
          'radial-gradient(ellipse at 85% 20%, rgba(20,184,166,0.22), transparent 52%), radial-gradient(ellipse at 12% 85%, rgba(245,173,66,0.16), transparent 52%), linear-gradient(135deg, #07131c 0%, #0b2230 55%, #07131c 100%)',
        color: '#ffffff',
      }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
        <div
          className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold tracking-wide"
          style={{
            backgroundColor: 'rgba(20,184,166,0.16)',
            border: '1px solid rgba(94,234,212,0.3)',
            color: '#99f6e4',
          }}
        >
          <span style={{ color: '#f5ad42' }}>✝</span>
          <span style={{ color: '#99f6e4' }}>Christ Rhythm · Worship Hub</span>
        </div>

        <div className="space-y-3 max-w-3xl">
          <h1
            className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08]"
            style={{ color: '#ffffff' }}
          >
            Lift your voice.{' '}
            <span style={{ color: '#f5ad42' }}>Live the rhythm.</span>
          </h1>
          <p
            className="text-sm sm:text-base leading-relaxed max-w-2xl"
            style={{ color: '#e2e8f0' }}
          >
            கிறிஸ்துவின் இசையோடு, தினமும் ஆராதனை — 5-language worship lyrics, Audio Bible, 1000 Praises, Christ Kids &amp; Daily Manna for homes and churches.
          </p>
        </div>

        <form onSubmit={onSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-2xl">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a worship song, verse, or artist..."
            className="flex-1 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5ad42]"
            style={{
              backgroundColor: 'rgba(13,31,45,0.92)',
              border: '1px solid rgba(45,212,191,0.35)',
              color: '#ffffff',
            }}
          />
          <button
            type="submit"
            className="rounded-xl font-extrabold text-sm px-7 py-3.5 transition shadow-lg hover:opacity-95"
            style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(94,234,212,0.28)',
                color: '#f1f5f9',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {verse && (
          <div
            className="max-w-3xl rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            style={{
              backgroundColor: 'rgba(13,31,45,0.88)',
              border: '1px solid rgba(94,234,212,0.28)',
            }}
          >
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: '#e2e8f0' }}>
              <span
                className="font-bold uppercase tracking-wider text-[10px] mr-2"
                style={{ color: '#f5ad42' }}
              >
                Daily Manna
              </span>
              “{verse}”
              {reference && (
                <span className="font-semibold ml-1.5" style={{ color: '#5eead4' }}>
                  — {reference}
                </span>
              )}
            </p>
            <Link
              href="/daily-manna"
              className="shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition hover:opacity-90"
              style={{
                backgroundColor: 'rgba(20,184,166,0.22)',
                border: '1px solid rgba(94,234,212,0.35)',
                color: '#99f6e4',
              }}
            >
              Daily Manna Makeover →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
