'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FEATURED_CATEGORIES,
  FEATURED_TOP_ARTISTS,
  getIconIndex,
} from '@/lib/topArtistsPresets';
import ArtistEmblem from '@/components/artists/ArtistEmblem';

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
    <div className="space-y-10">
      {/* Featured Worship Leaders — Original Christ Rhythm Pill Cards */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-white">Featured Worship Leaders</h2>
            <p className="text-xs text-slate-400">
              Original badge icons — tap any leader to open their lyrics
            </p>
          </div>
          <span className="text-xs font-bold text-[#f5ad42]">
            {FEATURED_TOP_ARTISTS.length} featured
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {FEATURED_TOP_ARTISTS.map((item) => (
            <Link
              key={item.name}
              href={`/songs?q=${encodeURIComponent(item.query)}`}
              className="group flex items-center gap-3 rounded-2xl border border-teal-500/20 bg-gradient-to-br from-[#0b1f2c] to-[#081520] hover:border-[#f5ad42]/70 px-3 py-3 transition shadow-sm"
            >
              <ArtistEmblem
                iconIndex={getIconIndex(item.name)}
                gradient={item.gradient}
                alt={item.name}
                size="md"
                shape="circle"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white group-hover:text-[#f5ad42] leading-snug line-clamp-2 transition">
                  {item.name}
                </p>
                <p className="text-[10px] text-teal-300/70">Lyrics</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Song Categories & Languages — Compact Chips */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-white">Categories &amp; Languages</h2>
        <div className="flex flex-wrap gap-2">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/songs?q=${encodeURIComponent(cat.query)}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-[#0d1f2d]/80 hover:border-[#f5ad42]/70 px-3 py-1.5 transition group"
            >
              <ArtistEmblem
                iconIndex={getIconIndex(cat.name)}
                gradient={cat.gradient}
                alt={cat.name}
                size="sm"
                shape="circle"
              />
              <span className="text-xs font-semibold text-slate-100 group-hover:text-[#f5ad42] transition">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Full Searchable Directory */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white">All Top Artists</h2>
            <p className="text-xs text-slate-400">
              Showing {filtered.length} of {artists.length} worship leaders
            </p>
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search worship leaders..."
            className="w-full sm:max-w-xs rounded-xl border border-slate-700/70 bg-[#0d1f2d]/80 px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#f5ad42]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-1.5">
          {filtered.map((a) => (
            <Link
              key={a.slug}
              href={`/songs?q=${encodeURIComponent(a.name)}`}
              className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-xl border border-transparent hover:border-teal-500/30 hover:bg-[#0d1f2d]/80 transition group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ArtistEmblem
                  iconIndex={getIconIndex(a.slug)}
                  gradient={a.gradient}
                  alt={a.name}
                  size="sm"
                  shape="rounded"
                />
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
                <span className="text-xs font-semibold text-teal-300/80 tabular-nums shrink-0">
                  {a.songCount}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
