'use client';

import { useEffect, useState } from 'react';

export type BiblePlanItem = {
  id: string;
  title: string;
  tamilTitle: string;
  durationDays: number;
  summary: string;
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_bible_plans_v1';

const DEFAULT_PLANS: BiblePlanItem[] = [
  {
    id: 'bp-365',
    title: '365-Day Full Bible Plan',
    tamilTitle: '365 நாள் முழு வேதாகம திட்டம்',
    durationDays: 365,
    summary: 'Read the Old & New Testaments in one year with daily chapter readings.',
    status: 'PUBLISHED',
  },
  {
    id: 'bp-90-nt',
    title: '90-Day New Testament Plan',
    tamilTitle: '90 நாள் புதிய ஏற்பாடு திட்டம்',
    durationDays: 90,
    summary: 'Walk through the Gospels, Acts, Epistles, and Revelation in 90 days.',
    status: 'PUBLISHED',
  },
  {
    id: 'bp-30-psalms',
    title: '30-Day Psalms & Proverbs',
    tamilTitle: '30 நாள் சங்கீதம் மற்றும் நீதிமொழிகள்',
    durationDays: 30,
    summary: 'Daily encouragement, wisdom, and praise from Psalms and Proverbs.',
    status: 'PUBLISHED',
  },
];

export default function BiblePlansManager() {
  const [items, setItems] = useState<BiblePlanItem[]>(DEFAULT_PLANS);
  const [toast, setToast] = useState('');

  const [title, setTitle] = useState('');
  const [tamilTitle, setTamilTitle] = useState('');
  const [durationDays, setDurationDays] = useState('30');
  const [summary, setSummary] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTamil, setEditTamil] = useState('');
  const [editDays, setEditDays] = useState('30');
  const [editSummary, setEditSummary] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BiblePlanItem[];
        if (Array.isArray(parsed) && parsed.length > 0) setItems(parsed);
      }
    } catch {
      // keep defaults
    }
  }, []);

  const persist = (next: BiblePlanItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const entry: BiblePlanItem = {
      id: `bp-${Date.now()}`,
      title: title.trim(),
      tamilTitle: tamilTitle.trim(),
      durationDays: Math.max(1, Number(durationDays) || 30),
      summary: summary.trim(),
      status: 'PUBLISHED',
    };
    persist([entry, ...items]);
    setTitle('');
    setTamilTitle('');
    setDurationDays('30');
    setSummary('');
    flash(`Added "${entry.title}".`);
  };

  const startEdit = (it: BiblePlanItem) => {
    setEditingId(it.id);
    setEditTitle(it.title);
    setEditTamil(it.tamilTitle);
    setEditDays(String(it.durationDays));
    setEditSummary(it.summary);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return;
    persist(
      items.map((it) =>
        it.id === id
          ? {
              ...it,
              title: editTitle.trim(),
              tamilTitle: editTamil.trim(),
              durationDays: Math.max(1, Number(editDays) || 30),
              summary: editSummary.trim(),
            }
          : it
      )
    );
    setEditingId(null);
    flash('Bible Plan updated.');
  };

  const toggleStatus = (id: string) => {
    const next: BiblePlanItem[] = items.map((it) =>
      it.id === id
        ? { ...it, status: it.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED' }
        : it
    );
    persist(next);
  };

  const removeItem = (id: string) => {
    persist(items.filter((it) => it.id !== id));
    flash('Bible Plan deleted.');
  };

  return (
    <div className="space-y-6">
      {toast ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {toast}
        </div>
      ) : null}

      <form onSubmit={handleAdd} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-[#06295c]">Add New Bible Plan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Plan Title (English) *"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
            required
          />
          <input
            value={tamilTitle}
            onChange={(e) => setTamilTitle(e.target.value)}
            placeholder="Tamil Title"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
          <input
            type="number"
            min={1}
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            placeholder="Days (e.g. 30)"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short description..."
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#06295c] hover:bg-[#0b3d85] text-white text-xs font-bold"
          >
            + Add Plan
          </button>
        </div>
      </form>

      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
        {items.map((it) => {
          const isEditing = editingId === it.id;
          return (
            <div key={it.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                  <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <input value={editTamil} onChange={(e) => setEditTamil(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <input type="number" min={1} value={editDays} onChange={(e) => setEditDays(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <input value={editSummary} onChange={(e) => setEditSummary(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                </div>
              ) : (
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{it.title}</p>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-bold">
                      {it.durationDays} days
                    </span>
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
                  {it.tamilTitle ? <p className="text-xs font-medium text-amber-700 mt-0.5">{it.tamilTitle}</p> : null}
                  {it.summary ? <p className="text-xs text-slate-500 mt-0.5">{it.summary}</p> : null}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {isEditing ? (
                  <>
                    <button type="button" onClick={() => saveEdit(it.id)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">Save</button>
                    <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">Cancel</button>
                  </>
                ) : (
                  <>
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
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
