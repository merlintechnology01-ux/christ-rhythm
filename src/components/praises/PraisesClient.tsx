'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { transliterateLyrics } from '@/lib/transliterate';

const LANGS = [
  'Tamil',
  'English',
  'Telugu',
  'Malayalam',
  'Hindi',
  'Kannada',
  'Bengali',
  'Marathi',
  'Odia',
  'Assamese',
] as const;
type Lang = (typeof LANGS)[number];

const SPEECH_LOCALE: Record<Lang, string> = {
  Tamil: 'ta-IN',
  English: 'en-IN',
  Telugu: 'te-IN',
  Malayalam: 'ml-IN',
  Hindi: 'hi-IN',
  Kannada: 'kn-IN',
  Bengali: 'bn-IN',
  Marathi: 'mr-IN',
  Odia: 'or-IN',
  Assamese: 'as-IN',
};

const ROMAN_LABEL: Record<Lang, string> = {
  Tamil: 'Tanglish',
  English: 'English',
  Telugu: 'Telugish',
  Malayalam: 'Manglish',
  Hindi: 'Hinglish',
  Kannada: 'Kannadish',
  Bengali: 'Banglish',
  Marathi: 'Marathish',
  Odia: 'Odiash',
  Assamese: 'Assamesh',
};

const KN_V: Record<string, string> = { 'ಅ':'a','ಆ':'aa','ಇ':'i','ಈ':'ee','ಉ':'u','ಊ':'oo','ಋ':'ri','ಎ':'e','ಏ':'ae','ಐ':'ai','ಒ':'o','ಓ':'oo','ಔ':'au' };
const KN_S: Record<string, string> = { 'ಾ':'aa','ಿ':'i','ೀ':'ee','ು':'u','ೂ':'oo','ೃ':'ri','ೆ':'e','ೇ':'ae','ೈ':'ai','ೊ':'o','ೋ':'oo','ೌ':'au','ಂ':'m','ಃ':'h' };
const KN_C: Record<string, string> = { 'ಕ':'k','ಖ':'kh','ಗ':'g','ಘ':'gh','ಙ':'ng','ಚ':'ch','ಛ':'chh','ಜ':'j','ಝ':'jh','ಞ':'nj','ಟ':'t','ಠ':'th','ಡ':'d','ಢ':'dh','ಣ':'n','ತ':'th','ಥ':'thh','ದ':'d','ಧ':'dh','ನ':'n','ಪ':'p','ಫ':'ph','ಬ':'b','ಭ':'bh','ಮ':'m','ಯ':'y','ರ':'r','ಲ':'l','ವ':'v','ಶ':'sh','ಷ':'sh','ಸ':'s','ಹ':'h','ಳ':'l' };

const BN_V: Record<string, string> = { 'অ':'o','আ':'aa','ই':'i','ঈ':'ee','উ':'u','ঊ':'oo','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou' };
const BN_S: Record<string, string> = { 'া':'aa','ি':'i','ী':'ee','ু':'u','ূ':'oo','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou','ং':'ng','ঃ':'h','ঁ':'n' };
const BN_C: Record<string, string> = { 'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'chh','জ':'j','ঝ':'jh','ঞ':'nj','ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n','ত':'th','থ':'thh','দ':'d','ধ':'dh','ন':'n','প':'p','ফ':'ph','ব':'b','ভ':'bh','ম':'m','য':'j','র':'r','ৰ':'r','ল':'l','ৱ':'w','শ':'sh','ষ':'sh','স':'s','হ':'h' };

const OR_V: Record<string, string> = { 'ଅ':'a','ଆ':'aa','ଇ':'i','ଈ':'ee','ଉ':'u','ଊ':'oo','ଋ':'ri','ଏ':'e','ଐ':'ai','ଓ':'o','ଔ':'au' };
const OR_S: Record<string, string> = { 'ା':'aa','ି':'i','ୀ':'ee','ୁ':'u','ୂ':'oo','ୃ':'ri','େ':'e','ୈ':'ai','ୋ':'o','ୌ':'au','ଂ':'m','ଃ':'h','ଁ':'n' };
const OR_C: Record<string, string> = { 'କ':'k','ଖ':'kh','ଗ':'g','ଘ':'gh','ଙ':'ng','ଚ':'ch','ଛ':'chh','ଜ':'j','ଝ':'jh','ଞ':'nj','ଟ':'t','ଠ':'th','ଡ':'d','ଢ':'dh','ଣ':'n','ତ':'th','ଥ':'thh','ଦ':'d','ଧ':'dh','ନ':'n','ପ':'p','ଫ':'ph','ବ':'b','ଭ':'bh','ମ':'m','ଯ':'j','ୟ':'y','ର':'r','ଲ':'l','ଳ':'l','ଵ':'v','ଶ':'sh','ଷ':'sh','ସ':'s','ହ':'h' };

function trTable(text: string, v: Record<string,string>, c: Record<string,string>, s: Record<string,string>, vir: string): string {
  let out = '';
  const chs = Array.from(text);
  for (let i = 0; i < chs.length; i++) {
    const ch = chs[i];
    if (v[ch]) out += v[ch];
    else if (c[ch]) {
      const nxt = chs[i+1];
      if (nxt === vir) { out += c[ch]; i++; }
      else if (nxt && s[nxt]) { out += c[ch] + s[nxt]; i++; }
      else out += c[ch] + 'a';
    } else if (s[ch]) out += s[ch];
    else if (ch !== vir) out += ch;
  }
  return out;
}

function toRoman(text: string, lang: Lang): string {
  if (!text || lang === 'English') return text;
  if (lang === 'Kannada') return trTable(text, KN_V, KN_C, KN_S, '್');
  if (lang === 'Bengali' || lang === 'Assamese') return trTable(text, BN_V, BN_C, BN_S, '্');
  if (lang === 'Odia') return trTable(text, OR_V, OR_C, OR_S, '୍');
  if (lang === 'Marathi') return transliterateLyrics(text, 'Hindi');
  return transliterateLyrics(text, lang);
}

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
  const [scriptMode, setScriptMode] = useState<'native' | 'roman' | 'both'>('native');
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

  const speakFallback = (cleanText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioState('idle');
      setPlayingId(null);
      return;
    }
    const locale = SPEECH_LOCALE[language] || 'en-IN';
    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(locale.split('-')[0].toLowerCase()));
    const u = new SpeechSynthesisUtterance(cleanText.slice(0, 2500));
    u.lang = locale;
    if (matched) u.voice = matched;
    u.rate = 0.95;
    u.onend = () => {
      setAudioState('idle');
      setPlayingId(null);
    };
    u.onerror = () => {
      setAudioState('idle');
      setPlayingId(null);
    };
    setAudioState('playing');
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const playText = async (text: string, itemId?: number) => {
    stopAudio();
    stopRef.current = false;
    const clean = (text || '').replace(/^\d+[\.\)\s]+/gm, '').trim();
    if (!clean) return;
    if (itemId !== undefined) setPlayingId(itemId);
    setAudioState('loading');

    let playedServer = false;
    try {
      const res = await fetch('/api/praises/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, language }),
      });
      const data = await res.json();
      const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks : [];
      if (chunks.length > 0 && !stopRef.current) {
        setAudioState('playing');
        for (const src of chunks) {
          if (stopRef.current) break;
          playedServer = true;
          await new Promise<void>((resolve) => {
            const audio = new Audio(src);
            audioRef.current = audio;
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
      } else if (!stopRef.current) {
        speakFallback(clean);
        return;
      }
    } catch {
      if (!stopRef.current && !playedServer) {
        speakFallback(clean);
        return;
      }
    } finally {
      if (
        !stopRef.current &&
        !(typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking)
      ) {
        setAudioState('idle');
        setPlayingId(null);
      }
    }
  };

  const playPage = () => {
    const combined = pageItems
      .map((p) => displayText(p))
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

      {/* Script Mode Toggle (Native / Tanglish / Both) */}
      {language !== 'English' && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full overflow-hidden border border-slate-400">
            <button
              type="button"
              onClick={() => setScriptMode('native')}
              data-keep-dark="true"
              style={
                scriptMode === 'native'
                  ? { backgroundColor: '#06295c', color: '#ffffff' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-3.5 py-1 text-xs font-bold transition"
            >
              {language}
            </button>
            <button
              type="button"
              onClick={() => setScriptMode('roman')}
              data-keep-dark="true"
              style={
                scriptMode === 'roman'
                  ? { backgroundColor: '#f5ad42', color: '#07131c' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-3.5 py-1 text-xs font-bold transition"
            >
              {ROMAN_LABEL[language]}
            </button>
            <button
              type="button"
              onClick={() => setScriptMode('both')}
              data-keep-dark="true"
              style={
                scriptMode === 'both'
                  ? { backgroundColor: '#06295c', color: '#ffffff' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-3.5 py-1 text-xs font-bold transition"
            >
              Both
            </button>
          </div>
        </div>
      )}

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
        <div className="divide-y divide-slate-800/50 rounded-2xl bg-[#0d1117] border border-slate-800 px-5 py-3 shadow-sm">
          {pageItems.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 py-1.5"
            >
              <div className="space-y-0.5">
                {(language === 'English' || scriptMode === 'native' || scriptMode === 'both') && (
                  <p className="text-sm sm:text-[15px] text-slate-100 leading-snug">
                    {p.number}. {displayText(p)}
                  </p>
                )}
                {language !== 'English' && scriptMode === 'roman' && (
                  <p className="text-sm sm:text-[15px] text-slate-100 leading-snug">
                    {p.number}. {toRoman(displayText(p), language)}
                  </p>
                )}
                {language !== 'English' && scriptMode === 'both' && (
                  <p className="text-xs italic text-slate-400 pl-5">
                    {toRoman(displayText(p), language)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  playingId === p.id && audioState !== 'idle'
                    ? stopAudio()
                    : playText(displayText(p), p.id)
                }
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 transition ${
                  playingId === p.id && audioState !== 'idle'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-400 hover:text-amber-300'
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
