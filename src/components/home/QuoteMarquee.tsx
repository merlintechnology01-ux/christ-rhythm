'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type QuoteItem = {
  id?: string | number;
  text: string;
  href?: string;
  bg?: string;
};

const DEFAULT_QUOTES: QuoteItem[] = [
  { text: 'ஆனந்தமே உம் சமூகமே\nபேரின்பமே உங்க பிரசன்னமே', bg: 'linear-gradient(135deg,#0f766e,#115e59)' },
  { text: 'ஸ்தோத்திரம் இயேசுநாதா\nஉமக்கென்றும் ஸ்தோத்திரம் செய்கின்றோம்', bg: 'linear-gradient(135deg,#1d4ed8,#1e3a8a)' },
  { text: 'என்னை மறவா இயேசு நாதா\nஉந்தன் தயவால் என்னை நடத்தும்', bg: 'linear-gradient(135deg,#7c3aed,#4c1d95)' },
  { text: 'கிருபையால் நிலைநிற்கிறோம்\nகர்த்தர் நல்லவர் அவர் கிருபை என்றும் உள்ளது', bg: 'linear-gradient(135deg,#b45309,#78350f)' },
];

const GRADIENTS = [
  'linear-gradient(135deg,#0f766e,#115e59)',
  'linear-gradient(135deg,#1d4ed8,#1e3a8a)',
  'linear-gradient(135deg,#7c3aed,#4c1d95)',
  'linear-gradient(135deg,#b45309,#78350f)',
  'linear-gradient(135deg,#be123c,#881337)',
  'linear-gradient(135deg,#047857,#064e3b)',
];

const STORAGE_KEY = 'cr_quotes_marquee_enabled';

function buildSongHref(q: QuoteItem): string {
  if (q.href && q.href.trim()) return q.href.trim();
  const firstLine = q.text.split(/\r?\n|—/)[0]?.trim() || q.text.trim();
  const shortQuery = firstLine.split(/\s+/).slice(0, 4).join(' ');
  return `/songs?q=${encodeURIComponent(shortQuery)}`;
}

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
            .map((item: any, idx: number) => ({
              id: item.id,
              text: String(item.text || '').trim(),
              href: item.slug ? `/song/${item.slug}` : item.href || undefined,
              bg:
                item.bg && String(item.bg).includes('gradient') && String(item.bg).includes('(')
                  ? String(item.bg)
                  : GRADIENTS[idx % GRADIENTS.length],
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
      <div className="pt-3 flex justify-end">
        <button
          type="button"
          onClick={() => toggleEnabled(true)}
          className="text-xs font-bold text-[#f5ad42] hover:underline"
        >
          Show Worship Quote Cards
        </button>
      </div>
    );
  }

  const loopQuotes = [...quotes, ...quotes];

  return (
    <div className="w-full mt-5 space-y-2.5">
      <style>{`
        @keyframes crMarqueeCards {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .cr-marquee-cards-track {
          display: flex;
          align-items: stretch;
          gap: 1rem;
          width: max-content;
          animation: crMarqueeCards 36s linear infinite;
          will-change: transform;
        }
        .cr-marquee-cards-wrap:hover .cr-marquee-cards-track,
        .cr-marquee-cards-wrap:active .cr-marquee-cards-track {
          animation-play-state: paused;
        }
      `}</style>

      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest"
            style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
          >
            Worship Quotes
          </span>
          <span className="text-xs text-slate-400">
            Tap any card to open its lyrics
          </span>
        </div>
        <button
          type="button"
          onClick={() => toggleEnabled(false)}
          title="Hide scrolling quotes"
          className="text-xs font-semibold text-slate-400 hover:text-rose-400 transition"
        >
          Hide ✕
        </button>
      </div>

      <div className="cr-marquee-cards-wrap overflow-hidden py-1">
        <div className="cr-marquee-cards-track">
          {loopQuotes.map((q, idx) => {
            const bg = q.bg || GRADIENTS[idx % GRADIENTS.length];
            return (
              <Link
                key={`${q.id ?? idx}-${idx}`}
                href={buildSongHref(q)}
                data-keep-dark="true"
                style={{ background: bg, color: '#ffffff' }}
                className="w-72 sm:w-80 h-36 sm:h-40 shrink-0 rounded-2xl p-5 flex flex-col justify-between shadow-lg ring-1 ring-white/15 hover:scale-[1.02] hover:ring-[#f5ad42] transition"
              >
                <p
                  className="text-sm sm:text-[15px] font-bold leading-relaxed line-clamp-3 whitespace-pre-line text-center my-auto"
                  style={{ color: '#ffffff' }}
                >
                  {q.text}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-white/15 text-[11px] font-semibold">
                  <span style={{ color: '#fde68a' }}>✦ Christ Rhythm</span>
                  <span style={{ color: 'rgba(255,255,255,0.9)' }}>Open Lyrics →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
