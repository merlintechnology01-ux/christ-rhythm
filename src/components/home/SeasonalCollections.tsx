'use client';

import Link from 'next/link';

const OCCASIONS = [
  { en: 'Wedding', ta: 'திருமண பாடல்கள்', q: 'wedding' },
  { en: 'Communion', ta: 'திருவிருந்து பாடல்கள்', q: 'communion' },
  { en: 'Thanksgiving', ta: 'நன்றி பாடல்கள்', q: 'thanks' },
  { en: 'Easter', ta: 'உயிர்த்தெழுதல்', q: 'easter' },
  { en: 'Good Friday', ta: 'புனித வெள்ளி', q: 'cross' },
  { en: 'Christmas', ta: 'கிறிஸ்துமஸ் பாடல்கள்', q: 'christmas' },
  { en: 'New Year', ta: 'புத்தாண்டு பாடல்கள்', q: 'new year' },
  { en: 'Praise & Worship', ta: 'துதி பாடல்கள்', q: 'praise' },
  { en: 'Prayer', ta: 'ஜெப பாடல்கள்', q: 'prayer' },
  { en: 'Healing', ta: 'சுகமளிக்கும் பாடல்கள்', q: 'healing' },
  { en: 'Holy Spirit', ta: 'பரிசுத்த ஆவியானவர்', q: 'spirit' },
  { en: 'Cross & Blood', ta: 'சிலுவை பாடல்கள்', q: 'blood' },
  { en: 'Comfort', ta: 'ஆறுதல் பாடல்கள்', q: 'comfort' },
  { en: 'Revival', ta: 'எழுப்புதல் பாடல்கள்', q: 'revival' },
  { en: 'Victory', ta: 'ஜெய கீதங்கள்', q: 'victory' },
  { en: 'Old Tamil Songs', ta: 'பழைய கிறிஸ்தவ பாடல்கள்', q: 'old' },
];

export default function SeasonalCollections() {
  return (
    <section className="w-full bg-[#111214] border-b border-slate-800/80 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              For every occasion
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              Seasonal Collections
            </h2>
          </div>
          <Link
            href="/songs"
            className="text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 transition"
          >
            All Songs →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {OCCASIONS.map((item) => (
            <Link
              key={item.en}
              href={`/songs?q=${encodeURIComponent(item.q)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#18191b] border border-slate-700/70 hover:border-amber-400/70 hover:bg-[#1e2024] px-4 py-2 text-xs sm:text-sm font-bold text-white transition"
            >
              <span>{item.en}</span>
              <span className="text-[#f5b041] font-semibold">{item.ta}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
