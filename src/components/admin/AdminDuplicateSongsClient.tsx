'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

interface SongItem {
  id: number;
  title: string;
  slug: string;
  language: string;
  status: string;
  views: number;
  artistName: string | null;
  createdAt: string;
}

interface DuplicateGroup {
  groupKey: string;
  language: string;
  matchReason: string;
  keep: SongItem;
  duplicates: SongItem[];
}

interface ScanResponse {
  totalSongs: number;
  duplicateGroups: number;
  totalDuplicatesToRemove: number;
  groups: DuplicateGroup[];
}

const LANGUAGES = [
  'ALL',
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
];

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function AdminDuplicateSongsClient() {
  const [language, setLanguage] = useState('ALL');
  const [matchBy, setMatchBy] = useState<'both' | 'title' | 'lyrics'>('both');
  // Default: Keep Most Viewed song, auto-delete lower-view duplicate!
  const [keepStrategy, setKeepStrategy] = useState<'highest_views' | 'oldest'>('highest_views');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmAutoDelete, setConfirmAutoDelete] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [data, setData] = useState<ScanResponse>({
    totalSongs: 0,
    duplicateGroups: 0,
    totalDuplicatesToRemove: 0,
    groups: [],
  });

  const scanDuplicates = useCallback(async () => {
    setLoading(true);
    setConfirmAutoDelete(false);
    try {
      const qs = new URLSearchParams({
        language,
        matchBy,
        keepStrategy,
      });
      const res = await fetch(`/api/admin/songs/duplicates?${qs.toString()}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: json?.error || 'Scan failed.' });
        return;
      }
      setData(json);
    } catch {
      setMessage({ type: 'err', text: 'Network error while scanning songs.' });
    } finally {
      setLoading(false);
    }
  }, [language, matchBy, keepStrategy]);

  useEffect(() => {
    scanDuplicates();
  }, [scanDuplicates]);

  const handleMergeDeleteSingle = async (keepId: number, dupId: number) => {
    setDeleting(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/songs/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'delete_ids', keepId, ids: [dupId] }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: json?.error || 'Merge & delete failed.' });
      } else {
        setMessage({
          type: 'ok',
          text: `Merged views & missing fields into #${keepId} and deleted duplicate #${dupId}.`,
        });
        await scanDuplicates();
      }
    } catch {
      setMessage({ type: 'err', text: 'Network error while deleting.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleAutoDeleteAll = async () => {
    setDeleting(true);
    setMessage(null);
    setConfirmAutoDelete(false);
    try {
      const res = await fetch('/api/admin/songs/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'merge_and_clean_all',
          language,
          matchBy,
          keepStrategy,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: json?.error || 'Auto-clean failed.' });
      } else {
        setMessage({
          type: 'ok',
          text: `Merged ${json.mergedGroups} group(s) and deleted ${json.deletedCount} low-view duplicate song(s). Best copy kept safe!`,
        });
        await scanDuplicates();
      }
    } catch {
      setMessage({ type: 'err', text: 'Network error during auto-clean.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="text-xs font-semibold text-amber-500 hover:underline"
          >
            &larr; Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            Duplicate Songs Cleaner
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Keeps the 1 highest-view copy, merges views &amp; missing fields, and deletes lower-view duplicates automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={scanDuplicates}
            disabled={loading || deleting}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? 'Scanning...' : 'Scan Again'}
          </button>

          {data.totalDuplicatesToRemove > 0 && !confirmAutoDelete && (
            <button
              onClick={() => setConfirmAutoDelete(true)}
              disabled={loading || deleting}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm disabled:opacity-50"
            >
              Merge &amp; Auto-Delete ({data.totalDuplicatesToRemove})
            </button>
          )}
        </div>
      </div>

      {confirmAutoDelete && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-red-900 font-medium">
            This will merge views &amp; missing fields into the top song in each group and permanently delete <strong>{data.totalDuplicatesToRemove}</strong> lower-view duplicate(s). Continue?
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setConfirmAutoDelete(false)}
              className="px-3.5 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleAutoDeleteAll}
              disabled={deleting}
              className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white disabled:opacity-50"
            >
              {deleting ? 'Cleaning...' : 'Yes, Merge & Delete'}
            </button>
          </div>
        </div>
      )}

      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border ${
            message.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Songs Scanned
          </p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {data.totalSongs}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Duplicate Groups
          </p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            {data.duplicateGroups}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Low-View Copies to Delete
          </p>
          <p className="text-2xl font-extrabold text-red-600 mt-1">
            {data.totalDuplicatesToRemove}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Language Filter
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l === 'ALL' ? 'All Languages (10)' : l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Duplicate Match Rule
          </label>
          <select
            value={matchBy}
            onChange={(e) => setMatchBy(e.target.value as 'both' | 'title' | 'lyrics')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900"
          >
            <option value="both">Same Title OR Same Lyrics</option>
            <option value="title">Same Title Only</option>
            <option value="lyrics">Same Lyrics Only</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Which Copy to Keep
          </label>
          <select
            value={keepStrategy}
            onChange={(e) => setKeepStrategy(e.target.value as 'highest_views' | 'oldest')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900"
          >
            <option value="highest_views">Keep Most Viewed (Auto-Delete Low Views)</option>
            <option value="oldest">Keep Oldest (Original Song)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          Scanning database for duplicate songs...
        </div>
      ) : data.groups.length === 0 ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-10 text-center">
          <p className="text-base font-bold text-emerald-800">
            No duplicate songs found!
          </p>
          <p className="text-sm text-emerald-700 mt-1">
            Your catalog is clean for the selected language and match rule.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.groups.map((group) => (
            <div
              key={group.groupKey}
              className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                    {group.language}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                    {group.matchReason}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {group.duplicates.length + 1} copies found
                </span>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white mr-2">
                    KEEP
                  </span>
                  <span className="font-bold text-sm text-slate-900">
                    {group.keep.title}
                  </span>
                  <p className="text-xs text-slate-600 mt-0.5">
                    ID #{group.keep.id} • {group.keep.status} • {group.keep.views} views • {formatDate(group.keep.createdAt)}
                  </p>
                </div>
                <Link
                  href={`/song/${group.keep.slug}`}
                  target="_blank"
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  View Song &rarr;
                </Link>
              </div>

              {group.duplicates.map((dup) => (
                <div
                  key={dup.id}
                  className="rounded-xl bg-red-50 border border-red-200 p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white mr-2">
                      LOW-VIEW DUPLICATE
                    </span>
                    <span className="font-semibold text-sm text-slate-900">
                      {dup.title}
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      ID #{dup.id} • {dup.status} • {dup.views} views • {formatDate(dup.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/song/${dup.slug}`}
                      target="_blank"
                      className="text-xs font-semibold text-slate-600 hover:underline"
                    >
                      Preview
                    </Link>
                    <button
                      onClick={() => handleMergeDeleteSingle(group.keep.id, dup.id)}
                      disabled={deleting}
                      className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50"
                    >
                      Merge &amp; Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
