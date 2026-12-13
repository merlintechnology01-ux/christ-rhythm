'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type TabKey = 'corrections' | 'completed' | 'credits';

type RecordItem = {
  id: number;
  articleTitle: string;
  mainUrl: string;
  correctionDate: string;
  email: string;
  url: string;
  slug: string;
  typeOfCorrection: string;
  correction: string;
  songId: string;
  correctionStatus: 'Pending' | 'Completed';
  visibility: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_admin_correction_credit_forms_v2';

const DEFAULT_RECORDS: RecordItem[] = [
  {
    id: 1,
    articleTitle: 'Anaithaiyum arulidum Lyrics Song Chords PPT - அனைத்தையும் அருளிடும்',
    mainUrl: 'https://www.christsquare.com/tamil-christian-songs/anaithaiyum-arulidum',
    correctionDate: '2026-12-11',
    email: 'pastor@cityrevivalagchurch.org',
    url: 'Anaithaiyum arulidum Lyrics Song Chords PPT',
    slug: 'anaithaiyum-arulidum',
    typeOfCorrection: 'Stanza Correction',
    correction: 'புல்லுள்ள இடங்களில் எந்தனை நித்தமும் சுகமாய் நடத்திடும்\nஅத்துமாவை தினம் தேற்றிடும் என் தேவனே',
    songId: '972',
    correctionStatus: 'Pending',
    visibility: 'PUBLISHED',
  },
  {
    id: 2,
    articleTitle: 'Unnai Seerpaduthi Lyrics Song Chords PPT - உங்களைச் சீர்ப்படுத்தி',
    mainUrl: 'https://www.christsquare.com/tamil-christian-songs/unnai-seerpaduthi-lyrics-song-chords-ppt',
    correctionDate: '2026-12-10',
    email: 'saathveekscare@gmail.com',
    url: 'Unnai Seerpaduthi Lyrics Song Chords PPT',
    slug: 'unnai-seerpaduthi-lyrics-song-chords-ppt',
    typeOfCorrection: 'PPt Mistake',
    correction: 'Nothing',
    songId: '8707',
    correctionStatus: 'Completed',
    visibility: 'PUBLISHED',
  },
];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function emptyForm(tab: TabKey): Omit<RecordItem, 'id'> {
  return {
    articleTitle: '',
    mainUrl: '',
    correctionDate: todayStr(),
    email: '',
    url: '',
    slug: '',
    typeOfCorrection: tab === 'credits' ? 'Song Credit' : 'Stanza Correction',
    correction: '',
    songId: '',
    correctionStatus: tab === 'completed' ? 'Completed' : 'Pending',
    visibility: 'PUBLISHED',
  };
}

export default function CorrectionFormsClient() {
  const [tab, setTab] = useState<TabKey>('corrections');
  const [records, setRecords] = useState<RecordItem[]>(DEFAULT_RECORDS);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<RecordItem, 'id'>>(emptyForm('corrections'));
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setRecords(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: RecordItem[]) => {
    setRecords(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const visibleRows = records.filter((r) => {
    if (tab === 'completed') return r.correctionStatus === 'Completed';
    if (tab === 'credits') return r.typeOfCorrection.toLowerCase().includes('credit');
    return r.correctionStatus === 'Pending' && !r.typeOfCorrection.toLowerCase().includes('credit');
  });

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm(tab));
    setShowForm(true);
  };

  const openEdit = (r: RecordItem) => {
    setEditingId(r.id);
    setForm({
      articleTitle: r.articleTitle,
      mainUrl: r.mainUrl,
      correctionDate: r.correctionDate,
      email: r.email,
      url: r.url,
      slug: r.slug,
      typeOfCorrection: r.typeOfCorrection,
      correction: r.correction,
      songId: r.songId,
      correctionStatus: r.correctionStatus,
      visibility: r.visibility || 'PUBLISHED',
    });
    setShowForm(true);
  };

  const saveRecord = (mode: 'close' | 'another' | 'continue') => {
    if (!form.articleTitle.trim()) {
      flash('Article title required!');
      return;
    }

    let nextId = editingId ?? (records.length ? Math.max(...records.map((r) => r.id)) + 1 : 1);
    let next: RecordItem[];

    if (editingId !== null) {
      next = records.map((r) => (r.id === editingId ? { ...form, id: editingId } : r));
      flash('Saved changes!');
    } else {
      next = [{ ...form, id: nextId }, ...records];
      flash('New form added!');
    }
    persist(next);

    if (mode === 'close') {
      setShowForm(false);
      setEditingId(null);
    } else if (mode === 'another') {
      setEditingId(null);
      setForm(emptyForm(tab));
      setShowForm(true);
    } else {
      setEditingId(nextId);
      setShowForm(true);
    }
  };

  const deleteRecord = (id: number) => {
    if (!confirm('Delete this form permanently?')) return;
    persist(records.filter((r) => r.id !== id));
    if (editingId === id) {
      setShowForm(false);
      setEditingId(null);
    }
    flash('Deleted.');
  };

  const toggleVisibility = (id: number) => {
    const next = records.map((r) =>
      r.id === id
        ? { ...r, visibility: (r.visibility === 'HIDDEN' ? 'PUBLISHED' : 'HIDDEN') as 'PUBLISHED' | 'HIDDEN' }
        : r
    );
    persist(next);
  };

  const toggleCompleted = (id: number) => {
    const next = records.map((r) =>
      r.id === id
        ? {
            ...r,
            correctionStatus: (r.correctionStatus === 'Completed' ? 'Pending' : 'Completed') as
              | 'Pending'
              | 'Completed',
          }
        : r
    );
    persist(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Correction &amp; Credit Forms</h1>
          <p className="text-xs text-slate-500">Edit, Delete, Publish, Hide &amp; Complete all forms inside Admin</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/corrections"
            className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-200"
          >
            &larr; Live DB Corrections
          </Link>
          <button
            onClick={openNew}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
          >
            + Add New Form
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['corrections', 'Correctionforms'],
            ['completed', 'Correctioncompletedforms'],
            ['credits', 'Creditforms'],
          ] as [TabKey, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => {
              setTab(key);
              setShowForm(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === key ? 'bg-[#06295c] text-white' : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 text-sm">
            <h2 className="text-base font-extrabold text-[#06295c]">
              {editingId ? `Edit Form #${editingId}` : 'Add New Form'}
            </h2>

            {[
              ['Article title *', 'articleTitle'],
              ['Main URL *', 'mainUrl'],
              ['Email *', 'email'],
              ['Url *', 'url'],
              ['Slug *', 'slug'],
              ['Type of correction *', 'typeOfCorrection'],
              ['Song ID *', 'songId'],
            ].map(([label, key]) => (
              <div key={key} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                <label className="font-bold text-slate-700 text-xs">{label}</label>
                <input
                  value={(form as Record<string, string>)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>
            ))}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
              <label className="font-bold text-slate-700 text-xs">Correction date</label>
              <div className="sm:col-span-3 flex items-center gap-3">
                <input
                  type="date"
                  value={form.correctionDate}
                  onChange={(e) => setForm({ ...form, correctionDate: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, correctionDate: todayStr() })}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Today
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-start">
              <label className="font-bold text-slate-700 text-xs pt-2">Correction *</label>
              <textarea
                rows={4}
                value={form.correction}
                onChange={(e) => setForm({ ...form, correction: e.target.value })}
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
              <label className="font-bold text-slate-700 text-xs">Correction status *</label>
              <select
                value={form.correctionStatus}
                onChange={(e) =>
                  setForm({ ...form, correctionStatus: e.target.value as 'Pending' | 'Completed' })
                }
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-300 text-slate-900 bg-white"
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
              <label className="font-bold text-slate-700 text-xs">Visibility</label>
              <select
                value={form.visibility}
                onChange={(e) =>
                  setForm({ ...form, visibility: e.target.value as 'PUBLISHED' | 'HIDDEN' })
                }
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-300 text-slate-900 bg-white"
              >
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="HIDDEN">HIDDEN</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => saveRecord('close')}
              className="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
            >
              Save
            </button>
            {editingId !== null && (
              <button
                onClick={() => deleteRecord(editingId)}
                className="w-full py-2.5 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700"
              >
                Delete
              </button>
            )}
            <button
              onClick={() => saveRecord('another')}
              className="w-full py-2.5 rounded-lg bg-cyan-600 text-white text-sm font-bold hover:bg-cyan-700"
            >
              Save and add another
            </button>
            <button
              onClick={() => saveRecord('continue')}
              className="w-full py-2.5 rounded-lg bg-sky-600 text-white text-sm font-bold hover:bg-sky-700"
            >
              Save and continue editing
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="w-full py-2.5 rounded-lg bg-slate-500 text-white text-sm font-bold hover:bg-slate-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[780px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <th className="p-4">Article Title</th>
              <th className="p-4">Date</th>
              <th className="p-4">Type</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((r) => (
              <tr key={r.id}>
                <td className="p-4">
                  <p className="font-bold text-[#06295c]">{r.articleTitle}</p>
                  <p className="text-xs text-slate-500">{r.email}</p>
                </td>
                <td className="p-4 text-xs text-slate-600">{r.correctionDate}</td>
                <td className="p-4 text-xs font-semibold text-slate-700">{r.typeOfCorrection}</td>
                <td className="p-4 space-x-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      r.correctionStatus === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {r.correctionStatus}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      r.visibility === 'HIDDEN'
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {r.visibility || 'PUBLISHED'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <button
                      onClick={() => openEdit(r)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => toggleVisibility(r.id)}
                      className={`px-2.5 py-1 rounded-lg text-white text-xs font-semibold ${
                        r.visibility === 'HIDDEN'
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'bg-amber-500 hover:bg-amber-600'
                      }`}
                    >
                      {r.visibility === 'HIDDEN' ? 'Publish' : 'Hide'}
                    </button>
                    <button
                      onClick={() => toggleCompleted(r.id)}
                      className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                    >
                      {r.correctionStatus === 'Completed' ? 'Mark Pending' : 'Complete'}
                    </button>
                    <button
                      onClick={() => deleteRecord(r.id)}
                      className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">
                  No forms in this tab yet. Click &ldquo;+ Add New Form&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
