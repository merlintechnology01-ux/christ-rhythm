'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ArtistManagerClient({ artists }: { artists: any[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhotoUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (res.ok) {
      const data = await res.json();
      setImage(data.url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/artists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, bio, image }),
      });
      if (res.ok) {
        setName('');
        setBio('');
        setImage('');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, artistName: string) => {
    if (!confirm(`Delete "${artistName}"?`)) return;
    await fetch(`/api/artists/${id}`, { method: 'DELETE' });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold uppercase text-[#06295c]">Add / Update Worship Leader or Collection</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name (e.g., Fr. S.J. Berchmans)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="Photo URL (or upload below)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Short bio (optional)"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])} className="text-xs" />
          <button type="submit" disabled={loading} className="bg-[#06295c] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-900">
            {loading ? 'Saving...' : '+ Save Artist'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {artists.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-[#06295c] text-[#f8c146] flex items-center justify-center font-bold text-xl overflow-hidden mb-3">
              {a.image ? <img src={a.image} alt={a.name} className="w-full h-full object-cover" /> : a.name[0]}
            </div>
            <h3 className="font-bold text-[#06295c] text-sm">{a.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{a._count?.songs ?? 0} songs</p>
            <button onClick={() => handleDelete(a.id, a.name)} className="mt-3 text-xs font-bold text-rose-600 hover:underline">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
