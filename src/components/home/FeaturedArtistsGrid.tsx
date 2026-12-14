'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ArtistEmblem from '@/components/artists/ArtistEmblem';

type StoredArtist = {
  id: string;
  name: string;
  slug: string;
  tamilName?: string;
  songCount?: number;
  gradient?: string;
  iconIndex?: number;
  imageUrl?: string;
  featured?: boolean;
  status?: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_top_artists_v2';
const MAX_VISIBLE = 16; // 2 columns x 8 rows

const DEFAULT_GRADIENTS = [
  'linear-gradient(135deg,#7c3aed,#4c1d95)',
  'linear-gradient(135deg,#0f766e,#115e59)',
  'linear-gradient(135deg,#1d4ed8,#1e3a8a)',
  'linear-gradient(135deg,#be123c,#881337)',
  'linear-gradient(135deg,#b45309,#78350f)',
  'linear-gradient(135deg,#047857,#064e3b)',
];

export default function FeaturedArtistsGrid(_props: { artists?: any[] }) {
  const [selected, setSelected] = useState<StoredArtist[]>([]);

  useEffect(() => {
    const loadSelected = () => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setSelected([]);
          return;
        }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Show ONLY artists selected as Featured & PUBLISHED in Admin -> Artists
          const onlySelected = (parsed as StoredArtist[]).filter(
            (a) => a && a.name && a.featured === true && a.status === 'PUBLISHED'
          );
          setSelected(onlySelected.slice(0, MAX_VISIBLE));
        } else {
          setSelected([]);
        }
      } catch {
        setSelected([]);
      }
    };

    loadSelected();
    window.addEventListener('storage', loadSelected);
    window.addEventListener('focus', loadSelected);
    return () => {
      window.removeEventListener('storage', loadSelected);
      window.removeEventListener('focus', loadSelected);
    };
  }, []);

  if (selected.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
          Top Artists
        </h2>
      </div>

      {/* Classic small horizontal rows: 2 columns x 8 rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {selected.map((artist, idx) => {
          const slug =
            artist.slug ||
            artist.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const grad = artist.gradient || DEFAULT_GRADIENTS[idx % DEFAULT_GRADIENTS.length];
          return (
            <Link
              key={artist.id || slug}
              href={`/songs?q=${encodeURIComponent(artist.name)}`}
              className="flex items-center gap-3 rounded-xl bg-white border border-slate-200 hover:border-[#f5ad42] px-3 py-2 shadow-sm transition group"
            >
              <ArtistEmblem
                gradient={grad}
                iconIndex={typeof artist.iconIndex === 'number' ? artist.iconIndex : idx}
                imageUrl={artist.imageUrl}
                alt={artist.name}
                size="sm"
                shape="circle"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#b45309] line-clamp-1 leading-snug">
                  {artist.name}
                </div>
                {artist.tamilName && (
                  <div className="text-[11px] text-slate-500 line-clamp-1">
                    {artist.tamilName}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* View All button at the bottom */}
      <div className="flex justify-end pt-1">
        <Link
          href="/artists"
          className="text-xs sm:text-sm font-bold text-blue-600 hover:underline whitespace-nowrap"
        >
          View All →
        </Link>
      </div>
    </section>
  );
}
