'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type FormTab = 'pending' | 'completed' | 'credits';

interface CorrectionRecord {
  id: number;
  tab: FormTab;
  articleTitle: string;
  mainUrl: string;
  correctionDate: string;
  email: string;
  url: string;
  slug: string;
  typeOfCorrection: string;
  correction: string;
  songId: string;
  status: 'Pending' | 'Completed';
}

const STORAGE_KEY = 'cr_correction_credit_forms_v1';

const EMPTY_FORM = (tab: FormTab): Omit<CorrectionRecord, 'id'> => ({
  tab,
  articleTitle: '',
  mainUrl: '',
  correctionDate: new Date().toISOString().slice(0, 10),
  email: '',
  url: '',
  slug: '',
  typeOfCorrection: tab === 'credits' ? 'Song Credit' : 'Stanza Correction',
  correction: '',
  songId: '',
  status: tab === 'completed' ? 'Completed' : 'Pending',
});

const CORRECTION_TYPES = [
  'Stanza Correction',
  'PPt Mistake',
  'Lyrics Mistake',
  'Chords Mistake',
  'Title Correction',
  'Song Credit',
];

export default function CorrectionFormsClient() {
  const [tab, setTab] = useState<FormTab>('pending');
  const [records, setRecords] = useState<CorrectionRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<CorrectionRecord, 'id'>>(EMPTY_FORM('pending'));
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRecords(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (next: CorrectionRecord[]) => {
    setRecords(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const handleTab = (nextTab: FormTab) => {
    setTab(nextTab);
    setEditingId(null);
    setForm(EMPTY_FORM(nextTab));
  };

  const handleSave = (mode: 'save' | 'add_another' | 'continue') => {
    if (!form.articleTitle.trim()) {
      flash('Please enter Article Title.');
      return;
    }
    const targetTab: FormTab =
      tab === 'credits' ? 'credits' : form.status === 'Completed' ? 'completed' : 'pending';

    if (editingId !== null) {
      const next = records.map((r) => (r.id === editingId ? { ...form, tab: targetTab, id: editingId } : r));
      persist(next);
      flash('Updated successfully.');
      if (mode === 'add_another') {
        setEditingId(null);
        setForm(EMPTY_FORM(tab));
      } else if (mode === 'save') {
        setEditingId(null);
        setTab(targetTab);
        setForm(EMPTY_FORM(targetTab));
      }
    } else {
      const id = Date.now();
      const next = [{ ...form, tab: targetTab, id }, ...records];
      persist(next);
      flash('Saved successfully.');
      if (mode === 'continue') {
        setEditingId(id);
      } else {
        setTab(targetTab);
        setForm(EMPTY_FORM(targetTab));
      }
    }
  };

  const handleDelete = (id?: number) => {
    const target = id ?? editingId;
    if (target === null) return;
    if (!window.confirm('Delete this record?')) return;
    persist(records.filter((r) => r.id !== target));
    if (editingId === target) {
      setEditingId(null);
      setForm(EMPTY_FORM(tab));
    }
    flash('Deleted.');
  };

  const handleEdit = (rec: CorrectionRecord) => {
    setTab(rec.tab);
    setEditingId(rec.id);
    const { id: _id, ...rest } = rec;
    setForm(rest);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkComplete = (rec: CorrectionRecord) => {
    const next = records.map((r) =>
      r.id === rec.id ? { ...r, tab: 'completed' as FormTab, status: 'Completed' as const } : r
    );
    persist(next);
    flash('Moved to Correction Completed Forms.');
  };

  const tabRecords = records.filter((r) => r.tab === tab);
  const inputCls =
    'w-full rounded-xl bg-[#0f1115] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#f5ad42]';

  return (
    <div className="min-h-screen bg-[#0f1115] text-white p-6 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
              Admin Dashboard
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
              Correction &amp; Credit Forms
            </h1>
          </div>
          <Link
            href="/admin"
            className="rounded-xl bg-[#f5ad42] text-[#0f1115] px-4 py-2 text-xs font-bold hover:bg-amber-400 transition"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* 3 Exact Tabs from Screenshot */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'pending' as const, label: 'Correctionforms' },
            { id: 'completed' as const, label: 'Correctioncompletedforms' },
            { id: 'credits' as const, label: 'Creditforms' },
          ].map((t) => {
            const count = records.filter((r) => r.tab === t.id).length;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTab(t.id)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold border transition ${
                  tab === t.id
                    ? 'bg-[#f5ad42] border-[#f5ad42] text-[#0f1115]'
                    : 'bg-[#171a21] border-slate-800 text-slate-300 hover:border-[#f5ad42]/60'
                }`}
              >
                {t.label} ({count})
              </button>
            );
          })}
          {notice && (
            <span className="ml-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
              {notice}
            </span>
          )}
        </div>

        {/* Form + Right Action Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          <div className="lg:col-span-3 rounded-2xl bg-[#171a21] border border-slate-800 p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">
                Article title <span className="text-rose-400">*</span>
              </label>
              <input
                className={`${inputCls} sm:col-span-2`}
                value={form.articleTitle}
                onChange={(e) => setForm({ ...form, articleTitle: e.target.value })}
                placeholder="Song Lyrics Title - தமிழ் தலைப்பு"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">
                Main URL <span className="text-rose-400">*</span>
              </label>
              <input
                className={`${inputCls} sm:col-span-2`}
                value={form.mainUrl}
                onChange={(e) => setForm({ ...form, mainUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">Correction date</label>
              <div className="sm:col-span-2 flex items-center gap-2">
                <input
                  type="date"
                  className={inputCls}
                  value={form.correctionDate}
                  onChange={(e) => setForm({ ...form, correctionDate: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, correctionDate: new Date().toISOString().slice(0, 10) })}
                  className="shrink-0 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#f5ad42] px-3 py-2.5 text-xs font-bold text-[#f5ad42]"
                >
                  Today
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">Email</label>
              <input
                type="email"
                className={`${inputCls} sm:col-span-2`}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="sender@email.com"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">Url</label>
              <input
                className={`${inputCls} sm:col-span-2`}
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="Short URL label"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">Slug</label>
              <input
                className={`${inputCls} sm:col-span-2`}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="song-slug"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">Type of correction</label>
              <select
                className={`${inputCls} sm:col-span-2`}
                value={form.typeOfCorrection}
                onChange={(e) => setForm({ ...form, typeOfCorrection: e.target.value })}
              >
                {CORRECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-start">
              <label className="text-xs font-bold text-slate-300 pt-2">Correction</label>
              <textarea
                rows={4}
                className={`${inputCls} sm:col-span-2`}
                value={form.correction}
                onChange={(e) => setForm({ ...form, correction: e.target.value })}
                placeholder="Enter corrected lyrics / PPT mistake / credit details..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">Song ID</label>
              <input
                className={`${inputCls} sm:col-span-2`}
                value={form.songId}
                onChange={(e) => setForm({ ...form, songId: e.target.value })}
                placeholder="e.g. 972"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:items-center">
              <label className="text-xs font-bold text-slate-300">Correction status</label>
              <select
                className={`${inputCls} sm:col-span-2`}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as 'Pending' | 'Completed' })}
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Right Action Buttons (exact match to screenshots) */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleSave('save')}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-sm font-extrabold text-white transition"
            >
              Save
            </button>
            <button
              type="button"
              disabled={editingId === null}
              onClick={() => handleDelete()}
              className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 py-3 text-sm font-extrabold text-white transition"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => handleSave('add_another')}
              className="w-full rounded-xl bg-cyan-600 hover:bg-cyan-500 py-3 text-sm font-extrabold text-white transition"
            >
              Save and add another
            </button>
            <button
              type="button"
              onClick={() => handleSave('continue')}
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-500 py-3 text-sm font-extrabold text-white transition"
            >
              Save and continue editing
            </button>
          </div>
        </div>

        {/* Saved List */}
        <div className="rounded-2xl bg-[#171a21] border border-slate-800 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400">
            Saved {tab === 'pending' ? 'Correctionforms' : tab === 'completed' ? 'Correctioncompletedforms' : 'Creditforms'} ({tabRecords.length})
          </div>
          {tabRecords.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No records in this tab yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {tabRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-white">{rec.articleTitle}</span>
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-[#f5ad42]">
                        {rec.typeOfCorrection}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          rec.status === 'Completed'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      Song ID: {rec.songId || '-'} · {rec.correctionDate} · {rec.email || 'no email'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {rec.tab === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleMarkComplete(rec)}
                        className="rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300"
                      >
                        ✓ Complete
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleEdit(rec)}
                      className="rounded-lg bg-sky-600/20 border border-sky-500/40 px-3 py-1.5 text-xs font-bold text-sky-300"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(rec.id)}
                      className="rounded-lg bg-rose-600/20 border border-rose-500/40 px-3 py-1.5 text-xs font-bold text-rose-300"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
