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
  isPopular: boolean;
  isTrending: boolean;
  isRecent: boolean;
  isMarquee: boolean;
}

type ListType = 'popular' | 'trending' | 'recent' | 'marquee';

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
      type === 'popular'
        ? !song.isPopular
        : type === 'trending'
        ? !song.isTrending
        : type === 'recent'
        ? !song.isRecent
        : !song.isMarquee;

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
                isPopular: json.isPopular,
                isTrending: json.isTrending,
                isRecent: json.isRecent,
                isMarquee: json.isMarquee,
              }
            : s
        )
      );
      const label =
        type === 'popular'
          ? 'Popular'
          : type === 'trending'
          ? 'Trending'
          : type === 'recent'
          ? 'Recent'
          : 'Top Bar';
      showToast(nextVal ? `Added to ${label}!` : `Removed from ${label}`);
    } catch {
      showToast('Network error while saving.');
    } finally {
      setSavingKey(null);
    }
  };

  const popularCount = useMemo(() => songs.filter((s) => s.isPopular).length, [songs]);
  const trendingCount = useMemo(() => songs.filter((s) => s.isTrending).length, [songs]);
  const recentCount = useMemo(() => songs.filter((s) => s.isRecent).length, [songs]);
  const marqueeCount = useMemo(() => songs.filter((s) => s.isMarquee).length, [songs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((s) => {
      if (filter === 'popular' && !s.isPopular) return false;
      if (filter === 'trending' && !s.isTrending) return false;
      if (filter === 'recent' && !s.isRecent) return false;
      if (filter === 'marquee' && !s.isMarquee) return false;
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
            Homepage Lists &amp; Top Bar Selector
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            இங்கே நீங்கள் தேர்வு செய்யும் பாடல்கள் <strong>மட்டுமே</strong> Homepage-இன் Popular, Trending, Recent மற்றும் மேலே ஓடும் Top Bar-இல் தோன்றும்.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl px-3.5 py-2 border border-amber-300 bg-amber-50 text-amber-900 text-center">
            <div className="text-lg font-black">{popularCount}</div>
            <div className="text-[10px] font-bold uppercase">Popular</div>
          </div>
          <div className="rounded-xl px-3.5 py-2 border border-orange-300 bg-orange-50 text-orange-900 text-center">
            <div className="text-lg font-black">{trendingCount}</div>
            <div className="text-[10px] font-bold uppercase">Trending</div>
          </div>
          <div className="rounded-xl px-3.5 py-2 border border-emerald-300 bg-emerald-50 text-emerald-900 text-center">
            <div className="text-lg font-black">{recentCount}</div>
            <div className="text-[10px] font-bold uppercase">Recent</div>
          </div>
          <div className="rounded-xl px-3.5 py-2 border border-indigo-300 bg-indigo-50 text-indigo-900 text-center">
            <div className="text-lg font-black">{marqueeCount}</div>
            <div className="text-[10px] font-bold uppercase">Top Bar</div>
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
          {(['all', 'popular', 'trending', 'recent', 'marquee'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition ${
                filter === tab
                  ? 'bg-[#0c2748] text-white border-[#0c2748]'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-amber-400'
              }`}
            >
              {tab === 'all'
                ? `All (${songs.length})`
                : tab === 'popular'
                ? `Popular (${popularCount})`
                : tab === 'trending'
                ? `Trending (${trendingCount})`
                : tab === 'recent'
                ? `Recent (${recentCount})`
                : `Top Bar (${marqueeCount})`}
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
                className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 transition"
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

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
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
                    {savingKey === `${song.id}-popular` ? '...' : song.isPopular ? '★ Popular' : 'Popular'}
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
                    {savingKey === `${song.id}-trending` ? '...' : song.isTrending ? '🔥 Trending' : 'Trending'}
                  </button>

                  <button
                    type="button"
                    disabled={savingKey === `${song.id}-recent`}
                    onClick={() => toggleFlag(song, 'recent')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                      song.isRecent
                        ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {savingKey === `${song.id}-recent` ? '...' : song.isRecent ? '🆕 Recent' : 'Recent'}
                  </button>

                  <button
                    type="button"
                    disabled={savingKey === `${song.id}-marquee`}
                    onClick={() => toggleFlag(song, 'marquee')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                      song.isMarquee
                        ? 'bg-[#0c2748] border-[#0c2748] text-white shadow-sm'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-[#0c2748]'
                    }`}
                  >
                    {savingKey === `${song.id}-marquee` ? '...' : song.isMarquee ? '📢 Top Bar' : 'Top Bar'}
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
