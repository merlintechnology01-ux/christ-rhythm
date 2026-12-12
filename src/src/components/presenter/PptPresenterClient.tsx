'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const THEMES = [
  { key: 'navy', label: 'Royal Navy', bg: 'bg-gradient-to-br from-[#06295c] via-[#0b1f44] to-slate-950 text-white' },
  { key: 'black', label: 'Pure Black', bg: 'bg-black text-white' },
  { key: 'gold', label: 'Warm Gold', bg: 'bg-gradient-to-br from-amber-950 via-stone-950 to-black text-amber-100' },
  { key: 'blue', label: 'Deep Blue', bg: 'bg-gradient-to-br from-blue-950 via-indigo-950 to-slate-950 text-sky-50' },
  { key: 'light', label: 'Clean White', bg: 'bg-white text-slate-900' },
] as const;

const SAMPLE_SLIDES = `உமது கிருபை பெரியது
என் ஜீவனை விட மேலானது
என் உதடுகள் உம்மைத் துதிக்கும்

பரிசுத்தர் பரிசுத்தர்
சேனைகளின் கர்த்தர்
பூமி எல்லாம் உமது மகிமையால் நிறைந்திருக்கிறது

Amazing grace, how sweet the sound
That saved a wretch like me
I once was lost, but now am found`;

interface SongOption {
  id: number;
  title: string;
  tamilTitle?: string | null;
  lyrics: string;
}

export default function PptPresenterClient({ songs = [] }: { songs?: SongOption[] }) {
  const [title, setTitle] = useState('Worship Presentation');
  const [rawText, setRawText] = useState(SAMPLE_SLIDES);
  const [activeSlide, setActiveSlide] = useState(0);
  const [fontSize, setFontSize] = useState(44);
  const [themeKey, setThemeKey] = useState<string>('navy');
  const [blackScreen, setBlackScreen] = useState(false);
  const [clearText, setClearText] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [search, setSearch] = useState('');
  const stageRef = useRef<HTMLDivElement | null>(null);

  const slides = useMemo(() => {
    const blocks = rawText
      .split(/\n\s*\n+/)
      .map((b) => b.trim())
      .filter(Boolean);
    return blocks.length > 0 ? blocks : ['Welcome to Christ Rhythm Presenter'];
  }, [rawText]);

  useEffect(() => {
    if (activeSlide >= slides.length) setActiveSlide(Math.max(0, slides.length - 1));
  }, [slides.length, activeSlide]);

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
        setActiveSlide((s) => Math.min(slides.length - 1, s + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSlide((s) => Math.max(0, s - 1));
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

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return songs.slice(0, 30);
    return songs
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          (s.tamilTitle || '').toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [songs, search]);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6 space-y-5">
      {/* Top Toolbar */}
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-amber-400">🖥️ PPT Presenter</h1>
          <p className="text-xs text-slate-400">
            Keys: ← / → Next/Prev • F Fullscreen • B Black Screen • C Clear Text
          </p>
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
              blackScreen ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {blackScreen ? '⬛ Screen Off' : '⬛ Black'}
          </button>
          <button
            type="button"
            onClick={() => setClearText((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              clearText ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {clearText ? '🙈 Cleared' : 'Clear Text'}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-4 py-1.5 rounded-lg bg-amber-400 text-[#06295c] hover:bg-amber-300 text-xs font-extrabold"
          >
            {isFullscreen ? '⤫ Exit Fullscreen' : '⛶ Present Fullscreen'}
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Song picker & Slide text editor */}
        <div className="lg:col-span-4 space-y-4">
          {songs.length > 0 && (
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-amber-300 uppercase">Load Song</div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search songs..."
                className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs text-white"
              />
              <div className="max-h-40 overflow-y-auto space-y-1">
                {filteredSongs.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setTitle(s.tamilTitle || s.title);
                      setRawText(s.lyrics || '');
                      setActiveSlide(0);
                    }}
                    className="w-full text-left px-3 py-1.5 rounded-lg bg-slate-800/70 hover:bg-blue-900/60 text-xs truncate"
                  >
                    {s.tamilTitle || s.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Presentation Title"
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
              Slides (separate each slide with a blank line):
            </label>
            <textarea
              rows={9}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 p-3 text-xs text-white leading-relaxed"
            />
          </div>
        </div>

        {/* Right: Projector Stage + Slide Thumbnails */}
        <div className="lg:col-span-8 space-y-4">
          <div
            ref={stageRef}
            className={`relative rounded-3xl aspect-video flex flex-col items-center justify-center p-8 sm:p-14 text-center shadow-2xl border border-slate-800 overflow-hidden transition-colors ${
              blackScreen ? 'bg-black text-black' : activeTheme.bg
            }`}
          >
            {!blackScreen && !clearText && (
              <>
                <div className="absolute top-5 left-6 right-6 flex items-center justify-between text-xs font-bold opacity-60">
                  <span>{title}</span>
                  <span>
                    {activeSlide + 1} / {slides.length}
                  </span>
                </div>
                <p
                  style={{ fontSize: `${fontSize}px` }}
                  className="font-extrabold leading-snug whitespace-pre-line max-w-5xl"
                >
                  {slides[activeSlide]}
                </p>
              </>
            )}

            {/* Quick Nav inside fullscreen */}
            <div className="absolute bottom-5 flex items-center gap-3 opacity-80 hover:opacity-100 transition">
              <button
                type="button"
                disabled={activeSlide <= 0}
                onClick={() => setActiveSlide((s) => Math.max(0, s - 1))}
                className="px-4 py-1.5 rounded-full bg-black/50 text-white text-xs font-bold disabled:opacity-30"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={activeSlide >= slides.length - 1}
                onClick={() => setActiveSlide((s) => Math.min(slides.length - 1, s + 1))}
                className="px-4 py-1.5 rounded-full bg-black/50 text-white text-xs font-bold disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Slide selector strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {slides.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveSlide(idx);
                  setBlackScreen(false);
                  setClearText(false);
                }}
                className={`text-left p-3 rounded-xl border text-xs transition ${
                  activeSlide === idx
                    ? 'bg-blue-950 border-amber-400 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-[10px] font-extrabold text-amber-400 mb-1">
                  Slide {idx + 1}
                </div>
                <div className="line-clamp-2 whitespace-pre-line">{s}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
