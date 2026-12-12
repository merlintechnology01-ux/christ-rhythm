'use client';

import Link from 'next/link';

const CHAPTERS = [
  { en: 'Psalm 91', ta: 'சங்கீதம் 91', q: 'Psalm 91' },
  { en: 'Psalm 23', ta: 'சங்கீதம் 23', q: 'Psalm 23' },
  { en: 'John 3', ta: 'யோவான் 3', q: 'John 3' },
  { en: 'Psalm 121', ta: 'சங்கீதம் 121', q: 'Psalm 121' },
  { en: 'Exodus 20', ta: 'யாத்திராகமம் 20', q: 'Exodus 20' },
  { en: '1 Corinthians 13', ta: '1 கொரிந்தியர் 13', q: '1 Corinthians 13' },
  { en: 'Isaiah 53', ta: 'ஏசாயா 53', q: 'Isaiah 53' },
  { en: 'Romans 8', ta: 'ரோமர் 8', q: 'Romans 8' },
];

export default function BibleQuickChapters() {
  return (
    <section className="w-full bg-gradient-to-r from-[#171a33] via-[#1c1a3a] to-[#14172b] border-b border-indigo-500/20 py-9 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
              5 Languages · Audio Bible
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              Holy Bible <span className="text-amber-300">வேதாகமம்</span>
            </h2>
          </div>
          <Link href="/bible" className="text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 transition">
            Open Bible →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {CHAPTERS.map((ch) => (
            <Link
              key={ch.en}
              href={`/bible?search=${encodeURIComponent(ch.q)}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/30 border border-indigo-400/30 hover:border-amber-400 px-4 py-2 text-xs sm:text-sm font-bold text-white transition"
            >
              <span>{ch.en}</span>
              <span className="text-amber-300 font-semibold">{ch.ta}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
