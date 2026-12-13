'use client';

import { useEffect, useState } from 'react';

type QuoteItem = {
  id?: string | number;
  text: string;
  bg?: string;
};

const DEFAULT_QUOTES: QuoteItem[] = [
  { text: 'ஆனந்தமே உம் சமூகமே — பேரின்பமே உங்க பிரசன்னமே' },
  { text: 'ஸ்தோத்திரம் இயேசுநாதா உமக்கென்றும் ஸ்தோத்திரம் செய்கின்றோம்' },
  { text: 'என்னை மறவா இயேசு நாதா உந்தன் தயவால் என்னை நடத்தும்' },
  { text: 'கிருபையால் நிலைநிற்கிறோம் — கர்த்தர் நல்லவர்' },
];

const STORAGE_KEY = 'cr_quotes_marquee_enabled';

export default function QuoteMarquee() {
  const [quotes, setQuotes] = useState<QuoteItem[]>(DEFAULT_QUOTES);
  const [enabled, setEnabled] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === '0') setEnabled(false);
    } catch {
      // keep enabled
    }
    setReady(true);

    fetch('/api/quotes', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = Array.isArray(d) ? d : Array.isArray(d?.quotes) ? d.quotes : [];
        if (list.length > 0) {
          const clean = list
            .map((item: any) => ({
              id: item.id,
              text: String(item.text || '').replace(/\n+/g, ' — ').trim(),
              bg: item.bg,
            }))
            .filter((item: QuoteItem) => item.text.length > 0);
          if (clean.length > 0) setQuotes(clean);
        }
      })
      .catch(() => {});
  }, []);

  const toggleEnabled = (next: boolean) => {
    setEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore
    }
  };

  if (!ready) return null;

  if (!enabled) {
    return (
      <div className="max-w-6xl mx-auto px-4 pt-2 flex justify-end">
        <button
          type="button"
          onClick={() => toggleEnabled(true)}
          className="text-[11px] font-bold text-[#f5ad42] hover:underline"
        >
          Show Auto-Scroll Quotes
        </button>
      </div>
    );
  }

  const loopQuotes = [...quotes, ...quotes];

  return (
    <div
      data-keep-dark="true"
      className="w-full mt-4 rounded-xl border border-teal-500/25 overflow-hidden relative"
      style={{ backgroundColor: '#0b1d29' }}
    >
      <style>{`
        @keyframes crMarqueeScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .cr-marquee-track {
          display: flex;
          align-items: center;
          width: max-content;
          animation: crMarqueeScroll 32s linear infinite;
          will-change: transform;
        }
        .cr-marquee-wrap:hover .cr-marquee-track {
          animation-play-state: paused;
        }
      `}</style>

      <div className="flex items-center">
        <span
          className="shrink-0 px-3 py-2 text-[10px] font-extrabold uppercase tracking-widest z-10"
          style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
        >
          Worship Quotes
        </span>

        <div className="cr-marquee-wrap overflow-hidden flex-1 py-2">
          <div className="cr-marquee-track">
            {loopQuotes.map((q, idx) => (
              <span
                key={`${q.id ?? idx}-${idx}`}
                className="inline-flex items-center gap-3 px-6 text-xs sm:text-sm font-semibold whitespace-nowrap"
                style={{ color: '#f1f5f9' }}
              >
                <span style={{ color: '#f5ad42' }}>✦</span>
                <span>{q.text}</span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleEnabled(false)}
          title="Hide scrolling quotes"
          aria-label="Hide scrolling quotes"
          className="shrink-0 px-3 py-2 text-xs font-bold hover:opacity-80 transition z-10"
          style={{ color: '#94a3b8' }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
