'use client';

import { useEffect, useMemo, useState } from 'react';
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

type StoredArtist = {
  id: string;
  name: string;
  slug: string;
  tamilName?: string;
  songCount: number;
  gradient: string;
  iconIndex: number;
  imageUrl?: string;
  featured: boolean;
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_top_artists_v2';
const MAX_FEATURED = 18; // 6 per row x 3 rows

export default function ArtistsDirectoryClient({
  artists,
}: {
  artists: PublicArtistRow[];
}) {
  const [synced, setSynced] = useState<StoredArtist[] | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredArtist[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSynced(parsed);
        }
      }
    } catch {
      // fallback to server defaults
    }
  }, []);

  const dbCountMap = useMemo(
    () => new Map(artists.map((a) => [a.slug.toLowerCase(), a.songCount])),
    [artists]
  );

  const visibleAll = useMemo(() => {
    if (synced) {
      return synced
        .filter((it) => it.status === 'PUBLISHED')
        .map((it) => ({
          name: it.name,
          slug: it.slug,
          tamilName: it.tamilName,
          gradient: it.gradient,
          iconIndex: it.iconIndex,
          imageUrl: it.imageUrl || '',
          songCount: dbCountMap.get(it.slug.toLowerCase()) ?? it.songCount ?? 0,
          featured: it.featured,
        }));
    }
    const featNames = new Set(FEATURED_TOP_ARTISTS.map((f) => f.name.toLowerCase()));
    return artists.map((a) => ({
      name: a.name,
      slug: a.slug,
      tamilName: a.tamilName,
      gradient: a.gradient,
      iconIndex: getIconIndex(a.slug),
      imageUrl: '',
      songCount: a.songCount,
      featured: featNames.has(a.name.toLowerCase()),
    }));
  }, [synced, artists, dbCountMap]);

  const featuredList = useMemo(
    () => visibleAll.filter((it) => it.featured).slice(0, MAX_FEATURED),
    [visibleAll]
  );

  return (
    <div className="space-y-8">
      {/* Featured Worship Leaders — 6 per row x 3 rows */}
      {featuredList.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-white">Featured Worship Leaders</h2>
              <p className="text-xs text-slate-400">
                Tap any leader to open their lyrics
              </p>
            </div>
            <span className="text-xs font-bold text-[#f5ad42]">
              {featuredList.length} artists
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {featuredList.map((item) => (
              <Link
                key={item.slug}
                href={`/songs?q=${encodeURIComponent(item.name)}`}
                data-keep-dark="true"
                className="group flex flex-col items-center text-center gap-1.5 rounded-2xl border border-teal-500/20 bg-gradient-to-br from-[#0b1f2c] to-[#081520] hover:border-[#f5ad42]/70 px-2.5 py-3 transition shadow-sm"
              >
                <ArtistEmblem
                  iconIndex={item.iconIndex}
                  gradient={item.gradient}
                  imageUrl={item.imageUrl}
                  alt={item.name}
                  size="md"
                  shape="circle"
                />
                <div className="min-w-0 w-full">
                  <p className="text-xs font-bold text-white group-hover:text-[#f5ad42] leading-tight line-clamp-1 transition">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-teal-300/70 mt-0.5">
                    {item.tamilName || 'Lyrics'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Categories & Languages */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-white">Categories &amp; Languages</h2>
        <div className="flex flex-wrap gap-2">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/songs?q=${encodeURIComponent(cat.query)}`}
              data-keep-dark="true"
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
    </div>
  );
}
