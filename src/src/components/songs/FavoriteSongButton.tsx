'use client';

import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'christ_rhythm_favorites_v1';

export type FavoriteSongItem = {
  slug: string;
  title: string;
  language?: string;
};

export default function FavoriteSongButton({
  slug,
  title,
  language,
}: FavoriteSongItem) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const list: FavoriteSongItem[] = JSON.parse(raw);
      setSaved(list.some((item) => item.slug === slug));
    } catch {
      // Ignore storage errors
    }
  }, [slug]);

  const toggleFavorite = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list: FavoriteSongItem[] = raw ? JSON.parse(raw) : [];
      const exists = list.some((item) => item.slug === slug);
      const updated = exists
        ? list.filter((item) => item.slug !== slug)
        : [{ slug, title, language }, ...list].slice(0, 200);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSaved(!exists);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold border transition"
      style={
        saved
          ? { backgroundColor: '#fef3c7', borderColor: '#f5ad42', color: '#92400e' }
          : { backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0c2748' }
      }
      aria-pressed={saved}
    >
      <svg
        viewBox="0 0 24 24"
        fill={saved ? '#f59e0b' : 'none'}
        stroke={saved ? '#b45309' : 'currentColor'}
        strokeWidth="2"
        className="w-4 h-4"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      <span>{saved ? 'Saved' : 'Save'}</span>
    </button>
  );
}
