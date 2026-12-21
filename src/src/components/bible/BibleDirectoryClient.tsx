'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BIBLE_BOOKS, type BibleBook } from '@/lib/biblePlans';
import { transliterateLyrics } from '@/lib/transliterate';

const LANG_OPTIONS = [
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
type BibleLang = (typeof LANG_OPTIONS)[number];

const SPEECH_LANG_MAP: Record<BibleLang, string> = {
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

const ROMAN_LABEL_MAP: Record<BibleLang, string> = {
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

const KN_VOWELS: Record<string, string> = {
  'ಅ': 'a', 'ಆ': 'aa', 'ಇ': 'i', 'ಈ': 'ee', 'ಉ': 'u', 'ಊ': 'oo',
  'ಋ': 'ri', 'ಎ': 'e', 'ಏ': 'ae', 'ಐ': 'ai', 'ಒ': 'o', 'ಓ': 'oo', 'ಔ': 'au',
};
const KN_SIGNS: Record<string, string> = {
  'ಾ': 'aa', 'ಿ': 'i', 'ீ': 'ee', 'ೀ': 'ee', 'ು': 'u', 'ೂ': 'oo', 'ೃ': 'ri',
  'ೆ': 'e', 'ೇ': 'ae', 'ೈ': 'ai', 'ೊ': 'o', 'ೋ': 'oo', 'ೌ': 'au', 'ಂ': 'm', 'ಃ': 'h',
};
const KN_CONS: Record<string, string> = {
  'ಕ': 'k', 'ಖ': 'kh', 'ಗ': 'g', 'ಘ': 'gh', 'ಙ': 'ng',
  'ಚ': 'ch', 'ಛ': 'chh', 'ಜ': 'j', 'ಝ': 'jh', 'ಞ': 'nj',
  'ಟ': 't', 'ಠ': 'th', 'ಡ': 'd', 'ಢ': 'dh', 'ಣ': 'n',
  'ತ': 'th', 'ಥ': 'thh', 'ದ': 'd', 'ಧ': 'dh', 'ನ': 'n',
  'ಪ': 'p', 'ಫ': 'ph', 'ಬ': 'b', 'ಭ': 'bh', 'ಮ': 'm',
  'ಯ': 'y', 'ರ': 'r', 'ಲ': 'l', 'ವ': 'v', 'ಶ': 'sh', 'ಷ': 'sh', 'ಸ': 's', 'ಹ': 'h', 'ಳ': 'l',
};

const BN_VOWELS: Record<string, string> = {
  'অ': 'o', 'আ': 'aa', 'ই': 'i', 'ঈ': 'ee', 'উ': 'u', 'ঊ': 'oo',
  'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou',
};
const BN_SIGNS: Record<string, string> = {
  'া': 'aa', 'ি': 'i', 'ী': 'ee', 'ু': 'u', 'ূ': 'oo', 'ৃ': 'ri',
  'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou', 'ং': 'ng', 'ঃ': 'h', 'ঁ': 'n',
};
const BN_CONS: Record<string, string> = {
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng',
  'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'nj',
  'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n',
  'ত': 'th', 'থ': 'thh', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
  'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm',
  'য': 'j', 'র': 'r', 'ৰ': 'r', 'ল': 'l', 'ৱ': 'w', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
  'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y',
};

const OR_VOWELS: Record<string, string> = {
  'ଅ': 'a', 'ଆ': 'aa', 'ଇ': 'i', 'ଈ': 'ee', 'ଉ': 'u', 'ଊ': 'oo',
  'ଋ': 'ri', 'ଏ': 'e', 'ଐ': 'ai', 'ଓ': 'o', 'ଔ': 'au',
};
const OR_SIGNS: Record<string, string> = {
  'ା': 'aa', 'ି': 'i', 'ୀ': 'ee', 'ୁ': 'u', 'ୂ': 'oo', 'ୃ': 'ri',
  'େ': 'e', 'ୈ': 'ai', 'ୋ': 'o', 'ୌ': 'au', 'ଂ': 'm', 'ଃ': 'h', 'ଁ': 'n',
};
const OR_CONS: Record<string, string> = {
  'କ': 'k', 'ଖ': 'kh', 'ଗ': 'g', 'ଘ': 'gh', 'ଙ': 'ng',
  'ଚ': 'ch', 'ଛ': 'chh', 'ଜ': 'j', 'ଝ': 'jh', 'ଞ': 'nj',
  'ଟ': 't', 'ଠ': 'th', 'ଡ': 'd', 'ଢ': 'dh', 'ଣ': 'n',
  'ତ': 'th', 'ଥ': 'thh', 'ଦ': 'd', 'ଧ': 'dh', 'ନ': 'n',
  'ପ': 'p', 'ଫ': 'ph', 'ବ': 'b', 'ଭ': 'bh', 'ମ': 'm',
  'ଯ': 'j', 'ୟ': 'y', 'ର': 'r', 'ଲ': 'l', 'ଳ': 'l', 'ଵ': 'v', 'ଶ': 'sh', 'ଷ': 'sh', 'ସ': 's', 'ହ': 'h',
};

function translitTable(
  text: string,
  vowels: Record<string, string>,
  cons: Record<string, string>,
  signs: Record<string, string>,
  virama: string
): string {
  let out = '';
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (vowels[ch]) {
      out += vowels[ch];
    } else if (cons[ch]) {
      const next = chars[i + 1];
      if (next === virama) {
        out += cons[ch];
        i++;
      } else if (next && signs[next]) {
        out += cons[ch] + signs[next];
        i++;
      } else {
        out += cons[ch] + 'a';
      }
    } else if (signs[ch]) {
      out += signs[ch];
    } else if (ch === virama) {
      // skip
    } else {
      out += ch;
    }
  }
  return out;
}

function toRomanized(text: string, lang: BibleLang): string {
  if (!text || lang === 'English') return text;
  if (lang === 'Kannada') return translitTable(text, KN_VOWELS, KN_CONS, KN_SIGNS, '್');
  if (lang === 'Bengali' || lang === 'Assamese') return translitTable(text, BN_VOWELS, BN_CONS, BN_SIGNS, '্');
  if (lang === 'Odia') return translitTable(text, OR_VOWELS, OR_CONS, OR_SIGNS, '୍');
  if (lang === 'Marathi') return transliterateLyrics(text, 'Hindi');
  return transliterateLyrics(text, lang);
}

function stripLeadingNumber(text: string): string {
  return (text || '').replace(/^\s*\d{1,3}\s*[.:)\-]?\s*/, '').trim();
}

function splitBatches(text: string, maxLen = 1400): string[] {
  const batches: string[] = [];
  let rem = text.trim();
  while (rem.length > 0) {
    if (rem.length <= maxLen) {
      batches.push(rem);
      break;
    }
    let cut = rem.lastIndexOf('.', maxLen);
    if (cut < maxLen * 0.5) cut = rem.lastIndexOf(' ', maxLen);
    if (cut <= 0) cut = maxLen;
    batches.push(rem.slice(0, cut + 1).trim());
    rem = rem.slice(cut + 1).trim();
  }
  return batches;
}

export default function BibleDirectoryClient({ initialLang = 'Tamil' }: { initialLang?: string }) {
  const normalizedInit = (LANG_OPTIONS.find((l) => l.toLowerCase() === initialLang.toLowerCase()) || 'Tamil') as BibleLang;
  const [lang, setLang] = useState<BibleLang>(normalizedInit);
  const [testament, setTestament] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS[0]);
  const [chapter, setChapter] = useState<number>(1);
  const [verses, setVerses] = useState<{ verse: number; text: string }[]>([]);
  const [scriptMode, setScriptMode] = useState<'native' | 'roman' | 'both'>('native');
  const [loadingChapter, setLoadingChapter] = useState(false);

  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [audioMsg, setAudioMsg] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRef = useRef(false);
  const playIdRef = useRef(0);

  const stopAudio = useCallback(() => {
    stopRef.current = true;
    playIdRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {}
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioState('idle');
    setAudioMsg('');
  }, []);

  useEffect(() => {
    setLang(normalizedInit);
  }, [normalizedInit]);

  useEffect(() => {
    stopAudio();
    let active = true;
    setLoadingChapter(true);
    fetch(
      `/api/bible?book=${encodeURIComponent(selectedBook.en)}&chapter=${chapter}&lang=${encodeURIComponent(lang)}`,
      { cache: 'no-store' }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.verses)) {
          setVerses(data.verses.map((v: any) => ({ verse: v.verse, text: String(v.text || '').trim() })));
        } else {
          setVerses([]);
        }
      })
      .catch(() => active && setVerses([]))
      .finally(() => active && setLoadingChapter(false));
    return () => {
      active = false;
    };
  }, [selectedBook, chapter, lang, stopAudio]);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  const speakWithBrowser = useCallback((cleanText: string, activeLang: BibleLang, myId: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioState('idle');
      return;
    }
    const locale = SPEECH_LANG_MAP[activeLang] || 'en-IN';
    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(locale.split('-')[0].toLowerCase()));

    const parts = splitBatches(cleanText, 220).slice(0, 24);
    let idx = 0;
    window.speechSynthesis.cancel();
    setAudioState('playing');
    setAudioMsg(`Playing (${activeLang})`);

    const next = () => {
      if (stopRef.current || playIdRef.current !== myId || idx >= parts.length) {
        if (playIdRef.current === myId) {
          setAudioState('idle');
          setAudioMsg('');
        }
        return;
      }
      const u = new SpeechSynthesisUtterance(parts[idx++]);
      u.lang = locale;
      if (matched) u.voice = matched;
      u.rate = 0.95;
      u.onend = next;
      u.onerror = next;
      window.speechSynthesis.speak(u);
    };
    next();
  }, []);

  const handlePlay = async () => {
    stopAudio();
    if (verses.length === 0) return;

    const myId = ++playIdRef.current;
    stopRef.current = false;

    // Clean verse text ONLY — NO verse numbers spoken!
    const spokenText = verses
      .map((v) => stripLeadingNumber(v.text))
      .filter(Boolean)
      .join('. ');

    if (!spokenText) return;

    setAudioState('loading');
    const batches = splitBatches(spokenText, 1400);
    let playedServer = false;

    try {
      for (const batch of batches) {
        if (stopRef.current || playIdRef.current !== myId) break;
        const res = await fetch('/api/bible/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: batch, language: lang }),
        });
        const data = await res.json();
        const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks : [];
        if (stopRef.current || playIdRef.current !== myId) break;
        if (chunks.length === 0) {
          if (!playedServer) {
            speakWithBrowser(spokenText, lang, myId);
            return;
          }
          break;
        }
        setAudioState('playing');
        setAudioMsg(`Playing (${lang})`);
        for (const src of chunks) {
          if (stopRef.current || playIdRef.current !== myId) break;
          playedServer = true;
          await new Promise<void>((resolve) => {
            const a = new Audio(src);
            audioRef.current = a;
            a.onended = () => resolve();
            a.onerror = () => resolve();
            a.play().catch(() => resolve());
          });
        }
      }
      if (!playedServer && !stopRef.current && playIdRef.current === myId) {
        speakWithBrowser(spokenText, lang, myId);
        return;
      }
    } catch {
      if (!playedServer && !stopRef.current && playIdRef.current === myId) {
        speakWithBrowser(spokenText, lang, myId);
        return;
      }
    } finally {
      if (
        playIdRef.current === myId &&
        !(typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking)
      ) {
        setAudioState('idle');
        setAudioMsg('');
      }
    }
  };

  const getLocalizedName = (b: BibleBook) => {
    if (lang === 'Tamil') return b.ta;
    if (lang === 'Malayalam') return b.ml;
    if (lang === 'Telugu') return b.te;
    if (lang === 'Hindi') return b.hi;
    if (lang === 'Kannada') return (b as BibleBook & { kn?: string }).kn || b.en;
    return b.en;
  };

  const filteredBooks = BIBLE_BOOKS.filter((b) => {
    if (testament !== 'ALL' && b.testament !== testament) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      b.en.toLowerCase().includes(q) ||
      b.ta.toLowerCase().includes(q) ||
      b.ml.toLowerCase().includes(q) ||
      b.te.toLowerCase().includes(q) ||
      b.hi.toLowerCase().includes(q)
    );
  });

  const romanLabel = ROMAN_LABEL_MAP[lang];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#06295c]">
              {lang} Holy Bible (All 66 Books)
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              10 Languages: Tamil, English, Telugu, Malayalam, Hindi, Kannada, Bengali, Marathi, Odia &amp; Assamese
            </p>
          </div>

          {/* Audio Play / Stop placed directly where 'Open 365 & 90-Day Study Plans' was */}
          <div
            data-keep-dark="true"
            style={{ backgroundColor: '#06295c', color: '#ffffff', borderColor: '#1e3a8a' }}
            className="inline-flex flex-wrap items-center gap-2 rounded-full border px-4 py-2 shadow-sm"
          >
            <span style={{ color: '#fcd34d' }} className="text-xs font-extrabold">
              🎧 Audio
            </span>
            <button
              type="button"
              disabled={loadingChapter || verses.length === 0}
              onClick={handlePlay}
              data-keep-dark="true"
              style={
                audioState !== 'idle'
                  ? { backgroundColor: '#10b981', color: '#ffffff' }
                  : { backgroundColor: '#f5ad42', color: '#07131c' }
              }
              className="px-3.5 py-1 rounded-full text-xs font-extrabold transition hover:brightness-105 disabled:opacity-50"
            >
              {audioState === 'loading'
                ? '⏳ Loading...'
                : audioState === 'playing'
                ? '🔊 Playing...'
                : '▶️ Play'}
            </button>
            <button
              type="button"
              disabled={audioState === 'idle'}
              onClick={stopAudio}
              data-keep-dark="true"
              style={
                audioState !== 'idle'
                  ? { backgroundColor: '#e11d48', color: '#ffffff' }
                  : { backgroundColor: '#334155', color: '#94a3b8' }
              }
              className="px-3.5 py-1 rounded-full text-xs font-extrabold transition disabled:cursor-not-allowed"
            >
              ⏹️ Stop
            </button>
            {audioMsg && (
              <span style={{ color: '#fde68a' }} className="text-[10px] font-bold">
                {audioMsg}
              </span>
            )}
          </div>
        </div>

        {/* 10 Language Buttons */}
        <div className="flex flex-wrap gap-2">
          {LANG_OPTIONS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              data-keep-dark="true"
              style={
                lang === l
                  ? { backgroundColor: '#06295c', color: '#ffffff' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-4 py-2 rounded-xl text-xs font-bold transition hover:brightness-95"
            >
              {l} Bible
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any Bible book..."
            className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          />
          <select
            value={testament}
            onChange={(e) => setTestament(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          >
            <option value="ALL">All 66 Books</option>
            <option value="OT">Old Testament (39)</option>
            <option value="NT">New Testament (27)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 max-h-[620px] overflow-y-auto space-y-2">
          {filteredBooks.map((b) => {
            const active = selectedBook.en === b.en;
            return (
              <button
                key={b.en}
                type="button"
                onClick={() => {
                  setSelectedBook(b);
                  setChapter(1);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between transition ${
                  active ? 'bg-[#06295c] text-white' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold text-sm">{getLocalizedName(b)}</div>
                  {lang !== 'English' && (
                    <div className={`text-xs ${active ? 'text-blue-200' : 'text-slate-500'}`}>
                      {b.en}
                    </div>
                  )}
                </div>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {b.chapters} ch
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#06295c]">
                {getLocalizedName(selectedBook)} — Chapter {chapter}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedBook.en} {chapter} ({lang} Bible)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {lang !== 'English' && (
                <div className="inline-flex rounded-xl overflow-hidden border border-slate-300">
                  <button
                    type="button"
                    onClick={() => setScriptMode('native')}
                    data-keep-dark="true"
                    style={
                      scriptMode === 'native'
                        ? { backgroundColor: '#06295c', color: '#ffffff' }
                        : { backgroundColor: '#e2e8f0', color: '#0f172a' }
                    }
                    className="px-3 py-1.5 text-xs font-bold transition"
                  >
                    {lang}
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
                    className="px-3 py-1.5 text-xs font-bold transition"
                  >
                    {romanLabel}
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
                    className="px-3 py-1.5 text-xs font-bold transition"
                  >
                    Both
                  </button>
                </div>
              )}

              <select
                value={chapter}
                onChange={(e) => setChapter(Number(e.target.value))}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm"
              style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
              >
                {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((c) => (
                  <option key={c} value={c}>
                    Chapter {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadingChapter ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading {lang} chapter...</div>
          ) : verses.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 text-sm leading-relaxed text-slate-800">
              {verses.map((v) => {
                const roman = lang !== 'English' ? toRomanized(v.text, lang) : '';
                return (
                  <div key={v.verse} className="space-y-0.5">
                    {(lang === 'English' || scriptMode === 'native' || scriptMode === 'both') && (
                      <p>
                        <span className="font-extrabold text-[#06295c] mr-2">{v.verse}.</span>
                        {v.text}
                      </p>
                    )}
                    {lang !== 'English' && scriptMode === 'roman' && (
                      <p>
                        <span className="font-extrabold text-[#06295c] mr-2">{v.verse}.</span>
                        {roman}
                      </p>
                    )}
                    {lang !== 'English' && scriptMode === 'both' && (
                      <p className="text-xs italic text-slate-500 pl-6">{roman}</p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-slate-500">
              Could not load chapter right now. Please try another chapter or language.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
