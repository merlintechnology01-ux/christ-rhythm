'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DEFAULT_SEASONAL_COLLECTIONS,
  SEASONAL_STORAGE_KEY,
  type SeasonalCollectionItem,
} from '@/lib/seasonalCollections';

export default function SeasonalCollections() {
  const [items, setItems] = useState<SeasonalCollectionItem[]>(DEFAULT_SEASONAL_COLLECTIONS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SEASONAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SeasonalCollectionItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // keep defaults
    }
  }, []);

  const visible = items.filter((it) => it.status === 'PUBLISHED');
  if (visible.length === 0) return null;

  return (
    <section className="w-full bg-[#111214] border-b border-slate-800/80 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-500">
              For every occasion
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              Seasonal Collections
            </h2>
          </div>
          <Link
            href="/songs"
            className="text-xs sm:text-sm font-bold text-amber-500 hover:text-amber-400 transition"
          >
            All Songs →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {visible.map((item) => (
            <Link
              key={item.id}
              href={`/songs?q=${encodeURIComponent(item.q)}`}
              data-keep-dark="true"
              style={{ backgroundColor: '#13222e', color: '#ffffff' }}
              className="inline-flex items-center gap-2 rounded-full border border-teal-500/25 hover:border-[#f5ad42]/70 px-4 py-2 text-xs sm:text-sm font-bold transition shadow-sm"
            >
              <span style={{ color: '#ffffff' }}>{item.en}</span>
              {item.ta ? (
                <span style={{ color: '#f5b041' }} className="font-semibold">
                  {item.ta}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
