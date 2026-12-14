'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface SongRowItem {
  id: number;
  title: string;
  tamilTitle?: string | null;
  slug: string;
  lyrics?: string;
  language?: string | null;
  artist?: { name: string } | null;
  category?: { name: string } | null;
}

const LANGUAGES = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi', 'Kannada'];

const CARD_GRADIENTS = [
  'linear-gradient(135deg, #d97706 0%, #f59e0b 55%, #b45309 100%)',
  'linear-gradient(135deg, #be123c 0%, #e11d48 55%, #881337 100%)',
  'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #1e3a8a 100%)',
  'linear-gradient(135deg, #047857 0%, #059669 55%, #065f46 100%)',
  'linear-gradient(135deg, #6d28d9 0%, #7c3aed 55%, #4c1d95 100%)',
  'linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #115e59 100%)',
];

function getPreviewLines(text: string, maxLines = 3): string {
  return (text || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join('\n');
}

export default function LanguageSongRows() {
  const [songs, setSongs] = useState<SongRowItem[]>([]);

  useEffect(() => {
    fetch('/api/songs', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.songs) ? data.songs : [];
        setSongs(list);
      })
      .catch(() => {});
  }, []);

  if (songs.length === 0) return null;

  return (
    <div className="space-y-8 pt-6 border-t border-slate-200/60">
      {LANGUAGES.map((lang, langIdx) => {
        const langSongs = songs
          .filter((s) => (s.language || '').trim().toLowerCase() === lang.toLowerCase())
          .slice(0, 4);

        if (langSongs.length === 0) return null;

        return (
          <div key={lang} className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {lang}
              </h3>
              <Link
                href={`/songs?language=${encodeURIComponent(lang)}`}
                className="text-xs sm:text-sm font-bold text-emerald-600 hover:text-emerald-700 hover:underline whitespace-nowrap"
              >
                see all
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {langSongs.map((song, idx) => {
                const bg = CARD_GRADIENTS[(langIdx + idx) % CARD_GRADIENTS.length];
                const preview = getPreviewLines(song.tamilTitle || song.lyrics || song.title, 3);
                return (
                  <Link
                    key={song.id}
                    href={`/song/${song.slug}`}
                    className="group flex flex-col rounded-2xl bg-white border border-slate-200 hover:border-[#f5ad42] p-3 shadow-sm hover:shadow-md transition"
                  >
                    <div
                      data-keep-dark="true"
                      style={{ background: bg, color: '#ffffff' }}
                      className="h-28 rounded-xl p-3 flex items-center justify-center text-center overflow-hidden mb-3 shadow-sm"
                    >
                      <p
                        style={{ color: '#ffffff' }}
                        className="text-xs font-extrabold leading-snug whitespace-pre-line line-clamp-3"
                      >
                        {preview}
                      </p>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-700 line-clamp-1">
                      {song.title}
                    </h4>
                    <p className="text-[11px] font-medium text-slate-500 line-clamp-1 mt-0.5">
                      {song.artist?.name || 'Christ Rhythm'}
                    </p>
                    <div className="mt-auto pt-2.5 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-500">
                        {song.category?.name || lang}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md border border-emerald-600 text-emerald-700 font-bold group-hover:bg-emerald-600 group-hover:text-white transition">
                        OPEN
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
