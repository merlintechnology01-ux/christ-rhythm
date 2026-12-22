'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import AdminSubNav from './AdminSubNav';

export interface AdminYouTubeSong {
  id: number;
  title: string;
  slug: string;
  language: string;
  artistName: string;
  youtubeId: string | null;
}

interface Props {
  initialSongs: AdminYouTubeSong[];
}

export default function AdminYouTubeManagerClient({ initialSongs }: Props) {
  const [songs, setSongs] = useState<AdminYouTubeSong[]>(initialSongs);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'linked' | 'missing'>('all');
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const linkedCount = songs.filter((s) => Boolean(s.youtubeId)).length;
  const missingCount = songs.length - linkedCount;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((s) => {
      if (filter === 'linked' && !s.youtubeId) return false;
      if (filter === 'missing' && s.youtubeId) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q)
      );
    });
  }, [songs, query, filter]);

  async function saveLink(song: AdminYouTubeSong, value: string) {
    setBusyId(song.id);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/song-youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId: song.id, youtubeUrl: value }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data?.error || 'Could not update YouTube link.');
        return;
      }
      setSongs((prev) =>
        prev.map((row) =>
          row.id === song.id ? { ...row, youtubeId: data.youtubeId } : row
        )
      );
      setDrafts((prev) => ({ ...prev, [song.id]: '' }));
      setNotice(
        data.youtubeId
          ? 'Saved YouTube link for "' + song.title + '".'
          : 'Removed YouTube link from "' + song.title + '".'
      );
    } catch {
      setNotice('Network error while saving YouTube link.');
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
              YouTube Player Manager
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Add or remove official YouTube links for songs shown on /youtube-player. Stored safely as yt:VIDEO_ID in song tags.
            </p>
          </div>
          <Link
            href="/youtube-player"
            className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/20"
          >
            Open YouTube Player
          </Link>
        </div>

        <AdminSubNav />

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Total Songs Loaded
            </div>
            <div className="mt-1 text-2xl font-bold text-white">
              {songs.length}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              With YouTube Video
            </div>
            <div className="mt-1 text-2xl font-bold text-emerald-300">
              {linkedCount}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Missing YouTube Link
            </div>
            <div className="mt-1 text-2xl font-bold text-[#f5ad42]">
              {missingCount}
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
            {(['all', 'linked', 'missing'] as const).map((tab) => (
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
                {tab === 'all' ? 'All' : tab === 'linked' ? 'Linked' : 'Missing'}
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
              <div className="flex items-center gap-3 min-w-0">
                {song.youtubeId ? (
                  <img
                    src={'https://i.ytimg.com/vi/' + song.youtubeId + '/mqdefault.jpg'}
                    alt={song.title}
                    className="h-14 w-24 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#071930] text-[10px] font-semibold uppercase text-slate-400">
                    No Video
                  </div>
                )}
                <div className="min-w-0">
                  <Link
                    href={'/song/' + song.slug}
                    className="block truncate text-sm font-bold text-white hover:text-[#f5ad42]"
                  >
                    {song.title}
                  </Link>
                  <p className="text-xs text-slate-300">
                    {song.language} · {song.artistName}
                  </p>
                  {song.youtubeId && (
                    <a
                      href={'https://www.youtube.com/watch?v=' + song.youtubeId}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-emerald-300 hover:underline"
                    >
                      ID: {song.youtubeId}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <input
                  type="text"
                  value={drafts[song.id] ?? ''}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [song.id]: e.target.value }))
                  }
                  placeholder="Paste YouTube URL or ID"
                  className="w-full rounded-lg border border-white/15 bg-[#071930] px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:border-[#f5ad42] focus:outline-none sm:w-56"
                />
                <button
                  type="button"
                  disabled={busyId === song.id || !(drafts[song.id] || '').trim()}
                  onClick={() => saveLink(song, drafts[song.id] || '')}
                  className="rounded-lg bg-[#f5ad42] px-3 py-1.5 text-xs font-bold text-[#071930] hover:bg-amber-300 disabled:opacity-50"
                >
                  {busyId === song.id ? '...' : 'Save'}
                </button>
                {song.youtubeId && (
                  <button
                    type="button"
                    disabled={busyId === song.id}
                    onClick={() => saveLink(song, '')}
                    className="rounded-lg border border-red-400/40 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                  >
                    Clear
                  </button>
                )}
              </div>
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
