'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

type ChordSong = {
  id: number;
  title: string;
  tamilTitle: string | null;
  slug: string;
  language: string;
  status: string;
  chords: string | null;
  artist: { name: string } | null;
  category: { name: string } | null;
};

export default function AdminChordsManager({
  initialSongs,
}: {
  initialSongs: ChordSong[];
}) {
  const [songs, setSongs] = useState<ChordSong[]>(initialSongs);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'with' | 'without'>('all');
  const [editingSong, setEditingSong] = useState<ChordSong | null>(null);
  const [chordDraft, setChordDraft] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return songs.filter((s) => {
      const hasChords = Boolean(s.chords && s.chords.trim());
      if (filter === 'with' && !hasChords) return false;
      if (filter === 'without' && hasChords) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        (s.tamilTitle || '').toLowerCase().includes(q) ||
        (s.artist?.name || '').toLowerCase().includes(q) ||
        (s.chords || '').toLowerCase().includes(q)
      );
    });
  }, [songs, search, filter]);

  const withChordsCount = useMemo(
    () => songs.filter((s) => s.chords && s.chords.trim()).length,
    [songs]
  );

  const openEditor = (song: ChordSong) => {
    setEditingSong(song);
    setChordDraft(song.chords || '');
    setMessage('');
  };

  const handleSaveChords = async () => {
    if (!editingSong) return;
    setSavingId(editingSong.id);
    setMessage('');
    try {
      const res = await fetch(`/api/songs/${editingSong.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chords: chordDraft.trim() || null }),
      });
      if (!res.ok) {
        setMessage('Failed to save chords.');
      } else {
        setSongs((prev) =>
          prev.map((s) =>
            s.id === editingSong.id ? { ...s, chords: chordDraft.trim() || null } : s
          )
        );
        setMessage(`Saved chords for "${editingSong.title}".`);
        setEditingSong(null);
      }
    } catch {
      setMessage('Network error while saving chords.');
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleStatus = async (song: ChordSong, nextStatus: 'PUBLISHED' | 'DRAFT') => {
    setSavingId(song.id);
    setMessage('');
    try {
      const res = await fetch(`/api/songs/${song.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setSongs((prev) =>
          prev.map((s) => (s.id === song.id ? { ...s, status: nextStatus } : s))
        );
        setMessage(
          nextStatus === 'PUBLISHED'
            ? `Published "${song.title}".`
            : `Hidden "${song.title}".`
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteChords = async (song: ChordSong) => {
    if (!confirm(`Delete chords for "${song.title}"? (Song will remain safe.)`)) return;
    setSavingId(song.id);
    setMessage('');
    try {
      const res = await fetch(`/api/songs/${song.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chords: null }),
      });
      if (res.ok) {
        setSongs((prev) =>
          prev.map((s) => (s.id === song.id ? { ...s, chords: null } : s))
        );
        setMessage(`Deleted chords for "${song.title}".`);
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {message}
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search song, Tamil title, artist, or chord..."
            className="w-72 max-w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-2 rounded-xl text-xs font-bold ${
              filter === 'all' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            All ({songs.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('with')}
            className={`px-3 py-2 rounded-xl text-xs font-bold ${
              filter === 'with' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Has Chords ({withChordsCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('without')}
            className={`px-3 py-2 rounded-xl text-xs font-bold ${
              filter === 'without' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            No Chords ({songs.length - withChordsCount})
          </button>
        </div>
        <Link
          href="/chords"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold hover:bg-blue-100 transition"
        >
          View Live Chords Page →
        </Link>
      </div>

      {editingSong && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-amber-700">Editing Chords</p>
              <h2 className="text-lg font-extrabold text-[#06295c]">
                {editingSong.title}
                {editingSong.tamilTitle ? ` (${editingSong.tamilTitle})` : ''}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setEditingSong(null)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
          </div>
          <textarea
            rows={8}
            value={chordDraft}
            onChange={(e) => setChordDraft(e.target.value)}
            placeholder={'Example:\nScale: C Major\n[Intro] C  G  Am  F\nC         G\nAdhigaalai Sthooththirabali'}
            className="w-full p-3.5 rounded-xl border border-amber-300 bg-white font-mono text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={savingId === editingSong.id}
              onClick={handleSaveChords}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              {savingId === editingSong.id ? 'Saving...' : 'Save Chords'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                <th className="p-3.5">#</th>
                <th className="p-3.5">Song</th>
                <th className="p-3.5">Chords Preview</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    No matching songs found.
                  </td>
                </tr>
              ) : (
                filtered.map((song, idx) => {
                  const hasChords = Boolean(song.chords && song.chords.trim());
                  return (
                    <tr key={song.id} className="hover:bg-slate-50">
                      <td className="p-3.5 text-xs font-bold text-slate-600">
                        {filtered.length - idx}
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => openEditor(song)}
                          className="text-left group"
                        >
                          <p className="font-bold text-[#06295c] group-hover:text-blue-700 group-hover:underline">
                            {song.title}
                          </p>
                          {song.tamilTitle && (
                            <p className="text-xs text-slate-500">{song.tamilTitle}</p>
                          )}
                        </button>
                        <p className="text-[11px] text-slate-400">
                          {song.language} · {song.artist?.name || 'Christ Rhythm'}
                        </p>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        {hasChords ? (
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                              Chords Generated
                            </span>
                            <pre className="text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 whitespace-pre-wrap line-clamp-2">
                              {song.chords}
                            </pre>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Not generated</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            song.status === 'PUBLISHED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {song.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          disabled={savingId === song.id}
                          onClick={() => openEditor(song)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                        >
                          {hasChords ? 'Edit' : 'Add Chords'}
                        </button>
                        {song.status === 'PUBLISHED' ? (
                          <button
                            type="button"
                            disabled={savingId === song.id}
                            onClick={() => handleToggleStatus(song, 'DRAFT')}
                            className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                          >
                            Hide
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={savingId === song.id}
                            onClick={() => handleToggleStatus(song, 'PUBLISHED')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Publish
                          </button>
                        )}
                        {hasChords && (
                          <button
                            type="button"
                            disabled={savingId === song.id}
                            onClick={() => handleDeleteChords(song)}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200 text-xs font-extrabold text-[#06295c]">
                <td className="p-4" colSpan={5}>
                  Chords Generated: <span className="text-emerald-700">{withChordsCount}</span> / {songs.length}
                  {' · '}Pending: <span className="text-amber-700">{songs.length - withChordsCount}</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
