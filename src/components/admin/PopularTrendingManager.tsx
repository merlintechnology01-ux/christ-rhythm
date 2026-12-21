'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

interface SongRow {
  id: number;
  title: string;
  tamilTitle: string;
  slug: string;
  language: string;
  artistName: string;
  isTop: boolean;
  isPopular: boolean;
  isTrending: boolean;
}

type ListType = 'top' | 'popular' | 'trending';

export default function PopularTrendingManager() {
  const [songs, setSongs] = useState<SongRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | ListType>('all');
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/popular-trending', { cache: 'no-store' });
        const json = await res.json();
        if (active && Array.isArray(json.songs)) {
          setSongs(json.songs);
        }
      } catch {
        if (active) setToast('Error loading songs.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const toggleFlag = async (song: SongRow, type: ListType) => {
    const nextVal =
      type === 'top' ? !song.isTop : type === 'popular' ? !song.isPopular : !song.isTrending;
    const key = `${song.id}-${type}`;
    setSavingKey(key);

    try {
      const res = await fetch('/api/admin/popular-trending', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: song.id, type, enabled: nextVal }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showToast(json.error || 'Update failed.');
        return;
      }

      setSongs((prev) =>
        prev.map((s) =>
          s.id === song.id
            ? {
                ...s,
                isTop: json.isTop,
                isPopular: json.isPopular,
                isTrending: json.isTrending,
              }
            : s
        )
      );
      const label = type === 'top' ? 'Top List' : type === 'popular' ? 'Popular' : 'Trending';
      showToast(nextVal ? `Added to ${label}!` : `Removed from ${label}`);
    } catch {
      showToast('Network error while saving.');
    } finally {
      setSavingKey(null);
    }
  };

  const topCount = useMemo(() => songs.filter((s) => s.isTop).length, [songs]);
  const popularCount = useMemo(() => songs.filter((s) => s.isPopular).length, [songs]);
  const trendingCount = useMemo(() => songs.filter((s) => s.isTrending).length, [songs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((s) => {
      if (filter === 'top' && !s.isTop) return false;
      if (filter === 'popular' && !s.isPopular) return false;
      if (filter === 'trending' && !s.isTrending) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.tamilTitle.toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q)
      );
    });
  }, [songs, query, filter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <Link href="/admin" className="text-xs font-bold text-amber-600 hover:underline">
            ← Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            Top List, Popular &amp; Trending Selector
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            இங்கே தேர்வு செய்யும் பாடல்கள் மட்டுமே Homepage-இன் Top List, Popular மற்றும் Trending பிரிவுகளில் தோன்றும்.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="rounded-xl px-4 py-2 border border-indigo-300 bg-indigo-50 text-indigo-900 text-center">
            <div className="text-xl font-black">{topCount}</div>
            <div className="text-[11px] font-bold uppercase">Top List</div>
          </div>
          <div className="rounded-xl px-4 py-2 border border-amber-300 bg-amber-50 text-amber-900 text-center">
            <div className="text-xl font-black">{popularCount}</div>
            <div className="text-[11px] font-bold uppercase">Popular</div>
          </div>
          <div className="rounded-xl px-4 py-2 border border-orange-300 bg-orange-50 text-orange-900 text-center">
            <div className="text-xl font-black">{trendingCount}</div>
            <div className="text-[11px] font-bold uppercase">Trending</div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search song title, artist, or language..."
          className="flex-1 min-w-[240px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-amber-500"
        />
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'top', 'popular', 'trending'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                filter === tab
                  ? 'bg-[#0c2748] text-white border-[#0c2748]'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-amber-400'
              }`}
            >
              {tab === 'all'
                ? `All (${songs.length})`
                : tab === 'top'
                ? `Top List (${topCount})`
                : tab === 'popular'
                ? `Popular (${popularCount})`
                : `Trending (${trendingCount})`}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500 font-semibold">
            Loading published songs...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No matching songs found.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[65vh] overflow-y-auto">
            {filtered.map((song) => (
              <div
                key={song.id}
                className="flex flex-wrap md:flex-nowrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 transition"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-slate-900 text-sm sm:text-base truncate">
                    {song.title}
                    {song.tamilTitle && song.tamilTitle !== song.title && (
                      <span className="ml-2 text-xs font-medium text-slate-500">
                        ({song.tamilTitle})
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                    <span>{song.artistName}</span>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">{song.language}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={savingKey === `${song.id}-top`}
                    onClick={() => toggleFlag(song, 'top')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                      song.isTop
                        ? 'bg-[#0c2748] border-[#0c2748] text-white shadow-sm'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-[#0c2748]'
                    }`}
                  >
                    {savingKey === `${song.id}-top`
                      ? 'Saving...'
                      : song.isTop
                      ? '🏆 Top List'
                      : 'Top'}
                  </button>

                  <button
                    type="button"
                    disabled={savingKey === `${song.id}-popular`}
                    onClick={() => toggleFlag(song, 'popular')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                      song.isPopular
                        ? 'bg-[#f5ad42] border-[#d98c1f] text-[#071930] shadow-sm'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-[#f5ad42]'
                    }`}
                  >
                    {savingKey === `${song.id}-popular`
                      ? 'Saving...'
                      : song.isPopular
                      ? '★ Popular'
                      : '☆ Popular'}
                  </button>

                  <button
                    type="button"
                    disabled={savingKey === `${song.id}-trending`}
                    onClick={() => toggleFlag(song, 'trending')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                      song.isTrending
                        ? 'bg-orange-500 border-orange-600 text-white shadow-sm'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-orange-400'
                    }`}
                  >
                    {savingKey === `${song.id}-trending`
                      ? 'Saving...'
                      : song.isTrending
                      ? '🔥 Trending'
                      : 'Trend'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
