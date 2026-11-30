'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const BG_OPTIONS = [
  { label: 'Green Mint', value: 'from-lime-200 via-white to-emerald-200' },
  { label: 'Sky Light', value: 'from-sky-100 via-white to-slate-100' },
  { label: 'Royal Blue', value: 'from-blue-300 via-white to-indigo-200' },
  { label: 'Teal Mist', value: 'from-teal-100 via-white to-cyan-100' },
  { label: 'Gold Sun', value: 'from-amber-200 via-white to-yellow-200' },
];

export default function QuoteManagerClient({ quotes }: { quotes: any[] }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [bg, setBg] = useState(BG_OPTIONS[0].value);
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, bg }),
      });
      if (res.ok) {
        setText('');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this quote card?')) return;
    await fetch(`/api/quotes/${id}`, { method: 'DELETE' });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold uppercase text-[#06295c]">Add Quote Card</h2>
        <textarea
          required
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste Tamil or English worship quote..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <select value={bg} onChange={(e) => setBg(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            {BG_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button type="submit" disabled={loading} className="bg-[#06295c] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-blue-900">
            {loading ? 'Adding...' : '+ Add Quote'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {quotes.map((q) => (
          <div key={q.id} className={`rounded-2xl bg-gradient-to-br ${q.bg} border border-slate-200 p-5 flex flex-col justify-between gap-4`}>
            <p className="text-sm font-bold text-[#06295c] whitespace-pre-line">{q.text}</p>
            <button onClick={() => handleDelete(q.id)} className="self-end text-xs font-bold text-rose-700 hover:underline">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
