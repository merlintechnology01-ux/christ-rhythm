'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export interface YouTubeSongItem {
  id: number;
  title: string;
  tamilTitle: string | null;
  slug: string;
  language: string;
  artistName: string;
  youtubeId: string | null;
}

const LANGUAGES = [
  'All',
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
];

const LANG_NATIVE: Record<string, string> = {
  All: 'All Languages',
  Tamil: 'தமிழ்',
  English: 'English',
  Telugu: 'తెలుగు',
  Malayalam: 'മലയാളം',
  Hindi: 'हिन्दी',
  Kannada: 'ಕನ್ನಡ',
  Bengali: 'বাংলা',
  Marathi: 'मराठी',
  Odia: 'ଓଡ଼ିଆ',
  Assamese: 'অসমীয়া',
};

export default function YouTubePlayerClient({ songs }: { songs: YouTubeSongItem[] }) {
  const [selectedLang, setSelectedLang] = useState('All');
  const [query, setQuery] = useState('');

  const firstWithVideo = songs.find((s) => Boolean(s.youtubeId)) || songs[0] || null;
  const [activeId, setActiveId] = useState<number | null>(firstWithVideo ? firstWithVideo.id : null);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((s) => {
      const langOk = selectedLang === 'All' || (s.language || '').toLowerCase() === selectedLang.toLowerCase();
      if (!langOk) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        (s.tamilTitle || '').toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q)
      );
    });
  }, [songs, selectedLang, query]);

  const activeSong = useMemo(() => {
    const found = songs.find((s) => s.id === activeId);
    return found || filteredSongs[0] || null;
  }, [songs, activeId, filteredSongs]);

  const relatedSongs = useMemo(() => {
    if (!activeSong) return [];
    return songs
      .filter((s) => s.id !== activeSong.id && s.language.toLowerCase() === activeSong.language.toLowerCase())
      .sort((a, b) => Number(Boolean(b.youtubeId)) - Number(Boolean(a.youtubeId)))
      .slice(0, 6);
  }, [songs, activeSong]);

  const videoCount = songs.filter((s) => Boolean(s.youtubeId)).length;

  const shareOnWhatsApp = (song: YouTubeSongItem) => {
    const songUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/song/${song.slug}`
      : `https://christ-rhythm.vercel.app/song/${song.slug}`;
    const ytPart = song.youtubeId ? `\nYouTube: https://www.youtube.com/watch?v=${song.youtubeId}` : '';
    const text = `Worship Song on Christ Rhythm\n*${song.title}* — ${song.artistName} (${song.language})${ytPart}\nLyrics: ${songUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="cr-card border rounded-3xl p-5 sm:p-6 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="cr-heading text-2xl sm:text-3xl font-black" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
              Official YouTube Worship Player
            </h1>
            <p className="cr-subtext text-xs sm:text-sm mt-1">
              Streams official videos via the YouTube IFrame Player across 10 languages · {videoCount} linked videos · {songs.length} total songs
            </p>
          </div>
          <div className="w-full md:w-80">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search song title or artist..."
              className="w-full px-4 py-2.5 rounded-full border text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => {
            const isActive = selectedLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer"
                style={
                  isActive
                    ? { backgroundColor: '#f5ad42', borderColor: '#d98c1f', color: '#071930' }
                    : { backgroundColor: 'rgba(11, 36, 68, 0.06)', borderColor: '#cbd5e1', color: '#334155' }
                }
              >
                {LANG_NATIVE[lang] || lang}
                {lang !== 'All' && lang !== 'English' ? ` · ${lang}` : ''}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div
            className="rounded-3xl overflow-hidden border shadow-lg"
            style={{ background: 'linear-gradient(145deg, #071930 0%, #2a184a 60%, #0b2444 100%)', borderColor: 'rgba(245, 173, 66, 0.35)' }}
          >
            <div className="relative w-full" style={{ aspectRatio: '16 / 9', backgroundColor: '#050d1a' }}>
              {activeSong?.youtubeId ? (
                <iframe
                  key={activeSong.youtubeId}
                  src={`https://www.youtube.com/embed/${activeSong.youtubeId}?rel=0&modestbranding=1`}
                  title={`${activeSong.title} - ${activeSong.artistName}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                  className="absolute inset-0 w-full h-full border-0"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black mb-3"
                    style={{ backgroundColor: 'rgba(245, 173, 66, 0.16)', color: '#f5ad42' }}
                  >
                    ▶
                  </div>
                  <h2 className="text-lg font-extrabold" style={{ color: '#ffffff' }}>
                    {activeSong ? activeSong.title : 'Select a Worship Song'}
                  </h2>
                  <p className="text-xs sm:text-sm max-w-md mt-2 leading-relaxed" style={{ color: '#cbd5e1' }}>
                    No official YouTube video ID is linked to this song yet. To respect copyright and video owner policies, we never invent IDs or host copyrighted audio.
                  </p>
                  {activeSong && (
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${activeSong.title} ${activeSong.artistName} Christian worship song`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold transition hover:brightness-105"
                      style={{ backgroundColor: '#f5ad42', color: '#071930' }}
                    >
                      Find Official Video on YouTube →
                    </a>
                  )}
                </div>
              )}
            </div>

            {activeSong && (
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1.5"
                    style={{ backgroundColor: 'rgba(245, 173, 66, 0.2)', color: '#fde68a' }}
                  >
                    {activeSong.language}
                  </span>
                  <h2 className="text-xl font-black truncate" style={{ color: '#ffffff' }}>
                    {activeSong.title}
                  </h2>
                  <p className="text-sm mt-0.5 truncate" style={{ color: '#cbd5e1' }}>
                    {activeSong.artistName}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => shareOnWhatsApp(activeSong)}
                    className="px-4 py-2 rounded-full text-xs font-extrabold transition hover:brightness-105 cursor-pointer"
                    style={{ backgroundColor: '#16a34a', color: '#ffffff' }}
                  >
                    Share on WhatsApp
                  </button>
                  <Link
                    href={`/song/${activeSong.slug}`}
                    className="px-4 py-2 rounded-full text-xs font-extrabold transition hover:brightness-105"
                    style={{ backgroundColor: '#f5ad42', color: '#071930' }}
                  >
                    View Lyrics →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="cr-card border rounded-2xl p-4 text-xs leading-relaxed">
            <p className="cr-heading font-extrabold mb-1">Copyright &amp; Official Embedding Policy</p>
            <p className="cr-subtext">
              Videos stream directly from YouTube&apos;s official IFrame Player. Christ Rhythm never downloads MP3s, never extracts audio, and never hosts copyrighted media files on its server. Playback respects each video owner&apos;s embed and region settings.
            </p>
          </div>

          {relatedSongs.length > 0 && (
            <div className="cr-card border rounded-3xl p-5 shadow-sm">
              <h3 className="cr-heading text-lg font-extrabold mb-3">
                Related {activeSong?.language} Songs
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {relatedSongs.map((rs) => (
                  <button
                    key={rs.id}
                    type="button"
                    onClick={() => setActiveId(rs.id)}
                    className="cr-song-row text-left p-3 rounded-xl border flex items-center justify-between gap-2 transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="cr-heading text-sm font-bold truncate">{rs.title}</p>
                      <p className="cr-subtext text-xs truncate">{rs.artistName}</p>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                      style={
                        rs.youtubeId
                          ? { backgroundColor: '#fee2e2', color: '#b91c1c' }
                          : { backgroundColor: '#e2e8f0', color: '#475569' }
                      }
                    >
                      {rs.youtubeId ? 'Video' : 'Lyrics'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="cr-card border rounded-3xl p-5 shadow-sm h-fit max-h-[680px] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="cr-heading text-base font-extrabold">
              Song List ({filteredSongs.length})
            </h3>
            {selectedLang !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedLang('All')}
                className="text-xs font-bold hover:underline cursor-pointer"
                style={{ color: '#b45309' }}
              >
                Show All
              </button>
            )}
          </div>
          <div className="space-y-2 overflow-y-auto pr-1">
            {filteredSongs.length === 0 ? (
              <p className="cr-subtext text-xs py-8 text-center">No matching songs found.</p>
            ) : (
              filteredSongs.slice(0, 100).map((song) => {
                const isSelected = activeSong?.id === song.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => setActiveId(song.id)}
                    className="w-full text-left p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2"
                    style={
                      isSelected
                        ? { backgroundColor: 'rgba(245, 173, 66, 0.16)', borderColor: '#f5ad42' }
                        : { borderColor: 'rgba(148, 163, 184, 0.3)' }
                    }
                  >
                    <div className="min-w-0">
                      <p className="cr-heading text-sm font-bold truncate">{song.title}</p>
                      <p className="cr-subtext text-[11px] truncate">
                        {song.artistName} · {song.language}
                      </p>
                    </div>
                    <span
                      className="text-[10px] font-black px-2 py-0.5 rounded-full shrink-0"
                      style={
                        song.youtubeId
                          ? { backgroundColor: '#dc2626', color: '#ffffff' }
                          : { backgroundColor: '#e2e8f0', color: '#475569' }
                      }
                    >
                      {song.youtubeId ? '▶ YT' : 'No ID'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
