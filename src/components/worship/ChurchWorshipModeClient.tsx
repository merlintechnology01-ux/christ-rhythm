'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface WorshipSongItem {
  id: number;
  title: string;
  tamilTitle: string | null;
  slug: string;
  language: string;
  artistName: string;
  lyrics: string;
  chords: string | null;
}

const PLAYLIST_KEY = 'cr_worship_playlist_ids';

function splitSlides(lyrics: string): string[] {
  const cleaned = (lyrics || '').replace(/\r\n/g, '\n').trim();
  if (!cleaned) return ['No lyrics available for this song.'];
  const blocks = cleaned
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);
  return blocks.length > 0 ? blocks : [cleaned];
}

export default function ChurchWorshipModeClient({ songs }: { songs: WorshipSongItem[] }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [playlistIds, setPlaylistIds] = useState<number[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [fontSize, setFontSize] = useState(42);
  const [bgMode, setBgMode] = useState<'dark' | 'navy' | 'light'>('navy');
  const [showChords, setShowChords] = useState(false);
  const [viewMode, setViewMode] = useState<'slides' | 'full'>('slides');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('All');

  // Load saved playlist IDs from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PLAYLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validIds = parsed.filter((id) => songs.some((s) => s.id === id));
          if (validIds.length > 0) {
            setPlaylistIds(validIds);
            return;
          }
        }
      }
    } catch {
      // ignore storage errors
    }
    // Default to first 5 real songs from DB
    setPlaylistIds(songs.slice(0, 5).map((s) => s.id));
  }, [songs]);

  useEffect(() => {
    if (playlistIds.length === 0) return;
    try {
      localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlistIds));
    } catch {
      // ignore storage errors
    }
  }, [playlistIds]);

  const playlistSongs = useMemo(() => {
    const map = new Map(songs.map((s) => [s.id, s]));
    return playlistIds.map((id) => map.get(id)).filter(Boolean) as WorshipSongItem[];
  }, [songs, playlistIds]);

  const activeSong = playlistSongs[activeIndex] || playlistSongs[0] || songs[0] || null;
  const slides = useMemo(() => (activeSong ? splitSlides(activeSong.lyrics) : []), [activeSong]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const s of songs) {
      if (s.language) set.add(s.language);
    }
    return ['All', ...Array.from(set).sort()];
  }, [songs]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return songs.filter((s) => {
      if (langFilter !== 'All' && s.language !== langFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        (s.tamilTitle || '').toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q)
      );
    });
  }, [songs, search, langFilter]);

  const nextSong = useCallback(() => {
    if (playlistSongs.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % playlistSongs.length);
    setSlideIndex(0);
  }, [playlistSongs.length]);

  const prevSong = useCallback(() => {
    if (playlistSongs.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + playlistSongs.length) % playlistSongs.length);
    setSlideIndex(0);
  }, [playlistSongs.length]);

  const nextSlide = useCallback(() => {
    if (viewMode === 'full') {
      nextSong();
      return;
    }
    setSlideIndex((prev) => (prev + 1 < slides.length ? prev + 1 : prev));
  }, [viewMode, slides.length, nextSong]);

  const prevSlide = useCallback(() => {
    if (viewMode === 'full') {
      prevSong();
      return;
    }
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, [viewMode, prevSong]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // fullscreen blocked by browser
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'ArrowDown' || e.key === ']') {
        e.preventDefault();
        nextSong();
      } else if (e.key === 'ArrowUp' || e.key === '[') {
        e.preventDefault();
        prevSong();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'c') {
        setShowChords((v) => !v);
      } else if (e.key.toLowerCase() === 't') {
        setBgMode((m) => (m === 'navy' ? 'dark' : m === 'dark' ? 'light' : 'navy'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextSlide, prevSlide, nextSong, prevSong, toggleFullscreen]);

  const addToPlaylist = (id: number) => {
    if (!playlistIds.includes(id)) {
      const next = [...playlistIds, id];
      setPlaylistIds(next);
      setActiveIndex(next.length - 1);
      setSlideIndex(0);
    } else {
      const idx = playlistIds.indexOf(id);
      if (idx >= 0) {
        setActiveIndex(idx);
        setSlideIndex(0);
      }
    }
  };

  const removeFromPlaylist = (id: number) => {
    const next = playlistIds.filter((x) => x !== id);
    setPlaylistIds(next);
    if (activeIndex >= next.length) {
      setActiveIndex(Math.max(0, next.length - 1));
    }
    setSlideIndex(0);
  };

  const stageTheme =
    bgMode === 'light'
      ? { background: '#f8fafc', color: '#071930', sub: '#475569', border: '#cbd5e1', badgeBg: '#0b2444', badgeText: '#f5ad42' }
      : bgMode === 'dark'
      ? { background: '#000000', color: '#ffffff', sub: '#cbd5e1', border: '#27272a', badgeBg: '#f5ad42', badgeText: '#000000' }
      : { background: 'linear-gradient(145deg, #071930 0%, #241442 60%, #071930 100%)', color: '#ffffff', sub: '#fde68a', border: 'rgba(245,173,66,0.35)', badgeBg: '#f5ad42', badgeText: '#071930' };

  return (
    <div ref={stageRef} className="min-h-screen flex flex-col" style={{ background: stageTheme.background, color: stageTheme.color }}>
      {/* Top Projector Control Bar */}
      <div
        className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 shrink-0"
        style={{ backgroundColor: bgMode === 'light' ? '#ffffff' : 'rgba(7, 25, 48, 0.92)', borderColor: stageTheme.border }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="text-xs font-extrabold px-3 py-1.5 rounded-full border shrink-0" style={{ borderColor: stageTheme.border }}>
            ← Home
          </Link>
          <div className="min-w-0">
            <p className="text-sm font-black truncate">{activeSong ? activeSong.title : 'Church Worship Mode'}</p>
            <p className="text-[11px] truncate opacity-80">
              {activeSong ? `${activeSong.artistName} · ${activeSong.language}` : 'Add songs to begin'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(20, s - 4))}
            className="px-2.5 py-1.5 rounded-lg text-xs font-black border cursor-pointer"
            style={{ borderColor: stageTheme.border }}
          >
            A-
          </button>
          <span className="text-xs font-bold px-1">{fontSize}px</span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(84, s + 4))}
            className="px-2.5 py-1.5 rounded-lg text-xs font-black border cursor-pointer"
            style={{ borderColor: stageTheme.border }}
          >
            A+
          </button>

          <button
            type="button"
            onClick={() => setBgMode((m) => (m === 'navy' ? 'dark' : m === 'dark' ? 'light' : 'navy'))}
            className="px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer"
            style={{ borderColor: stageTheme.border }}
          >
            {bgMode === 'navy' ? 'Navy' : bgMode === 'dark' ? 'Black' : 'Light'}
          </button>

          <button
            type="button"
            onClick={() => setViewMode((v) => (v === 'slides' ? 'full' : 'slides'))}
            className="px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer"
            style={{ borderColor: stageTheme.border }}
          >
            {viewMode === 'slides' ? 'Slides' : 'Full Scroll'}
          </button>

          {activeSong?.chords && (
            <button
              type="button"
              onClick={() => setShowChords((c) => !c)}
              className="px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer"
              style={
                showChords
                  ? { backgroundColor: '#f5ad42', color: '#071930' }
                  : { border: `1px solid ${stageTheme.border}` }
              }
            >
              Chords
            </button>
          )}

          {!isFullscreen && (
            <button
              type="button"
              onClick={() => setPanelOpen((p) => !p)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer"
              style={{ borderColor: stageTheme.border }}
            >
              {panelOpen ? 'Hide List' : 'Playlist'}
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer"
            style={{ backgroundColor: '#f5ad42', color: '#071930' }}
          >
            {isFullscreen ? 'Exit Full' : 'Full Screen'}
          </button>
        </div>
      </div>

      {/* Body: Stage + Playlist Drawer */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Projector Lyrics Stage */}
        <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 min-h-[60vh]">
          <div className="flex-1 flex flex-col items-center justify-center text-center max-w-5xl mx-auto w-full">
            {activeSong ? (
              <>
                {viewMode === 'slides' ? (
                  <pre
                    className="whitespace-pre-wrap font-bold leading-snug tracking-tight"
                    style={{ fontSize: `${fontSize}px`, fontFamily: 'inherit' }}
                  >
                    {slides[slideIndex] || slides[0]}
                  </pre>
                ) : (
                  <pre
                    className="whitespace-pre-wrap font-bold leading-relaxed text-left w-full"
                    style={{ fontSize: `${Math.max(18, fontSize - 14)}px`, fontFamily: 'inherit' }}
                  >
                    {activeSong.lyrics}
                  </pre>
                )}

                {showChords && activeSong.chords && (
                  <div
                    className="mt-6 w-full max-w-3xl text-left rounded-2xl p-4 border"
                    style={{ borderColor: stageTheme.border, backgroundColor: bgMode === 'light' ? '#fef3c7' : 'rgba(245,173,66,0.12)' }}
                  >
                    <p className="text-xs font-black uppercase tracking-wider mb-1" style={{ color: '#f5ad42' }}>
                      Chords
                    </p>
                    <pre className="whitespace-pre-wrap text-sm sm:text-base font-mono leading-relaxed">
                      {activeSong.chords}
                    </pre>
                  </div>
                )}
              </>
            ) : (
              <p className="text-lg font-bold opacity-80">Select songs from the playlist panel to start worship.</p>
            )}
          </div>

          {/* Bottom Navigation Controls */}
          <div className="mt-8 pt-4 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: stageTheme.border }}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSong}
                className="px-4 py-2 rounded-full text-xs font-extrabold border cursor-pointer"
                style={{ borderColor: stageTheme.border }}
              >
                ↑ Prev Song
              </button>
              <button
                type="button"
                onClick={nextSong}
                className="px-4 py-2 rounded-full text-xs font-extrabold border cursor-pointer"
                style={{ borderColor: stageTheme.border }}
              >
                ↓ Next Song
              </button>
            </div>

            {viewMode === 'slides' && slides.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  disabled={slideIndex === 0}
                  className="px-4 py-2 rounded-full text-xs font-extrabold border cursor-pointer disabled:opacity-40"
                  style={{ borderColor: stageTheme.border }}
                >
                  ← Prev Slide
                </button>
                <span className="text-xs font-black px-2">
                  {slideIndex + 1} / {slides.length}
                </span>
                <button
                  type="button"
                  onClick={nextSlide}
                  disabled={slideIndex >= slides.length - 1}
                  className="px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer disabled:opacity-40"
                  style={{ backgroundColor: '#f5ad42', color: '#071930' }}
                >
                  Next Slide →
                </button>
              </div>
            )}

            <p className="hidden md:block text-[11px] opacity-70">
              Keys: ←/→ Slide · ↑/↓ Song · F Fullscreen · C Chords · T Theme
            </p>
          </div>
        </div>

        {/* Playlist & Song Library Side Panel */}
        {!isFullscreen && panelOpen && (
          <aside
            className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l p-4 flex flex-col gap-4 shrink-0"
            style={{ backgroundColor: bgMode === 'light' ? '#ffffff' : 'rgba(7, 25, 48, 0.85)', borderColor: stageTheme.border }}
          >
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider mb-2" style={{ color: '#f5ad42' }}>
                Worship Playlist ({playlistSongs.length})
              </h2>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {playlistSongs.map((s, idx) => {
                  const isCurr = activeSong?.id === s.id;
                  return (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs"
                      style={{
                        borderColor: isCurr ? '#f5ad42' : stageTheme.border,
                        backgroundColor: isCurr ? 'rgba(245,173,66,0.18)' : 'transparent',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => { setActiveIndex(idx); setSlideIndex(0); }}
                        className="flex-1 text-left min-w-0 font-bold truncate cursor-pointer"
                      >
                        {idx + 1}. {s.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromPlaylist(s.id)}
                        className="opacity-70 hover:opacity-100 font-black px-1 cursor-pointer"
                        aria-label="Remove song"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
              <h3 className="text-xs font-black uppercase tracking-wider mb-2 opacity-80">
                Add from Library ({filteredCatalog.length})
              </h3>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search songs..."
                className="w-full px-3 py-2 rounded-xl border text-xs mb-2 focus:outline-none"
                style={{ backgroundColor: '#ffffff', color: '#0f172a', borderColor: '#cbd5e1' }}
              />
              <select
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border text-xs mb-2 focus:outline-none"
                style={{ backgroundColor: '#ffffff', color: '#0f172a', borderColor: '#cbd5e1' }}
              >
                {languages.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <div className="space-y-1.5 overflow-y-auto max-h-64 pr-1">
                {filteredCatalog.slice(0, 80).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => addToPlaylist(s.id)}
                    className="w-full text-left px-2.5 py-2 rounded-xl border text-xs hover:brightness-110 transition cursor-pointer flex items-center justify-between gap-2"
                    style={{ borderColor: stageTheme.border }}
                  >
                    <span className="truncate font-semibold">{s.title}</span>
                    <span className="text-[10px] font-black shrink-0" style={{ color: '#f5ad42' }}>
                      {playlistIds.includes(s.id) ? 'Open' : '+ Add'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
