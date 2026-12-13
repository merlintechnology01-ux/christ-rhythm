'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { getBadgeLetter } from '@/lib/topArtistsPresets';

export type PublicArtistRow = {
  name: string;
  slug: string;
  tamilName?: string;
  gradient: string;
  songCount: number;
};

export default function ArtistsDirectoryClient({
  artists,
}: {
  artists: PublicArtistRow[];
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return artists;
    return artists.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.tamilName && a.tamilName.toLowerCase().includes(q))
    );
  }, [artists, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search worship leaders..."
          className="w-full sm:max-w-sm rounded-xl border border-slate-700/70 bg-[#0d1f2d]/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#f5ad42]"
        />
        <p className="text-xs font-semibold text-slate-400">
          Showing {filtered.length} of {artists.length} artists
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6">
        {filtered.map((a) => (
          <Link
            key={a.slug}
            href={`/songs?q=${encodeURIComponent(a.name)}`}
            className="flex items-center justify-between gap-3 py-3 px-2 border-b border-slate-700/40 hover:bg-slate-800/40 rounded-lg transition group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-white text-sm font-extrabold shadow-sm"
                style={{ background: a.gradient }}
              >
                {getBadgeLetter(a.name)}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white group-hover:text-[#f5ad42] truncate transition">
                  {a.name}
                </p>
                {a.tamilName ? (
                  <p className="text-xs text-slate-400 truncate">{a.tamilName}</p>
                ) : null}
              </div>
            </div>
            {a.songCount > 0 ? (
              <span className="text-xs font-medium text-slate-400 tabular-nums shrink-0">
                {a.songCount}
              </span>
            ) : null}
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-slate-400 py-8 text-center">
          No artists matched &ldquo;{query}&rdquo;.
        </p>
      ) : null}
    </div>
  );
}
