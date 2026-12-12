'use client';

import Link from 'next/link';

const OCCASIONS = [
  { icon: '💍', en: 'Wedding', ta: 'திருமணம்', q: 'wedding' },
  { icon: '🍞', en: 'Communion', ta: 'திருவிருந்து', q: 'communion' },
  { icon: '🙏', en: 'Thanksgiving', ta: 'நன்றி', q: 'thanks' },
  { icon: '🌅', en: 'Easter', ta: 'உயிர்த்தெழுதல்', q: 'easter' },
  { icon: '✝', en: 'Good Friday', ta: 'புனித வெள்ளி', q: 'cross' },
  { icon: '🎄', en: 'Christmas', ta: 'கிறிஸ்துமஸ்', q: 'christmas' },
  { icon: '🎆', en: 'New Year', ta: 'புத்தாண்டு', q: 'new year' },
  { icon: '🎶', en: 'Praise & Worship', ta: 'துதி', q: 'praise' },
  { icon: '🕊', en: 'Holy Spirit', ta: 'ஆவியானவர்', q: 'spirit' },
  { icon: '🙌', en: 'Prayer', ta: 'ஜெபம்', q: 'prayer' },
  { icon: '✨', en: 'Healing', ta: 'சுகமளித்தல்', q: 'healing' },
  { icon: '🔥', en: 'Revival', ta: 'எழுப்புதல்', q: 'revival' },
  { icon: '👑', en: 'Victory', ta: 'ஜெய கீதங்கள்', q: 'victory' },
  { icon: '💛', en: 'Comfort', ta: 'ஆறுதல்', q: 'comfort' },
  { icon: '🩸', en: 'Blood of Jesus', ta: 'இரத்தம்', q: 'blood' },
  { icon: '📜', en: 'Old Tamil Songs', ta: 'பழைய பாடல்கள்', q: 'old' },
];

export default function SeasonalCollections() {
  return (
    <section className="w-full bg-[#11131a] border-b border-slate-800/80 py-10 px-4 sm:px-6 lg:px-8">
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
          <Link href="/songs" className="text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 transition">
            All Songs →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {OCCASIONS.map((item) => (
            <Link
              key={item.en}
              href={`/songs?q=${encodeURIComponent(item.q)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#181b24] border border-slate-700/70 hover:border-amber-400/80 hover:bg-[#1f2431] px-4 py-2 text-xs sm:text-sm font-bold text-white transition"
            >
              <span>{item.icon}</span>
              <span>{item.en}</span>
              <span className="text-[#f5b041] font-semibold">{item.ta}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
