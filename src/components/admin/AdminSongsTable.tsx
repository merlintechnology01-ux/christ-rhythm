'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminSongsTable({ songs }: { songs: any[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [artistFilter, setArtistFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [langFilter, setLangFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const artists = useMemo(() => Array.from(new Set(songs.map((s) => s.artist?.name).filter(Boolean))), [songs]);
  const categories = useMemo(() => Array.from(new Set(songs.map((s) => s.category?.name).filter(Boolean))), [songs]);
  const languages = useMemo(() => Array.from(new Set(songs.map((s) => s.language).filter(Boolean))), [songs]);
  const tags = useMemo(() => {
    const set = new Set<string>();
    songs.forEach((s) => {
      if (s.tags) s.tags.split(',').forEach((t: string) => t.trim() && set.add(t.trim()));
    });
    return Array.from(set);
  }, [songs]);

  const filtered = useMemo(() => {
    return songs.filter((s) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        s.title?.toLowerCase().includes(q) ||
        s.tamilTitle?.toLowerCase().includes(q) ||
        s.artist?.name?.toLowerCase().includes(q) ||
        s.tags?.toLowerCase().includes(q);
      const matchArtist = !artistFilter || s.artist?.name === artistFilter;
      const matchCat = !categoryFilter || s.category?.name === categoryFilter;
      const matchTag = !tagFilter || (s.tags || '').toLowerCase().includes(tagFilter.toLowerCase());
      const matchLang = !langFilter || s.language === langFilter;
      const matchStatus = !statusFilter || s.status === statusFilter || s.section === statusFilter;
      return matchSearch && matchArtist && matchCat && matchTag && matchLang && matchStatus;
    });
  }, [songs, search, artistFilter, categoryFilter, tagFilter, langFilter, statusFilter]);

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete "${title}" permanently?`)) return;
    const res = await fetch(`/api/songs/${id}`, { method: 'DELETE' });
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search songs, artist, tags..."
          className="lg:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <select value={artistFilter} onChange={(e) => setArtistFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">All Artists</option>
          {artists.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">All Tags</option>
          {tags.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">All Languages</option>
          {languages.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">All Status / Sections</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="Recent">Recent</option>
          <option value="Songs">Songs</option>
          <option value="Paamalai">Paamalai</option>
          <option value="Keerthani">Keerthani</option>
          <option value="Christmas">Christmas</option>
          <option value="Good Friday Songs">Good Friday Songs</option>
          <option value="Promotion">Promotion</option>
          <option value="New Year">New Year</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                <th className="p-4">#</th>
                <th className="p-4">Title</th>
                <th className="p-4">Artist / Category</th>
                <th className="p-4">Language</th>
                <th className="p-4">Status / Section</th>
                <th className="p-4">Published / Uploaded By</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">No matching songs found.</td>
                </tr>
              ) : (
                filtered.map((song, idx) => (
                  <tr key={song.id} className="hover:bg-slate-50">
                    <td className="p-4 text-slate-500">{idx + 1}</td>
                    <td className="p-4">
                      <p className="font-bold text-[#06295c]">{song.title}</p>
                      {song.tags && <p className="text-xs text-slate-400">{song.tags}</p>}
                    </td>
                    <td className="p-4 text-xs text-slate-600">
                      <p>{song.artist?.name || 'Christ Rhythm'}</p>
                      <p className="text-blue-600 font-semibold">{song.category?.name || 'Worship'}</p>
                    </td>
                    <td className="p-4 text-xs">{song.language}</td>
                    <td className="p-4 text-xs">
                      <span className="px-2.5 py-1 rounded-full font-bold bg-emerald-100 text-emerald-700 mr-1">
                        {song.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {song.section || 'Recent'}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      <div>{song.publishedAt ? new Date(song.publishedAt).toLocaleDateString() : new Date(song.createdAt).toLocaleDateString()}</div>
                      <div>By: {song.uploadedBy || 'Admin'}</div>
                    </td>
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <Link href={`/admin/songs/${song.id}/edit`} className="px-2.5 py-1 rounded-lg bg-amber-100 text-[#06295c] font-bold text-xs hover:bg-amber-200">
                        Modify
                      </Link>
                      <Link href={`/song/${song.slug}`} target="_blank" className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs hover:bg-blue-100">
                        View
                      </Link>
                      <button onClick={() => handleDelete(song.id, song.title)} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs hover:bg-rose-100">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
