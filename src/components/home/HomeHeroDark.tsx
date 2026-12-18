'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const QUICK_LINKS = [
  { label: 'Tamil Songs', href: '/songs?language=Tamil' },
  { label: 'English Songs', href: '/songs?language=English' },
  { label: '1000 Praises', href: '/praises' },
  { label: 'Daily Manna', href: '/daily-manna' },
  { label: 'Bible Quiz', href: '/quiz' },
  { label: 'Christ Kids', href: '/kids' },
];

const DAILY_MANNA_STORAGE_KEY = 'cr_daily_manna_365_v1';

type StoredVerse = {
  id?: string;
  date?: string;
  reference?: string;
  verse?: string;
  status?: 'PUBLISHED' | 'HIDDEN';
};

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function HomeHeroDark({ verse, reference }: { verse?: string; reference?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [liveVerse, setLiveVerse] = useState<string>(verse || '');
  const [liveReference, setLiveReference] = useState<string>(reference || '');

  useEffect(() => {
    setLiveVerse(verse || '');
    setLiveReference(reference || '');
  }, [verse, reference]);

  useEffect(() => {
    const syncFromCalendar = () => {
      try {
        const raw = localStorage.getItem(DAILY_MANNA_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) return;

        const published = (parsed as StoredVerse[]).filter(
          (item) => item && item.status !== 'HIDDEN' && item.verse && item.verse.trim()
        );
        if (published.length === 0) return;

        const today = getTodayIso();
        const match = published.find((item) => item.date === today) || published[0];
        if (match.verse) setLiveVerse(match.verse.trim());
        if (match.reference) setLiveReference(match.reference.trim());
      } catch {
        // Ignore malformed localStorage data and keep prop fallback
      }
    };

    syncFromCalendar();
    window.addEventListener('storage', syncFromCalendar);
    return () => window.removeEventListener('storage', syncFromCalendar);
  }, []);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/songs?q=${encodeURIComponent(q)}`);
  };

  const verseParts = liveVerse
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-5">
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
            className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-snug"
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

        {liveVerse && (
          <div
            className="max-w-4xl rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            style={{
              backgroundColor: 'rgba(13,31,45,0.88)',
              border: '1px solid rgba(94,234,212,0.28)',
            }}
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-bold uppercase tracking-wider text-[10px]"
                  style={{ color: '#f5ad42' }}
                >
                  Daily Manna
                </span>
                {liveReference && (
                  <span
                    className="text-xs font-semibold whitespace-nowrap"
                    style={{ color: '#5eead4' }}
                  >
                    — {liveReference}
                  </span>
                )}
              </div>

              {verseParts.length > 1 ? (
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: '#f8fafc' }}>
                    {verseParts[0]}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: '#cbd5e1' }}>
                    “{verseParts.slice(1).join(' ')}”
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: '#e2e8f0' }}>
                  “{liveVerse}”
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                {[
                  { label: 'தமிழ்', lang: 'Tamil' },
                  { label: 'English', lang: 'English' },
                  { label: 'తెలుగు', lang: 'Telugu' },
                  { label: 'മലയാളം', lang: 'Malayalam' },
                  { label: 'हिन्दी', lang: 'Hindi' },
                  { label: 'ಕನ್ನಡ', lang: 'Kannada' },
                  { label: 'বাংলা', lang: 'Bengali' },
                  { label: 'मराठी', lang: 'Marathi' },
                  { label: 'ଓଡ଼ିଆ', lang: 'Odia' },
                  { label: 'অসমীয়া', lang: 'Assamese' },
                ].map((lp) => (
                  <Link
                    key={lp.lang}
                    href={`/daily-manna?lang=${lp.lang}`}
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold transition hover:opacity-90"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(94,234,212,0.28)',
                      color: '#cbd5e1',
                    }}
                  >
                    {lp.label}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/daily-manna?tab=makeover"
              className="shrink-0 rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition hover:opacity-90"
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
