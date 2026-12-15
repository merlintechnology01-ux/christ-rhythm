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
const MAX_VISIBLE = 8; // 1 single row x 8 artists

const DEFAULT_GRADIENTS = [
  'linear-gradient(135deg,#7c3aed,#4c1d95)',
  'linear-gradient(135deg,#0f766e,#115e59)',
  'linear-gradient(135deg,#1d4ed8,#1e3a8a)',
  'linear-gradient(135deg,#be123c,#881337)',
  'linear-gradient(135deg,#b45309,#78350f)',
  'linear-gradient(135deg,#047857,#064e3b)',
  'linear-gradient(135deg,#4338ca,#312e81)',
  'linear-gradient(135deg,#0369a1,#0c4a6e)',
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
    <section className="w-full py-5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
          Top Artists
        </h2>
      </div>

      {/* Single compact horizontal row: 8 artists */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {selected.map((artist, idx) => {
          const slug =
            artist.slug ||
            artist.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const grad = artist.gradient || DEFAULT_GRADIENTS[idx % DEFAULT_GRADIENTS.length];
          return (
            <Link
              key={artist.id || slug}
              href={`/songs?q=${encodeURIComponent(artist.name)}`}
              className="flex flex-col items-center text-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#f5ad42] px-2 py-2.5 shadow-sm transition group"
            >
              <ArtistEmblem
                gradient={grad}
                iconIndex={typeof artist.iconIndex === 'number' ? artist.iconIndex : idx}
                imageUrl={artist.imageUrl}
                alt={artist.name}
                size="sm"
                shape="circle"
              />
              <span className="text-[11px] font-bold text-slate-900 group-hover:text-[#b45309] line-clamp-1 leading-tight w-full">
                {artist.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* View All at the bottom */}
      <div className="flex justify-end">
        <Link
          href="/artists"
          className="text-xs font-bold text-blue-600 hover:underline whitespace-nowrap"
        >
          View All →
        </Link>
      </div>
      </div>
    </section>
  );
}
