'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;
type Lang = (typeof LANGS)[number];

interface PraiseRow {
  id: number;
  number: number;
  title: string;
  tamilText?: string | null;
  reference?: string | null;
}

const PAGE_SIZE = 50;

export default function PraisesClient({ initialPraises }: { initialPraises: PraiseRow[] }) {
  const [language, setLanguage] = useState<Lang>('Tamil');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [translating, setTranslating] = useState(false);
  const [translations, setTranslations] = useState<Record<string, Record<string, string>>>({});
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [hiddenMap, setHiddenMap] = useState<Record<string, boolean>>({});

  const cacheRef = useRef<Record<string, Record<string, string>>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRef = useRef(false);

  const stopAudio = useCallback(() => {
    stopRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioState('idle');
    setPlayingId(null);
  }, []);

  useEffect(() => {
    fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.hidden) setHiddenMap(d.hidden);
      })
      .catch(() => {});
    return () => stopAudio();
  }, [stopAudio]);

  // Single clean text per praise (no duplicate title + tamilText)
  const getBaseText = (p: PraiseRow) => {
    const raw = (p.title || p.tamilText || '').trim();
    // Strip leading duplicate numbers like "2. " or "2) " so we only show "2. " once
    return raw.replace(/^\d+[\.\)\s]+/, '').trim();
  };

  const visiblePraises = useMemo(
    () => initialPraises.filter((p) => !hiddenMap[`praise_num_${p.number}`]),
    [initialPraises, hiddenMap]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return visiblePraises;
    return visiblePraises.filter((p) => {
      const base = getBaseText(p).toLowerCase();
      const tr = (cacheRef.current[language]?.[getBaseText(p)] || '').toLowerCase();
      return (
        String(p.number).includes(q) ||
        base.includes(q) ||
        tr.includes(q) ||
        (p.reference || '').toLowerCase().includes(q)
      );
    });
  }, [visiblePraises, search, language, translations]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  // Translate currently visible page whenever language or page changes
  useEffect(() => {
    if (language === 'Tamil' || pageItems.length === 0) return;

    const bucket = cacheRef.current[language] || {};
    const missing = pageItems
      .map((p) => getBaseText(p))
      .filter((txt) => txt && !bucket[txt]);

    if (missing.length === 0) return;

    let cancelled = false;
    setTranslating(true);

    (async () => {
      try {
        const res = await fetch('/api/praises/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texts: missing, targetLanguage: language }),
        });
        const data = await res.json();
        const arr: string[] = Array.isArray(data?.translations) ? data.translations : [];
        if (cancelled) return;

        const nextBucket = { ...(cacheRef.current[language] || {}) };
        missing.forEach((orig, idx) => {
          if (arr[idx]) nextBucket[orig] = arr[idx];
        });
        cacheRef.current[language] = nextBucket;
        setTranslations({ ...cacheRef.current });
      } catch {
        // keep base text on failure
      } finally {
        if (!cancelled) setTranslating(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [language, pageItems]);

  const displayText = (p: PraiseRow) => {
    const base = getBaseText(p);
    if (language === 'Tamil') return base;
    return translations[language]?.[base] || cacheRef.current[language]?.[base] || base;
  };

  const playText = async (text: string, itemId?: number) => {
    stopAudio();
    stopRef.current = false;
    if (itemId !== undefined) setPlayingId(itemId);
    setAudioState('loading');

    try {
      const res = await fetch('/api/praises/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language }),
      });
      const data = await res.json();
      const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks : [];
      if (chunks.length > 0 && !stopRef.current) {
        setAudioState('playing');
        for (const src of chunks) {
          if (stopRef.current) break;
          await new Promise<void>((resolve) => {
            const audio = new Audio(src);
            audioRef.current = audio;
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
      }
    } catch {
      // ignore
    } finally {
      if (!stopRef.current) {
        setAudioState('idle');
        setPlayingId(null);
      }
    }
  };

  const playPage = () => {
    const combined = pageItems
      .map((p) => `${p.number}. ${displayText(p)}`)
      .join('. ');
    if (combined) playText(combined);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">1000 Praises</h1>
      </div>

      {/* Exact single-row Bible-style Language Pills + Audio Play/Stop */}
      <div className="flex flex-wrap items-center gap-2">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => {
              stopAudio();
              setLanguage(l);
            }}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
              language === l
                ? 'bg-amber-400 text-[#06295c] border border-amber-300'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            {l}
          </button>
        ))}

        <span className="inline-flex items-center gap-2 rounded-full bg-[#06295c] text-white px-3 py-1.5 shadow-sm border border-blue-800 ml-1">
          <span className="text-xs font-extrabold text-amber-300">🎧 Audio</span>
          <button
            type="button"
            onClick={playPage}
            className={`px-3 py-1 rounded-full text-xs font-extrabold transition ${
              audioState !== 'idle' && playingId === null
                ? 'bg-emerald-500 text-white'
                : 'bg-amber-400 text-[#06295c] hover:bg-amber-300'
            }`}
          >
            {audioState === 'loading' && playingId === null
              ? '⏳ Loading...'
              : audioState === 'playing' && playingId === null
              ? '🔊 Playing...'
              : '▶️ Play'}
          </button>
          <button
            type="button"
            disabled={audioState === 'idle'}
            onClick={stopAudio}
            className={`px-3 py-1 rounded-full text-xs font-extrabold transition ${
              audioState !== 'idle'
                ? 'bg-rose-500 text-white hover:bg-rose-600'
                : 'bg-white/10 text-slate-400 cursor-not-allowed'
            }`}
          >
            ⏹️ Stop
          </button>
        </span>

        {translating && (
          <span className="text-xs font-bold text-amber-300 animate-pulse ml-2">
            Translating to {language}...
          </span>
        )}
      </div>

      {/* Search + Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search praise number or keyword..."
          className="w-full sm:w-80 rounded-xl bg-slate-900 border border-slate-700 px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />

        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => {
                stopAudio();
                setPage((p) => Math.max(1, p - 1));
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold disabled:opacity-40 hover:bg-slate-700"
            >
              ← Prev
            </button>
            <span className="text-xs font-bold text-slate-300">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => {
                stopAudio();
                setPage((p) => Math.min(totalPages, p + 1));
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold disabled:opacity-40 hover:bg-slate-700"
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Single-line clean list of praises */}
      {pageItems.length === 0 ? (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-10 text-center text-slate-400 text-sm">
          No praises found.
        </div>
      ) : (
        <div className="space-y-2.5">
          {pageItems.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/90 border border-slate-800 px-4 py-3 hover:border-blue-700 transition"
            >
              <div className="flex items-baseline gap-3 min-w-0">
                <span className="text-xs font-extrabold text-amber-400 shrink-0">
                  {p.number}.
                </span>
                <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                  {displayText(p)}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  playingId === p.id && audioState !== 'idle'
                    ? stopAudio()
                    : playText(`${p.number}. ${displayText(p)}`, p.id)
                }
                className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 transition ${
                  playingId === p.id && audioState !== 'idle'
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                }`}
              >
                {playingId === p.id && audioState !== 'idle' ? '⏹️' : '▶️'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
