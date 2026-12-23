'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import AdminSubNav from './AdminSubNav';

export interface AdminWorshipSong {
  id: number;
  title: string;
  slug: string;
  language: string;
  artistName: string;
  hasChords: boolean;
  featured: boolean;
}

interface Props {
  initialSongs: AdminWorshipSong[];
}

export default function AdminWorshipModeClient({ initialSongs }: Props) {
  const [songs, setSongs] = useState<AdminWorshipSong[]>(initialSongs);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'featured' | 'chords'>('all');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const featuredCount = songs.filter((s) => s.featured).length;
  const chordsCount = songs.filter((s) => s.hasChords).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((s) => {
      if (filter === 'featured' && !s.featured) return false;
      if (filter === 'chords' && !s.hasChords) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q)
      );
    });
  }, [songs, query, filter]);

  async function toggleFeatured(song: AdminWorshipSong) {
    const nextVal = !song.featured;
    setBusyId(song.id);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/worship-mode-tag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId: song.id, enabled: nextVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data?.error || 'Could not update Worship Mode status.');
        return;
      }
      setSongs((prev) =>
        prev.map((row) =>
          row.id === song.id ? { ...row, featured: nextVal } : row
        )
      );
      setNotice(
        nextVal
          ? 'Pinned "' + song.title + '" to the top of Worship Mode.'
          : 'Removed "' + song.title + '" from Worship Mode featured list.'
      );
    } catch {
      setNotice('Network error while updating Worship Mode.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#071930] px-4 py-8 text-slate-100 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">
              Worship Mode Manager
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Pin songs to the top of /worship-mode and check which songs already include chords. Stored safely as worship_featured in song tags.
            </p>
          </div>
          <Link
            href="/worship-mode"
            className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/20"
          >
            Open Worship Mode
          </Link>
        </div>

        <AdminSubNav />

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Total Published Songs
            </div>
            <div className="mt-1 text-2xl font-bold text-white">
              {songs.length}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Featured First
            </div>
            <div className="mt-1 text-2xl font-bold text-[#f5ad42]">
              {featuredCount}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              With Chords
            </div>
            <div className="mt-1 text-2xl font-bold text-emerald-300">
              {chordsCount}
            </div>
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by song title, language, or artist..."
            className="w-full rounded-lg border border-white/15 bg-[#0d2240] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#f5ad42] focus:outline-none sm:max-w-md"
          />
          <div className="flex gap-2">
            {(['all', 'featured', 'chords'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={
                  'rounded-lg px-3.5 py-2 text-xs font-semibold capitalize transition ' +
                  (filter === tab
                    ? 'bg-[#f5ad42] text-[#071930]'
                    : 'border border-white/15 bg-[#0d2240] text-slate-300 hover:bg-white/10')
                }
              >
                {tab === 'all' ? 'All' : tab === 'featured' ? 'Featured' : 'With Chords'}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div className="mb-4 rounded-lg border border-amber-400/40 bg-amber-950/40 px-4 py-2.5 text-sm text-amber-100">
            {notice}
          </div>
        )}

        <div className="space-y-3">
          {filtered.map((song) => (
            <div
              key={song.id}
              className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0d2240] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <Link
                  href={'/song/' + song.slug}
                  className="block truncate text-sm font-bold text-white hover:text-[#f5ad42]"
                >
                  {song.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span>{song.language}</span>
                  <span>·</span>
                  <span>{song.artistName}</span>
                  <span
                    className={
                      'rounded-full px-2 py-0.5 text-[10px] font-semibold ' +
                      (song.hasChords
                        ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30'
                        : 'bg-slate-500/20 text-slate-300 border border-slate-500/30')
                    }
                  >
                    {song.hasChords ? 'Chords Available' : 'No Chords'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={busyId === song.id}
                onClick={() => toggleFeatured(song)}
                className={
                  'shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ' +
                  (song.featured
                    ? 'bg-[#f5ad42] text-[#071930] hover:bg-amber-300'
                    : 'border border-white/20 bg-white/5 text-slate-200 hover:bg-white/15')
                }
              >
                {busyId === song.id
                  ? '...'
                  : song.featured
                  ? 'Featured ON'
                  : 'Pin to Top'}
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-[#0d2240] p-8 text-center text-slate-300">
              No matching songs found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
