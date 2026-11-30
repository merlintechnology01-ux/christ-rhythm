'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PraiseManagerClient({ praises }: { praises: any[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<'single' | 'bulk'>('single');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [number, setNumber] = useState<string>(String((praises[praises.length - 1]?.number || 0) + 1));
  const [title, setTitle] = useState('');
  const [tamilText, setTamilText] = useState('');
  const [reference, setReference] = useState('');
  const [bulkJson, setBulkJson] = useState('[{"number":4,"title":"Lord, You are my strength","tamilText":"என் பெலனானவரே ஸ்தோத்திரம்","reference":"Psalm 18:1"}]');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setTamilText('');
    setReference('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const url = editingId ? `/api/praises/${editingId}` : '/api/praises';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: Number(number), title, tamilText, reference }),
      });
      if (res.ok) {
        setMsg(editingId ? 'Praise updated!' : 'Praise saved!');
        resetForm();
        setNumber(String(Number(number) + 1));
        router.refresh();
      } else {
        setMsg('Failed to save praise');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const parsed = JSON.parse(bulkJson);
      const res = await fetch('/api/praises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ praises: parsed }),
      });
      const data = await res.json();
      setMsg(res.ok ? `Imported ${data.imported} praises!` : data.error || 'Bulk import failed');
      router.refresh();
    } catch {
      setMsg('Invalid JSON array');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (p: any) => {
    setMode('single');
    setEditingId(p.id);
    setNumber(String(p.number));
    setTitle(p.title);
    setTamilText(p.tamilText || '');
    setReference(p.reference || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this praise?')) return;
    await fetch(`/api/praises/${id}`, { method: 'DELETE' });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex gap-2">
          <button type="button" onClick={() => setMode('single')} className={`px-4 py-2 rounded-xl text-xs font-bold ${mode === 'single' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700'}`}>
            {editingId ? 'Edit Praise' : 'Add Single Praise'}
          </button>
          <button type="button" onClick={() => setMode('bulk')} className={`px-4 py-2 rounded-xl text-xs font-bold ${mode === 'bulk' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700'}`}>
            Bulk Import (1000 Praises JSON)
          </button>
        </div>

        {msg && <p className="text-xs font-bold text-emerald-700">{msg}</p>}

        {mode === 'single' ? (
          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input type="number" required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="#" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="English Praise" className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference (e.g., Psalm 18:3)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <input value={tamilText} onChange={(e) => setTamilText(e.target.value)} placeholder="Tamil Praise Text (optional)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={loading} className="bg-[#06295c] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-blue-900">
                {loading ? 'Saving...' : editingId ? 'Update Praise' : '+ Save Praise'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : (
          <form onSubmit={handleBulk} className="space-y-3">
            <textarea rows={8} value={bulkJson} onChange={(e) => setBulkJson(e.target.value)} className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs" />
            <button type="submit" disabled={loading} className="bg-[#06295c] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-blue-900">
              {loading ? 'Importing...' : 'Import Praises'}
            </button>
          </form>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <th className="p-4">#</th>
              <th className="p-4">Praise</th>
              <th className="p-4">Tamil</th>
              <th className="p-4">Reference</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {praises.map((p) => (
              <tr key={p.id}>
                <td className="p-4 font-bold text-[#06295c]">{p.number}</td>
                <td className="p-4">{p.title}</td>
                <td className="p-4 text-slate-600">{p.tamilText || '-'}</td>
                <td className="p-4 text-slate-500">{p.reference || '-'}</td>
                <td className="p-4 text-right space-x-2 whitespace-nowrap">
                  <button onClick={() => startEdit(p)} className="text-amber-600 font-bold text-xs hover:underline">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-rose-600 font-bold text-xs hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
