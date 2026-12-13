'use client';

import { useEffect, useState } from 'react';

export type DevotionItem = {
  id: string;
  date: string;
  title: string;
  tamilTitle: string;
  verse: string;
  message: string;
  prayer: string;
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_daily_devotions_v1';

const DEFAULT_DEVOTIONS: DevotionItem[] = [
  {
    id: 'dev-1',
    date: new Date().toISOString().slice(0, 10),
    title: 'Walk in His Peace',
    tamilTitle: 'அவரது சமாதானத்தில் நடவுங்கள்',
    verse: 'John 14:27 — Peace I leave with you; my peace I give you.',
    message: 'Whatever storm you face today, God’s peace is steadier than your circumstances.',
    prayer: 'Lord, calm my heart and guide my steps in Your perfect peace. Amen.',
    status: 'PUBLISHED',
  },
];

export default function DailyDevotionManager() {
  const [items, setItems] = useState<DevotionItem[]>(DEFAULT_DEVOTIONS);
  const [toast, setToast] = useState('');

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [tamilTitle, setTamilTitle] = useState('');
  const [verse, setVerse] = useState('');
  const [message, setMessage] = useState('');
  const [prayer, setPrayer] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editTamil, setEditTamil] = useState('');
  const [editVerse, setEditVerse] = useState('');
  const [editMsg, setEditMsg] = useState('');
  const [editPrayer, setEditPrayer] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DevotionItem[];
        if (Array.isArray(parsed) && parsed.length > 0) setItems(parsed);
      }
    } catch {
      // keep defaults
    }
  }, []);

  const persist = (next: DevotionItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !verse.trim()) return;
    const entry: DevotionItem = {
      id: `dev-${Date.now()}`,
      date: date || new Date().toISOString().slice(0, 10),
      title: title.trim(),
      tamilTitle: tamilTitle.trim(),
      verse: verse.trim(),
      message: message.trim(),
      prayer: prayer.trim(),
      status: 'PUBLISHED',
    };
    persist([entry, ...items]);
    setTitle('');
    setTamilTitle('');
    setVerse('');
    setMessage('');
    setPrayer('');
    flash(`Added devotion "${entry.title}".`);
  };

  const startEdit = (it: DevotionItem) => {
    setEditingId(it.id);
    setEditDate(it.date);
    setEditTitle(it.title);
    setEditTamil(it.tamilTitle);
    setEditVerse(it.verse);
    setEditMsg(it.message);
    setEditPrayer(it.prayer);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return;
    persist(
      items.map((it) =>
        it.id === id
          ? {
              ...it,
              date: editDate,
              title: editTitle.trim(),
              tamilTitle: editTamil.trim(),
              verse: editVerse.trim(),
              message: editMsg.trim(),
              prayer: editPrayer.trim(),
            }
          : it
      )
    );
    setEditingId(null);
    flash('Devotion updated.');
  };

  const toggleStatus = (id: string) => {
    const next: DevotionItem[] = items.map((it) =>
      it.id === id
        ? { ...it, status: it.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED' }
        : it
    );
    persist(next);
  };

  const removeItem = (id: string) => {
    persist(items.filter((it) => it.id !== id));
    flash('Devotion deleted.');
  };

  return (
    <div className="space-y-6">
      {toast ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {toast}
        </div>
      ) : null}

      <form onSubmit={handleAdd} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-[#06295c]">Add Daily Devotion</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (English) *" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" required />
          <input value={tamilTitle} onChange={(e) => setTamilTitle(e.target.value)} placeholder="Tamil Title" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
        </div>
        <input value={verse} onChange={(e) => setVerse(e.target.value)} placeholder="Bible Verse (e.g. Psalm 23:1 — ...) *" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" required />
        <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Devotion message..." className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
        <textarea rows={2} value={prayer} onChange={(e) => setPrayer(e.target.value)} placeholder="Short closing prayer..." className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
        <button type="submit" className="px-5 py-2 rounded-xl bg-[#06295c] hover:bg-[#0b3d85] text-white text-xs font-bold">
          + Add Devotion
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
        {items.map((it) => {
          const isEditing = editingId === it.id;
          return (
            <div key={it.id} className="p-4 space-y-3">
              {isEditing ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                    <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                    <input value={editTamil} onChange={(e) => setEditTamil(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  </div>
                  <input value={editVerse} onChange={(e) => setEditVerse(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <textarea rows={2} value={editMsg} onChange={(e) => setEditMsg(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <textarea rows={2} value={editPrayer} onChange={(e) => setEditPrayer(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => saveEdit(it.id)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">Save</button>
                    <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-400">{it.date}</span>
                      <p className="text-sm font-bold text-slate-900">{it.title}</p>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          it.status === 'PUBLISHED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {it.status === 'PUBLISHED' ? 'Live' : 'Hidden'}
                      </span>
                    </div>
                    {it.tamilTitle ? <p className="text-xs font-semibold text-amber-700">{it.tamilTitle}</p> : null}
                    <p className="text-xs font-medium text-blue-800">{it.verse}</p>
                    {it.message ? <p className="text-xs text-slate-600">{it.message}</p> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleStatus(it.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        it.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {it.status === 'PUBLISHED' ? 'Publish / Live' : 'Hidden'}
                    </button>
                    <button type="button" onClick={() => startEdit(it)} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold">Edit</button>
                    <button type="button" onClick={() => removeItem(it.id)} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold">Delete</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
