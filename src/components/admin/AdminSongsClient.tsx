'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import BulkThumbnailReapplyButton from '@/components/admin/BulkThumbnailReapplyButton';
import PopularTrendingManager from '@/components/admin/PopularTrendingManager';

const LANGS = [
  'Tamil',
  'English',
  'Telugu',
  'Malayalam',
  'Hindi',
  'Kannada',
  'Bengali',
  'Marathi',
  'Odia',
  'Assamese',
] as const;

export interface AdminSongRow {
  id: number;
  title: string;
  tamilTitle: string;
  slug: string;
  language: string;
  artistName: string;
  categoryName: string;
  status: string;
  views: number;
  hasPpt: boolean;
  hasChords: boolean;
  datePosted: string;
}

const LANG_BADGE: Record<string, string> = {
  tamil: 'bg-violet-50 text-violet-800 border-violet-200',
  english: 'bg-blue-50 text-blue-800 border-blue-200',
  telugu: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  malayalam: 'bg-sky-50 text-sky-800 border-sky-200',
  hindi: 'bg-orange-50 text-orange-800 border-orange-200',
  kannada: 'bg-amber-50 text-amber-800 border-amber-200',
  bengali: 'bg-rose-50 text-rose-800 border-rose-200',
  marathi: 'bg-teal-50 text-teal-800 border-teal-200',
  odia: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  assamese: 'bg-cyan-50 text-cyan-800 border-cyan-200',
};

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export default function AdminSongsClient({
  songs,
  rawSongs,
}: {
  songs: AdminSongRow[];
  rawSongs: any[];
}) {
  const [query, setQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showListsSheet, setShowListsSheet] = useState<boolean>(false);

  const langCounts = useMemo(() => {
    const map: Record<string, number> = {};
    LANGS.forEach((l) => {
      map[l] = 0;
    });
    songs.forEach((s) => {
      const raw = (s.language || '').trim().toLowerCase();
      const matched = LANGS.find((l) => raw.includes(l.toLowerCase()));
      if (matched) map[matched] += 1;
    });
    return map;
  }, [songs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((s) => {
      if (selectedLang !== 'All') {
        const raw = (s.language || '').trim().toLowerCase();
        if (!raw.includes(selectedLang.toLowerCase())) return false;
      }
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.tamilTitle.toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q)
      );
    });
  }, [songs, query, selectedLang, statusFilter]);

  const publishedCount = useMemo(
    () => filtered.filter((s) => s.status === 'PUBLISHED').length,
    [filtered]
  );
  const totalViews = useMemo(
    () => filtered.reduce((sum, s) => sum + (s.views || 0), 0),
    [filtered]
  );
  const chordsCount = useMemo(
    () => filtered.filter((s) => s.hasChords).length,
    [filtered]
  );

  return (
    <div className="space-y-5">
      {/* TOP HEADER & PRIMARY ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#06295c] tracking-tight">
            Songs Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Search, filter by language, and manage all uploaded songs from the top.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowListsSheet(true)}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border border-[#d98c1f] bg-[#f5ad42] text-[#071930] hover:brightness-105 transition whitespace-nowrap shadow-sm"
          >
            ⚙ Auto / Lists
          </button>
          <BulkThumbnailReapplyButton songs={rawSongs} />
          <Link
            href="/admin/songs/upload"
            className="bg-[#0c2748] hover:bg-[#153a66] text-white px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition shadow-sm whitespace-nowrap"
          >
            + Upload Song
          </Link>
        </div>
      </div>

      {/* TOP SUMMARY KPI CARDS (No more scrolling to bottom!) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Total Songs
          </p>
          <p className="text-2xl font-black text-[#06295c] mt-1">
            {filtered.length.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {selectedLang === 'All' ? 'All Languages' : selectedLang}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Published
          </p>
          <p className="text-2xl font-black text-emerald-800 mt-1">
            {publishedCount.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-600 mt-0.5">Live on website</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Total Views
          </p>
          <p className="text-2xl font-black text-amber-800 mt-1">
            {totalViews.toLocaleString()}
          </p>
          <p className="text-[11px] text-amber-700/80 mt-0.5">Matching songs</p>
        </div>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            With Chords
          </p>
          <p className="text-2xl font-black text-indigo-800 mt-1">
            {chordsCount.toLocaleString()}
          </p>
          <p className="text-[11px] text-indigo-600 mt-0.5">Ready for worship</p>
        </div>
      </div>

      {/* SEARCH BAR & 10-LANGUAGE FILTER PILLS AT TOP */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search song title, Tamil title, artist, or category..."
            className="flex-1 min-w-[240px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0c2748]"
            style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
            style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
          <button
            type="button"
            onClick={() => setShowListsSheet(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-extrabold border border-[#0c2748] bg-[#0c2748] text-white hover:bg-[#163a66] transition whitespace-nowrap"
          >
            <span>📢</span>
            <span>Auto / Lists</span>
          </button>
          {(query || selectedLang !== 'All' || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedLang('All');
                setStatusFilter('ALL');
              }}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedLang('All')}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition ${
              selectedLang === 'All'
                ? 'bg-[#0c2748] text-white border-[#0c2748]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#0c2748]'
            }`}
          >
            All ({songs.length})
          </button>
          {LANGS.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLang(lang)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                selectedLang === lang
                  ? 'bg-[#f5ad42] text-[#071930] border-[#d98c1f]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
              }`}
            >
              {lang} ({langCounts[lang] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* CLEAN, ALIGNED TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#0c2748] text-white text-xs uppercase tracking-wider font-bold">
                <th className="py-3.5 px-4 w-12">#</th>
                <th className="py-3.5 px-4">Song Details</th>
                <th className="py-3.5 px-3">Language</th>
                <th className="py-3.5 px-3 text-center">Views</th>
                <th className="py-3.5 px-3 text-center">PPT / Chords</th>
                <th className="py-3.5 px-3">Posted</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                    No songs match your search or language filter.
                  </td>
                </tr>
              ) : (
                filtered.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls =
                    LANG_BADGE[langKey] || 'bg-slate-100 text-slate-700 border-slate-200';
                  return (
                    <tr key={song.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 text-xs font-bold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 max-w-[300px]">
                        <Link
                          href={`/song/${song.slug}`}
                          target="_blank"
                          className="font-bold text-[#06295c] hover:text-amber-600 block truncate"
                        >
                          {song.title}
                        </Link>
                        {song.tamilTitle && song.tamilTitle !== song.title && (
                          <p className="text-xs text-slate-500 truncate">{song.tamilTitle}</p>
                        )}
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {song.artistName} · {song.categoryName}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeCls}`}>
                          {song.language || 'Tamil'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                          {song.views.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap text-[11px] font-bold">
                        <span className={song.hasPpt ? 'text-emerald-700' : 'text-slate-400'}>
                          PPT: {song.hasPpt ? 'Yes' : 'No'}
                        </span>
                        <span className="mx-1.5 text-slate-300">|</span>
                        <span className={song.hasChords ? 'text-emerald-700' : 'text-slate-400'}>
                          Ch: {song.hasChords ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(song.datePosted)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            song.status === 'PUBLISHED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {song.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                        <Link
                          href={`/admin/songs/${song.id}/edit`}
                          className="text-amber-600 font-bold text-xs hover:underline"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/song/${song.slug}`}
                          target="_blank"
                          className="text-blue-600 font-bold text-xs hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* INLINE SHEET / MODAL FOR AUTO SCROLLER, POPULAR, TRENDING & RECENT */}
      {showListsSheet && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setShowListsSheet(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 sm:p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-200">
              <h2 className="text-lg font-black text-[#06295c]">
                ⚙ Manage Auto Scroller, Popular, Trending &amp; Recent
              </h2>
              <button
                type="button"
                onClick={() => setShowListsSheet(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold"
              >
                ✕ Close
              </button>
            </div>
            <PopularTrendingManager />
          </div>
        </div>
      )}
    </div>
  );
}