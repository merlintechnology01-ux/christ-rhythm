'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface SongItem {
  id: number;
  title: string;
  tamilTitle?: string | null;
  slug: string;
  lyrics?: string;
  views?: number;
  createdAt?: string;
  lastViewedAt?: string | null;
  artist?: { name: string } | null;
  section?: string | null;
}

const THUMB_STYLES = [
  { bg: 'linear-gradient(135deg, #d97706 0%, #f59e0b 55%, #b45309 100%)', text: '#ffffff', border: 'rgba(245,158,11,0.55)' },
  { bg: 'linear-gradient(135deg, #be123c 0%, #e11d48 55%, #881337 100%)', text: '#ffffff', border: 'rgba(244,63,94,0.55)' },
  { bg: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #1e3a8a 100%)', text: '#ffffff', border: 'rgba(59,130,246,0.55)' },
  { bg: 'linear-gradient(135deg, #047857 0%, #059669 55%, #065f46 100%)', text: '#ffffff', border: 'rgba(16,185,129,0.55)' },
  { bg: 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 55%, #4c1d95 100%)', text: '#ffffff', border: 'rgba(139,92,246,0.55)' },
  { bg: 'linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #115e59 100%)', text: '#ffffff', border: 'rgba(20,184,166,0.55)' },
];

function getFirstLines(text: string, maxLines = 4): string {
  return (text || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join('\n');
}

function SongColumn({
  title,
  songs,
  viewAllHref,
  offset = 0,
}: {
  title: string;
  songs: SongItem[];
  viewAllHref: string;
  offset?: number;
}) {
  return (
    <div className="flex flex-col space-y-4">
      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
        {title}
      </h2>

      <div className="space-y-3 flex-1">
        {songs.map((song, idx) => {
          const thumb = THUMB_STYLES[(idx + offset) % THUMB_STYLES.length];
          const thumbLines = getFirstLines(song.tamilTitle || song.lyrics || song.title, 4);

          return (
            <Link
              key={`${title}-${song.id}`}
              href={`/song/${song.slug}`}
              className="group flex items-center gap-4 rounded-2xl bg-[#161b22] border border-slate-800 hover:border-[#f5ad42] p-3 shadow-sm transition"
            >
              <div
                data-keep-dark="true"
                className="w-20 h-20 rounded-xl shrink-0 p-2 flex items-center justify-center text-center shadow-md overflow-hidden"
                style={{
                  background: thumb.bg,
                  border: `1px solid ${thumb.border}`,
                  color: thumb.text,
                }}
              >
                <p
                  className="text-[10px] font-extrabold leading-snug whitespace-pre-line line-clamp-4"
                  style={{ color: thumb.text }}
                >
                  {thumbLines}
                </p>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="text-sm font-extrabold text-white group-hover:text-[#f5ad42] line-clamp-1 transition">
                  {song.title}
                </h3>
                {song.tamilTitle && (
                  <p className="text-xs font-semibold text-slate-300 line-clamp-1">
                    {song.tamilTitle}
                  </p>
                )}
                <p className="text-[11px] font-medium text-slate-400 line-clamp-1">
                  {song.artist?.name || 'Christ Rhythm'}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* View All at bottom of each column */}
      <div className="flex justify-end pt-1">
        <Link
          href={viewAllHref}
          className="text-xs sm:text-sm font-bold text-blue-600 hover:underline whitespace-nowrap"
        >
          View All →
        </Link>
      </div>
    </div>
  );
}

export default function HomePopularTrendingRows({ fallbackSongs = [] }: { fallbackSongs?: SongItem[] }) {
  const [allSongs, setAllSongs] = useState<SongItem[]>(fallbackSongs);

  useEffect(() => {
    fetch('/api/songs', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.songs) ? data.songs : [];
        if (list.length > 0) setAllSongs(list);
      })
      .catch(() => {});
  }, []);

  if (allSongs.length === 0) return null;

  const popularSongs = [...allSongs]
    .sort((a, b) => Number(b.views || 0) - Number(a.views || 0))
    .slice(0, 6);

  const trendingTagged = allSongs.filter((s) =>
    (s.section || '').toLowerCase().includes('trending')
  );
  const trendingSongs =
    trendingTagged.length >= 3
      ? trendingTagged.slice(0, 6)
      : [...allSongs]
          .sort((a, b) => {
            const ta = a.lastViewedAt ? new Date(a.lastViewedAt).getTime() : 0;
            const tb = b.lastViewedAt ? new Date(b.lastViewedAt).getTime() : 0;
            if (tb !== ta) return tb - ta;
            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
          })
          .slice(0, 6);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x md:divide-slate-300/70 gap-8 md:gap-0">
      <div className="md:pr-8">
        <SongColumn
          title="Popular Songs"
          songs={popularSongs}
          viewAllHref="/songs"
          offset={0}
        />
      </div>

      <div className="border-t border-slate-300/70 pt-8 md:border-t-0 md:pt-0 md:pl-8">
        <SongColumn
          title="Trending Songs"
          songs={trendingSongs}
          viewAllHref="/songs?section=Trending"
          offset={3}
        />
      </div>
    </div>
  );
}
