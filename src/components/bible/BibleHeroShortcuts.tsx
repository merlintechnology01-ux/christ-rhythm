'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const COMPACT_ITEMS = [
  // Row 1 (5 compact pills)
  { en: 'Bible in a year', sub: 'வாசிப்புத் திட்டம்', href: '/bible-plan' },
  { en: 'Bible games', sub: 'விளையாட்டுகள்', href: '/kids?tab=puzzles' },
  { en: 'Daily Bible quiz', sub: 'வினா', href: '/quiz' },
  { en: "Today’s verse", sub: 'இன்றைய வசனம்', href: '/daily-manna' },
  { en: 'Verse images', sub: 'வசன படம்', href: '/daily-manna?tab=makeover' },

  // Row 2 (5 compact pills)
  { en: 'Verses by topic', sub: 'வசனங்கள்', href: '/daily-manna' },
  { en: 'Daily Devotion', sub: 'தியானம்', href: '/devotion' },
  { en: '1000 praises', sub: 'ஸ்தோத்திர பலிகள்', href: '/praises' },
  { en: 'Bible Presenter', sub: 'Present Mode', href: '/bible/presenter' },
  { en: 'Kannada Bible', sub: 'ಕನ್ನಡ ಬೈಬಲ್', href: '/bible?lang=Kannada' },

  // Row 3 (5 compact pills)
  { en: 'Telugu Bible', sub: 'తెలుగు బైబిల్', href: '/bible?lang=Telugu' },
  { en: 'Malayalam Bible', sub: 'മലയാളം ബൈബിൾ', href: '/bible?lang=Malayalam' },
  { en: 'Hindi Bible', sub: 'हिंदी बाइबल', href: '/bible?lang=Hindi' },
  { en: 'Ten Commandments', sub: '', href: '/bible?search=Exodus+20' },
  { en: "The Lord’s Prayer", sub: '', href: '/bible?search=Matthew+6' },
];

const PLAN_NAV = [
  { label: '365 Days', href: '/bible-plan' },
  { label: '90 Days', href: '/bible-plan?plan=90' },
  { label: '66 Days', href: '/bible-plan?plan=66' },
  { label: "Jesus’ Words", href: '/bible?search=John+14' },
  { label: 'The Beatitudes', href: '/bible?search=Matthew+5' },
];

export default function BibleHeroShortcuts() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');

  if (pathname?.replace(/\/$/, '') !== '/bible') return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/bible?search=${encodeURIComponent(q)}`);
  };

  return (
    <section
      data-keep-dark="true"
      className="w-full bg-[#18191b] border-b border-slate-800 py-5 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Compact Holy Bible Title + Centered Search Bar */}
        <div className="text-center space-y-3">
          <h1
            style={{ color: '#ffffff' }}
            className="text-xl sm:text-2xl font-extrabold tracking-tight"
          >
            Holy Bible
          </h1>

          <form
            onSubmit={handleSearch}
            className="flex items-center justify-center gap-2 max-w-xl mx-auto"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a word: கிருபை, love..."
              style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
              className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-xs sm:text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
              className="rounded-full hover:brightness-105 font-extrabold text-xs sm:text-sm px-5 py-2 transition shadow-sm"
            >
              Search
            </button>
          </form>
        </div>

        {/* Compact 5-column × 3-row Shortcut Pills (Centered) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-1.5 max-w-5xl mx-auto">
          {COMPACT_ITEMS.map((item) => (
            <Link
              key={item.en}
              href={item.href}
              className="flex flex-col items-center justify-center text-center rounded-full bg-[#111214] border border-slate-700/80 hover:border-amber-400 px-2.5 py-1.5 transition"
            >
              <span style={{ color: '#ffffff' }} className="text-[11px] font-bold leading-tight truncate max-w-full">
                {item.en}
              </span>
              {item.sub && (
                <span style={{ color: '#f5b041' }} className="text-[9px] font-semibold leading-tight truncate max-w-full">
                  {item.sub}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* Compact 365 / 90 / 66 Days Study Plan Navbar */}
        <nav className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-slate-700/70">
          {PLAN_NAV.map((p, idx) => (
            <Link
              key={p.label}
              href={p.href}
              style={
                idx < 3
                  ? { backgroundColor: '#f5ad42', color: '#07131c' }
                  : { backgroundColor: '#111214', color: '#ffffff' }
              }
              className={`px-3.5 py-1 rounded-full text-[11px] font-extrabold border transition ${
                idx < 3
                  ? 'border-amber-400 hover:brightness-105'
                  : 'border-slate-600 hover:border-amber-400'
              }`}
            >
              {p.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
