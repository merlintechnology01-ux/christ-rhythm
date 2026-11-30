'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SongUploadForm({ categories }: { categories: { id: number; name: string }[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<'single' | 'bulk'>('single');
  const [title, setTitle] = useState('');
  const [tamilTitle, setTamilTitle] = useState('');
  const [artistName, setArtistName] = useState('Christ Rhythm');
  const [category, setCategory] = useState(categories[0]?.name || 'Worship');
  const [tags, setTags] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [bulkJson, setBulkJson] = useState('[{"title":"Amazing Grace","category":"Worship","lyrics":"Amazing grace..."}]');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, tamilTitle, artistName, category, tags, lyrics }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to publish song');
      } else {
        router.push('/admin/songs');
        router.refresh();
      }
    } catch {
      setMessage('Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  const handleBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const songs = JSON.parse(bulkJson);
      const res = await fetch('/api/admin/songs/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songs }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Bulk import failed');
      } else {
        setMessage(`Imported ${data.imported} songs!`);
      }
    } catch {
      setMessage('Invalid JSON array');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm">
      <div className="flex gap-2 mb-6">
        <button
          type="button"
          onClick={() => setMode('single')}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${mode === 'single' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700'}`}
        >
          Single Song
        </button>
        <button
          type="button"
          onClick={() => setMode('bulk')}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${mode === 'bulk' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700'}`}
        >
          Bulk Import (100+ Songs JSON)
        </button>
      </div>

      {message && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 text-[#06295c] rounded-xl text-sm font-medium">
          {message}
        </div>
      )}

      {mode === 'single' ? (
        <form onSubmit={handleSingle} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Song Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter song title"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tamil Title</label>
              <input
                type="text"
                value={tamilTitle}
                onChange={(e) => setTamilTitle(e.target.value)}
                placeholder="Optional Tamil title"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Artist *</label>
              <input
                type="text"
                required
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tags</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="worship, praise"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Lyrics *</label>
            <textarea
              rows={8}
              required
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="Write song lyrics..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => router.back()} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Publishing...' : 'Publish Song'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleBulk} className="space-y-4">
          <textarea
            rows={12}
            value={bulkJson}
            onChange={(e) => setBulkJson(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-300 font-mono text-xs"
          />
          <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Importing...' : 'Import All Songs'}
          </button>
        </form>
      )}
    </div>
  );
}
