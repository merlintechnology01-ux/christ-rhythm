'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const PILL_ROWS = [
  [
    { en: 'Bible in a year', sub: 'வாசிப்புத் திட்டம்', href: '/bible-plan' },
    { en: 'Bible games', sub: 'விளையாட்டுகள்', href: '/kids?tab=puzzles' },
    { en: 'Daily Bible quiz', sub: 'வினா', href: '/quiz' },
    { en: "Today’s verse", sub: 'இன்றைய வசனம்', href: '/daily-manna' },
  ],
  [
    { en: 'Verse images', sub: 'வசன படம்', href: '/verse-image' },
    { en: 'Bible verses by topic', sub: 'வசனங்கள்', href: '/daily-manna' },
    { en: 'Daily Devotion', sub: 'தியானம்', href: '/devotion' },
    { en: '1000 praises', sub: 'ஸ்தோத்திர பலிகள்', href: '/praises' },
  ],
  [
    { en: 'Telugu Bible', sub: 'తెలుగు బైబిల్', href: '/bible?lang=Telugu' },
    { en: 'Malayalam Bible', sub: 'മലയാളം ബൈബിൾ', href: '/bible?lang=Malayalam' },
    { en: 'Hindi Bible', sub: 'हिंदी बाइबल', href: '/bible?lang=Hindi' },
    { en: 'Bible Presenter', sub: 'Present Mode', href: '/bible/presenter' },
  ],
  [
    { en: 'Ten Commandments', sub: '', href: '/bible?search=Exodus+20' },
    { en: "The Lord’s Prayer", sub: '', href: '/bible?search=Matthew+6' },
    { en: "Jesus’ Words", sub: '', href: '/bible?search=John+14' },
    { en: 'The Beatitudes', sub: '', href: '/bible?search=Matthew+5' },
  ],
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
    <section className="w-full">
      {/* Purple / Navy Gradient Hero Banner */}
      <div className="bg-gradient-to-b from-[#2b3088] via-[#342f92] to-[#3f2a99] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <p className="text-sm sm:text-base text-slate-100/90 max-w-2xl leading-relaxed">
            Read every book of the Bible in Tamil with English side by side, Tanglish for readers
            who don&apos;t read Tamil script, cross-references and the original Hebrew and Greek words.
            Open any chapter in present mode to project it in church.
          </p>

          <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a word: கிருபை, love..."
              className="w-full sm:w-[440px] rounded-xl bg-[#0e1015] border border-slate-700/80 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#f5ad42] hover:bg-[#ffba55] text-white font-extrabold text-sm px-6 py-3 transition shadow-sm"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Dark Pill Shortcuts Section */}
      <div className="bg-[#18191b] border-b border-slate-800 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-2.5">
          {PILL_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex flex-wrap items-center gap-2.5">
              {row.map((item) => (
                <Link
                  key={item.en}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111214] border border-slate-700/70 hover:border-amber-400/70 px-4 py-2 text-xs sm:text-sm font-bold text-white transition"
                >
                  <span>{item.en}</span>
                  {item.sub && (
                    <span className="text-[#f5b041] font-semibold">{item.sub}</span>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
