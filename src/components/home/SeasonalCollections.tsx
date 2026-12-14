'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QuoteMarquee from '@/components/home/QuoteMarquee';
import {
  DEFAULT_SEASONAL_COLLECTIONS,
  SEASONAL_STORAGE_KEY,
  type SeasonalCollectionItem,
} from '@/lib/seasonalCollections';

type CoinStyle = { bg: string; icon: string };

function getCoinStyle(key: string): CoinStyle {
  const k = key.toLowerCase();
  if (k.includes('christmas')) return { bg: 'linear-gradient(135deg,#dc2626,#991b1b)', icon: '🎄' };
  if (k.includes('new year') || k.includes('newyear')) return { bg: 'linear-gradient(135deg,#2563eb,#1e3a8a)', icon: '✨' };
  if (k.includes('good friday') || k.includes('cross') || k.includes('blood')) return { bg: 'linear-gradient(135deg,#7f1d1d,#450a0a)', icon: '✝' };
  if (k.includes('easter')) return { bg: 'linear-gradient(135deg,#d97706,#b45309)', icon: '🌅' };
  if (k.includes('wedding') || k.includes('marriage')) return { bg: 'linear-gradient(135deg,#db2777,#9d174d)', icon: '💍' };
  if (k.includes('communion') || k.includes('lord')) return { bg: 'linear-gradient(135deg,#7c3aed,#4c1d95)', icon: '🍷' };
  if (k.includes('thanks')) return { bg: 'linear-gradient(135deg,#059669,#065f46)', icon: '🙏' };
  if (k.includes('praise') || k.includes('worship')) return { bg: 'linear-gradient(135deg,#f59e0b,#b45309)', icon: '🎵' };
  if (k.includes('prayer')) return { bg: 'linear-gradient(135deg,#0284c7,#075985)', icon: '🕊' };
  if (k.includes('heal')) return { bg: 'linear-gradient(135deg,#10b981,#047857)', icon: '💚' };
  if (k.includes('spirit') || k.includes('revival')) return { bg: 'linear-gradient(135deg,#ea580c,#9a3412)', icon: '🔥' };
  if (k.includes('comfort')) return { bg: 'linear-gradient(135deg,#0d9488,#115e59)', icon: '☀️' };
  if (k.includes('victory')) return { bg: 'linear-gradient(135deg,#ca8a04,#854d0e)', icon: '👑' };
  if (k.includes('old')) return { bg: 'linear-gradient(135deg,#64748b,#334155)', icon: '🎼' };
  if (k.includes('image')) return { bg: 'linear-gradient(135deg,#9333ea,#581c87)', icon: '🖼' };
  if (k.includes('kids') || k.includes('child')) return { bg: 'linear-gradient(135deg,#ec4899,#be185d)', icon: '⭐' };
  return { bg: 'linear-gradient(135deg,#f5ad42,#b45309)', icon: '✝' };
}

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
          {visible.map((item) => {
            const coin = getCoinStyle(`${item.en} ${item.q || ''}`);
            return (
              <Link
                key={item.id}
                href={`/songs?q=${encodeURIComponent(item.q)}`}
                data-keep-dark="true"
                style={{ backgroundColor: '#13222e', color: '#ffffff' }}
                className="inline-flex items-center gap-2 rounded-full border border-teal-500/25 hover:border-[#f5ad42]/70 pl-1.5 pr-4 py-1.5 text-xs sm:text-sm font-bold transition shadow-sm"
              >
                {/* Tiny 50-paise coin badge icon */}
                <span
                  aria-hidden="true"
                  style={{ background: coin.bg, color: '#ffffff' }}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] leading-none ring-1 ring-white/25 shadow-sm"
                >
                  {coin.icon}
                </span>
                <span style={{ color: '#ffffff' }}>{item.en}</span>
                {item.ta ? (
                  <span style={{ color: '#f5b041' }} className="font-semibold">
                    {item.ta}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>

        {/* Worship Quotes Ticker moved below Seasonal Collections */}
        <div className="pt-4">
          <QuoteMarquee />
        </div>
      </div>
    </section>
  );
}
