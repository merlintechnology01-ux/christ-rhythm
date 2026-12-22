'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import AdminSubNav from './AdminSubNav';

export interface SongRow {
  id: number;
  title: string;
  slug: string;
  language: string;
  tags: string | null;
  views: number;
}

interface Props {
  initialSongs: SongRow[];
  languageCounts: Array<{ language: string; count: number }>;
}

const HOME_TAGS = [
  { key: 'home_marquee', label: 'Scroller' },
  { key: 'home_popular', label: 'Popular' },
  { key: 'home_trending', label: 'Trending' },
  { key: 'home_recent', label: 'Recent' },
] as const;

function hasTag(tags: string | null, token: string): boolean {
  if (!tags) return false;
  return tags
    .split(',')
    .map((t) => t.trim())
    .includes(token);
}

export default function HomepageManagerClient({
  initialSongs,
  languageCounts,
}: Props) {
  const [songs, setSongs] = useState<SongRow[]>(initialSongs);
  const [search, setSearch] = useState('');
  const [lang, setLang] = useState('All');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return songs.filter((s) => {
      if (lang !== 'All' && s.language !== lang) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q) ||
        (s.tags || '').toLowerCase().includes(q)
      );
    });
  }, [songs, search, lang]);

  async function toggleTag(song: SongRow, tag: string) {
    const currentlyOn = hasTag(song.tags, tag);
    const key = song.id + ':' + tag;
    setBusyKey(key);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/homepage-tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId: song.id, tag, enabled: !currentlyOn }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data?.error || 'Update failed.');
        return;
      }
      setSongs((prev) =>
        prev.map((row) =>
          row.id === song.id ? { ...row, tags: data.tags } : row
        )
      );
      setNotice('Updated "' + song.title + '" successfully.');
    } catch {
      setNotice('Network error while updating tag.');
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#071930] px-4 py-8 text-slate-100 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">
              Homepage Sections Manager
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Toggle which published songs appear in Popular, Trending, Recent, and Scroller sections on the homepage.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/20"
          >
            View Live Homepage
          </Link>
        </div>

        <AdminSubNav />

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {languageCounts.map((item) => (
            <button
              key={item.language}
              type="button"
              onClick={() =>
                setLang(lang === item.language ? 'All' : item.language)
              }
              className={
                'rounded-xl border p-3 text-left transition ' +
                (lang === item.language
                  ? 'border-[#f5ad42] bg-[#f5ad42]/15'
                  : 'border-white/10 bg-[#0d2240] hover:border-white/25')
              }
            >
              <div className="text-xs text-slate-300">{item.language}</div>
              <div className="mt-1 text-lg font-bold text-white">
                {item.count}
              </div>
            </button>
          ))}
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search songs by title, language, or tag..."
            className="w-full rounded-lg border border-white/15 bg-[#0d2240] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#f5ad42] focus:outline-none sm:max-w-md"
          />
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="rounded-lg border border-white/15 bg-[#0d2240] px-3 py-2.5 text-sm text-white focus:border-[#f5ad42] focus:outline-none"
          >
            <option value="All">All Languages</option>
            {languageCounts.map((l) => (
              <option key={l.language} value={l.language}>
                {l.language} ({l.count})
              </option>
            ))}
          </select>
        </div>

        {notice && (
          <div className="mb-4 rounded-lg border border-amber-400/40 bg-amber-950/40 px-4 py-2.5 text-sm text-amber-100">
            {notice}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0d2240]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-[#09182e] text-xs uppercase tracking-wider text-slate-300">
              <tr>
                <th className="px-4 py-3">Song</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Views</th>
                {HOME_TAGS.map((t) => (
                  <th key={t.key} className="px-3 py-3 text-center">
                    {t.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((song) => (
                <tr key={song.id} className="hover:bg-white/5">
                  <td className="px-4 py-3 font-medium text-white">
                    <Link
                      href={'/song/' + song.slug}
                      className="hover:text-[#f5ad42] hover:underline"
                    >
                      {song.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{song.language}</td>
                  <td className="px-4 py-3 text-slate-300">{song.views}</td>
                  {HOME_TAGS.map((t) => {
                    const active = hasTag(song.tags, t.key);
                    const isBusy = busyKey === song.id + ':' + t.key;
                    return (
                      <td key={t.key} className="px-3 py-3 text-center">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => toggleTag(song, t.key)}
                          className={
                            'rounded-full px-3 py-1 text-xs font-semibold transition ' +
                            (active
                              ? 'bg-[#f5ad42] text-[#071930]'
                              : 'border border-white/20 bg-white/5 text-slate-300 hover:bg-white/15')
                          }
                        >
                          {isBusy ? '...' : active ? 'ON' : 'OFF'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-8 text-center text-slate-300">
              No matching published songs found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
