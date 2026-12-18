'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const QUIZ_LANGS = [
  'Tamil',
  'English',
  'Telugu',
  'Malayalam',
  'Hindi',
  'Kannada',
  'Bengali',
  'Marathi',
  'Odia',
  'Assamese',
] as const;

interface QuizItem {
  id: number;
  type: string;
  language: string;
  title: string;
  subtitle?: string | null;
  content: string;
  answerIndex?: number | null;
}

export default function AdminQuizPage() {
  const [tab, setTab] = useState<'QUIZ' | 'ADULT_QUIZ'>('QUIZ');
  const [language, setLanguage] = useState<string>('Tamil');
  const [filterLang, setFilterLang] = useState<string>('All');
  const [items, setItems] = useState<QuizItem[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [answerIndex, setAnswerIndex] = useState<number>(0);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadItems = async () => {
    try {
      const res = await fetch('/api/kids', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.items)) {
        setItems(data.items);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setAnswerIndex(0);
  };

  const handleEdit = (item: QuizItem) => {
    setEditingId(item.id);
    setTab(item.type === 'ADULT_QUIZ' ? 'ADULT_QUIZ' : 'QUIZ');
    setLanguage(item.language || 'Tamil');
    setTitle(item.title || '');
    setSubtitle(item.subtitle || '');
    try {
      const opts = JSON.parse(item.content || '[]');
      setOptA(opts[0] || '');
      setOptB(opts[1] || '');
      setOptC(opts[2] || '');
      setOptD(opts[3] || '');
    } catch {
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
    }
    setAnswerIndex(typeof item.answerIndex === 'number' ? item.answerIndex : 0);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setMessage('');

    const payload = {
      type: tab,
      language,
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      content: JSON.stringify([optA.trim(), optB.trim(), optC.trim(), optD.trim()]),
      answerIndex,
    };

    try {
      const url = editingId ? `/api/kids/${editingId}` : '/api/kids';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data?.error || 'Failed to save question');
      } else {
        setMessage(editingId ? 'Question updated!' : 'Question added!');
        resetForm();
        loadItems();
      }
    } catch {
      setMessage('Unexpected error saving question');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this quiz question?')) return;
    try {
      const res = await fetch(`/api/kids/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (editingId === id) resetForm();
        setMessage('Question deleted.');
        loadItems();
      } else {
        setMessage('Failed to delete question');
      }
    } catch {
      setMessage('Failed to delete question');
    }
  };

  const visibleItems = items.filter(
    (i) => i.type === tab && (filterLang === 'All' || i.language === filterLang)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Quiz Manager</h1>
          <p className="text-xs text-slate-500">
            Add, edit, and delete Children&apos;s &amp; Adult Bible Quiz questions across all 10 languages.
          </p>
        </div>
        <Link
          href="/quiz"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
        >
          View Public Quiz Page &rarr;
        </Link>
      </div>

      {/* Add / Edit Form */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setTab('QUIZ'); resetForm(); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === 'QUIZ' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Children&apos;s Quiz
            </button>
            <button
              type="button"
              onClick={() => { setTab('ADULT_QUIZ'); resetForm(); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === 'ADULT_QUIZ' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Adult Quiz
            </button>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {message && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-bold text-[#06295c]">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Language (10 Languages)</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {QUIZ_LANGS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Bible Reference / Subtitle (Optional)</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g., Genesis 1:1"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Question *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter quiz question..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Option A *</label>
              <input required value={optA} onChange={(e) => setOptA(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Option B *</label>
              <input required value={optB} onChange={(e) => setOptB(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Option C *</label>
              <input required value={optC} onChange={(e) => setOptC(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Option D *</label>
              <input required value={optD} onChange={(e) => setOptD(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Correct Answer</label>
              <select
                value={answerIndex}
                onChange={(e) => setAnswerIndex(Number(e.target.value))}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value={0}>Option A</option>
                <option value={1}>Option B</option>
                <option value={2}>Option C</option>
                <option value={3}>Option D</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-60"
            >
              {loading ? 'Saving...' : editingId ? 'Update Question' : 'Add Question'}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Questions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#06295c]">
            {tab === 'QUIZ' ? "Children's Quiz" : 'Adult Quiz'} Questions ({visibleItems.length})
          </h2>
          <select
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="All">All 10 Languages</option>
            {QUIZ_LANGS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-slate-100">
          {visibleItems.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No questions found for this filter.</p>
          ) : (
            visibleItems.map((item, idx) => (
              <div key={item.id} className="py-3 flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-[220px]">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#06295c] text-white text-[11px] font-bold">
                      #{idx + 1}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-[#06295c] text-[11px] font-bold">
                      {item.language}
                    </span>
                    {item.subtitle && <span className="text-xs text-slate-500">{item.subtitle}</span>}
                  </div>
                  <div className="text-sm font-bold text-slate-900">{item.title}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
