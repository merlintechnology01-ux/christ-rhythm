'use client';

import Link from 'next/link';

const OCCASIONS = [
  { label: 'Worship', q: 'worship' },
  { label: 'Wedding', q: 'wedding' },
  { label: 'Communion', q: 'communion' },
  { label: 'Thanksgiving', q: 'thanks' },
  { label: 'Christmas', q: 'christmas' },
  { label: 'Easter', q: 'easter' },
  { label: 'Prayer', q: 'prayer' },
  { label: 'Healing', q: 'healing' },
];

const CHAPTERS = [
  { label: 'Psalm 91', q: 'Psalm 91' },
  { label: 'Psalm 23', q: 'Psalm 23' },
  { label: 'John 3', q: 'John 3' },
  { label: 'Psalm 121', q: 'Psalm 121' },
  { label: 'Exodus 20', q: 'Exodus 20' },
  { label: 'Romans 8', q: 'Romans 8' },
  { label: 'Isaiah 53', q: 'Isaiah 53' },
  { label: '1 Cor 13', q: '1 Corinthians 13' },
];

export default function CleanCollectionsSplit() {
  return (
    <section className="w-full bg-[#0f1115] border-t border-slate-800/70 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Occasions */}
        <div className="rounded-2xl bg-[#171a21] border border-slate-800/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-white">Song Collections</h2>
            <Link href="/songs" className="text-xs font-semibold text-[#f5ad42] hover:underline">
              All →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((o) => (
              <Link
                key={o.label}
                href={`/songs?q=${encodeURIComponent(o.q)}`}
                className="rounded-full bg-[#0f1115] border border-slate-800 hover:border-[#f5ad42]/70 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition"
              >
                {o.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Popular Bible Chapters */}
        <div className="rounded-2xl bg-[#171a21] border border-slate-800/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-white">Popular Bible Chapters</h2>
            <Link href="/bible" className="text-xs font-semibold text-[#f5ad42] hover:underline">
              Bible →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {CHAPTERS.map((c) => (
              <Link
                key={c.label}
                href={`/bible?search=${encodeURIComponent(c.q)}`}
                className="rounded-full bg-[#0f1115] border border-slate-800 hover:border-[#f5ad42]/70 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Slim Ministry Tools Bar */}
      <div className="max-w-6xl mx-auto mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Bible Presenter', href: '/bible/presenter' },
          { label: 'PPT Presenter', href: '/ppt-presenter' },
          { label: 'Daily Devotion', href: '/devotion' },
        ].map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="rounded-xl bg-[#171a21] border border-slate-800/80 hover:border-[#f5ad42]/70 px-4 py-3 text-center text-xs sm:text-sm font-bold text-slate-200 hover:text-white transition"
          >
            {t.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
