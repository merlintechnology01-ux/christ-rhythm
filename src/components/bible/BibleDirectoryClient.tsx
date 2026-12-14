'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BIBLE_BOOKS, type BibleBook } from '@/lib/biblePlans';

const LANG_OPTIONS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi', 'Kannada'] as const;
type BibleLang = (typeof LANG_OPTIONS)[number];

const SPEECH_LANG_MAP: Record<BibleLang, string> = {
  Tamil: 'ta-IN',
  English: 'en-US',
  Malayalam: 'ml-IN',
  Telugu: 'te-IN',
  Hindi: 'hi-IN',
  Kannada: 'kn-IN',
};

export default function BibleDirectoryClient({ initialLang = 'Tamil' }: { initialLang?: string }) {
  const normalizedInit = (LANG_OPTIONS.find((l) => l.toLowerCase() === initialLang.toLowerCase()) || 'Tamil') as BibleLang;
  const [lang, setLang] = useState<BibleLang>(normalizedInit);
  const [testament, setTestament] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS[0]);
  const [chapter, setChapter] = useState<number>(1);
  const [verses, setVerses] = useState<{ verse: number; text: string }[]>([]);
  const [loadingChapter, setLoadingChapter] = useState(false);

  // Built-in Audio Play / Stop (no verse numbers spoken!)
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playIdRef = useRef(0);

  const stopAudio = useCallback(() => {
    playIdRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {}
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setAudioState('idle');
  }, []);

  useEffect(() => {
    setLang(normalizedInit);
  }, [normalizedInit]);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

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

  const handlePlay = async () => {
    stopAudio();
    if (verses.length === 0) return;

    const myId = playIdRef.current;
    // Speak ONLY the verse text — strictly NO verse numbers!
    const cleanText = verses
      .map((v) => String(v.text || '').replace(/^\.?\d{1,3}[\s.:)\]-]+/, '').trim())
      .filter(Boolean)
      .join('. ');

    if (!cleanText) return;
    setAudioState('loading');

    try {
      const res = await fetch('/api/bible/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText.slice(0, 1800), lang }),
      });
      if (playIdRef.current !== myId) return;

      if (res.ok) {
        const data = await res.json();
        const clips: string[] = Array.isArray(data?.audio)
          ? data.audio
          : data?.audio
            ? [data.audio]
            : data?.audioUrl
              ? [data.audioUrl]
              : [];

        if (clips.length > 0) {
          setAudioState('playing');
          for (const src of clips) {
            if (playIdRef.current !== myId) return;
            await new Promise<void>((resolve) => {
              const audio = new Audio(src);
              audioRef.current = audio;
              audio.onended = () => resolve();
              audio.onerror = () => resolve();
              audio.play().catch(() => resolve());
            });
          }
          if (playIdRef.current === myId) setAudioState('idle');
          return;
        }
      }
    } catch {}

    // Browser speechSynthesis fallback
    if (playIdRef.current !== myId) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const u = new SpeechSynthesisUtterance(cleanText.slice(0, 3000));
        u.lang = SPEECH_LANG_MAP[lang];
        u.onend = () => playIdRef.current === myId && setAudioState('idle');
        u.onerror = () => playIdRef.current === myId && setAudioState('idle');
        setAudioState('playing');
        window.speechSynthesis.speak(u);
        return;
      } catch {}
    }
    setAudioState('idle');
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

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">
            {lang} Holy Bible (All 66 Books)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Switch between Tamil, English, Malayalam, Telugu, Hindi, and Kannada Bibles.
          </p>
        </div>

        {/* 6 Language Pills + Audio Play/Stop Bar right beside/below */}
        <div className="flex flex-wrap items-center gap-2">
          {LANG_OPTIONS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                lang === l ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {l} Bible
            </button>
          ))}

          {/* Audio Play / Stop Pill */}
          <div
            data-keep-dark="true"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f172a] border border-amber-400/50 px-3 py-1.5"
          >
            <span style={{ color: '#fcd34d' }} className="text-xs font-extrabold">
              🎧 Audio
            </span>
            <button
              type="button"
              onClick={handlePlay}
              disabled={loadingChapter || verses.length === 0}
              style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
              className="px-3 py-1 rounded-lg text-xs font-extrabold hover:brightness-105 disabled:opacity-50 transition"
            >
              {audioState === 'loading' ? 'Loading...' : audioState === 'playing' ? 'Playing...' : '▶ Play'}
            </button>
            <button
              type="button"
              onClick={stopAudio}
              disabled={audioState === 'idle'}
              style={{ backgroundColor: '#334155', color: '#ffffff' }}
              className="px-3 py-1 rounded-lg text-xs font-bold hover:bg-slate-600 disabled:opacity-40 transition"
            >
              ■ Stop
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any Bible book..."
            className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={testament}
            onChange={(e) => setTestament(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="ALL">All 66 Books</option>
            <option value="OT">Old Testament (39)</option>
            <option value="NT">New Testament (27)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 max-h-[620px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 content-start">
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
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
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
            <select
              value={chapter}
              onChange={(e) => setChapter(Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((c) => (
                <option key={c} value={c}>
                  Chapter {c}
                </option>
              ))}
            </select>
          </div>

          {loadingChapter ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading {lang} chapter...</div>
          ) : verses.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 text-sm leading-relaxed text-slate-800">
              {verses.map((v) => (
                <p key={v.verse}>
                  <span className="font-extrabold text-[#06295c] mr-2">{v.verse}.</span>
                  {v.text}
                </p>
              ))}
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
