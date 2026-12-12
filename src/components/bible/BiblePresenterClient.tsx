'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

const THEMES = [
  { key: 'navy', label: 'Royal Navy', bg: 'bg-gradient-to-br from-[#06295c] via-[#0b1f44] to-slate-950 text-white' },
  { key: 'black', label: 'Pure Black', bg: 'bg-black text-white' },
  { key: 'gold', label: 'Warm Gold', bg: 'bg-gradient-to-br from-amber-950 via-stone-950 to-black text-amber-100' },
  { key: 'light', label: 'Clean White', bg: 'bg-white text-slate-900' },
] as const;

const DEFAULT_VERSES = `ஆதியாகமம் 1:1 — ஆதியிலே தேவன் வானத்தையும் பூமியையும் சிருஷ்டித்தார்.

ஆதியாகமம் 1:2 — பூமியானது ஒழுங்கின்மையும் வெறுமையுமாய் இருந்தது; ஆழத்தின்மேல் இருள் இருந்தது.

ஆதியாகமம் 1:3 — தேவன் வெளிச்சம் உண்டாகக்கடவது என்றார், வெளிச்சம் உண்டாயிற்று.`;

export default function BiblePresenterClient() {
  const [chapterTitle, setChapterTitle] = useState('Bible Presenter');
  const [rawVerses, setRawVerses] = useState(DEFAULT_VERSES);
  const [activeIdx, setActiveIdx] = useState(0);
  const [fontSize, setFontSize] = useState(42);
  const [themeKey, setThemeKey] = useState<string>('navy');
  const [blackScreen, setBlackScreen] = useState(false);
  const [clearText, setClearText] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Auto-load verses passed from /bible page via sessionStorage
  useEffect(() => {
    try {
      const savedTitle = sessionStorage.getItem('cr_bible_presenter_title');
      const savedVerses = sessionStorage.getItem('cr_bible_presenter_verses');
      if (savedTitle) setChapterTitle(savedTitle);
      if (savedVerses && savedVerses.trim()) setRawVerses(savedVerses);
    } catch {
      // ignore
    }
  }, []);

  const slides = useMemo(() => {
    const blocks = rawVerses
      .split(/\n\s*\n+/)
      .map((b) => b.trim())
      .filter(Boolean);
    return blocks.length > 0 ? blocks : ['Select verses on the Bible page and click Present'];
  }, [rawVerses]);

  useEffect(() => {
    if (activeIdx >= slides.length) setActiveIdx(Math.max(0, slides.length - 1));
  }, [slides.length, activeIdx]);

  const activeTheme = THEMES.find((t) => t.key === themeKey) || THEMES[0];

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'b') {
        setBlackScreen((v) => !v);
      } else if (e.key.toLowerCase() === 'c') {
        setClearText((v) => !v);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides.length, toggleFullscreen]);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6 space-y-5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/bible"
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
          >
            ← Bible
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-amber-400">📖 Bible Presenter</h1>
            <p className="text-xs text-slate-400">
              Keys: ← / → Verse • F Fullscreen • B Black Screen • C Clear
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFontSize((f) => Math.max(22, f - 4))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold"
          >
            A-
          </button>
          <span className="text-xs font-bold text-slate-300 w-10 text-center">{fontSize}px</span>
          <button
            type="button"
            onClick={() => setFontSize((f) => Math.min(84, f + 4))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold"
          >
            A+
          </button>
          <button
            type="button"
            onClick={() => setBlackScreen((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              blackScreen ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200'
            }`}
          >
            {blackScreen ? '⬛ Screen Off' : '⬛ Black'}
          </button>
          <button
            type="button"
            onClick={() => setClearText((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              clearText ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            {clearText ? '🙈 Cleared' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-4 py-1.5 rounded-lg bg-amber-400 text-[#06295c] hover:bg-amber-300 text-xs font-extrabold"
          >
            {isFullscreen ? '⤫ Exit' : '⛶ Present Fullscreen'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <input
            type="text"
            value={chapterTitle}
            onChange={(e) => setChapterTitle(e.target.value)}
            placeholder="Book & Chapter"
            className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-xs font-bold text-white"
          />
          <div className="flex flex-wrap gap-1.5">
            {THEMES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setThemeKey(t.key)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  themeKey === t.key
                    ? 'bg-amber-400 text-[#06295c]'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="block text-[11px] text-slate-400">
            Verses (blank line = next slide):
          </label>
          <textarea
            rows={12}
            value={rawVerses}
            onChange={(e) => setRawVerses(e.target.value)}
            className="w-full rounded-xl bg-slate-800 border border-slate-700 p-3 text-xs text-white leading-relaxed"
          />
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div
            ref={stageRef}
            className={`relative rounded-3xl aspect-video flex flex-col items-center justify-center p-8 sm:p-14 text-center shadow-2xl border border-slate-800 overflow-hidden ${
              blackScreen ? 'bg-black text-black' : activeTheme.bg
            }`}
          >
            {!blackScreen && !clearText && (
              <>
                <div className="absolute top-5 left-6 right-6 flex items-center justify-between text-xs font-bold opacity-70">
                  <span>{chapterTitle}</span>
                  <span>
                    Verse {activeIdx + 1} / {slides.length}
                  </span>
                </div>
                <p
                  style={{ fontSize: `${fontSize}px` }}
                  className="font-bold leading-relaxed whitespace-pre-line max-w-5xl"
                >
                  {slides[activeIdx]}
                </p>
              </>
            )}

            <div className="absolute bottom-5 flex items-center gap-3 opacity-80 hover:opacity-100">
              <button
                type="button"
                disabled={activeIdx <= 0}
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-1.5 rounded-full bg-black/50 text-white text-xs font-bold disabled:opacity-30"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={activeIdx >= slides.length - 1}
                onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
                className="px-4 py-1.5 rounded-full bg-black/50 text-white text-xs font-bold disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
            {slides.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setBlackScreen(false);
                  setClearText(false);
                }}
                className={`text-left p-3 rounded-xl border text-xs transition ${
                  activeIdx === idx
                    ? 'bg-blue-950 border-amber-400 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="line-clamp-2">{s}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
