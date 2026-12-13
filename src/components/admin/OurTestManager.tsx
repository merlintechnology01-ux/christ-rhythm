'use client';

import { useEffect, useState } from 'react';

export type TestItem = {
  id: string;
  question: string;
  answer: string;
  category: 'Adult' | 'Children' | 'Daily';
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_our_tests_v1';

const DEFAULT_TESTS: TestItem[] = [
  {
    id: 'test-1',
    question: 'Who built the ark as commanded by God?',
    answer: 'Noah',
    category: 'Children',
    status: 'PUBLISHED',
  },
  {
    id: 'test-2',
    question: 'Which book of the Bible has the most chapters?',
    answer: 'Psalms (150 chapters)',
    category: 'Adult',
    status: 'PUBLISHED',
  },
];

export default function OurTestManager() {
  const [items, setItems] = useState<TestItem[]>(DEFAULT_TESTS);
  const [toast, setToast] = useState('');

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState<'Adult' | 'Children' | 'Daily'>('Adult');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQ, setEditQ] = useState('');
  const [editA, setEditA] = useState('');
  const [editCat, setEditCat] = useState<'Adult' | 'Children' | 'Daily'>('Adult');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TestItem[];
        if (Array.isArray(parsed) && parsed.length > 0) setItems(parsed);
      }
    } catch {
      // keep defaults
    }
  }, []);

  const persist = (next: TestItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const entry: TestItem = {
      id: `test-${Date.now()}`,
      question: question.trim(),
      answer: answer.trim(),
      category,
      status: 'PUBLISHED',
    };
    persist([entry, ...items]);
    setQuestion('');
    setAnswer('');
    flash('Added new test item.');
  };

  const startEdit = (it: TestItem) => {
    setEditingId(it.id);
    setEditQ(it.question);
    setEditA(it.answer);
    setEditCat(it.category);
  };

  const saveEdit = (id: string) => {
    if (!editQ.trim() || !editA.trim()) return;
    persist(
      items.map((it) =>
        it.id === id
          ? { ...it, question: editQ.trim(), answer: editA.trim(), category: editCat }
          : it
      )
    );
    setEditingId(null);
    flash('Test item updated.');
  };

  const toggleStatus = (id: string) => {
    const next: TestItem[] = items.map((it) =>
      it.id === id
        ? { ...it, status: it.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED' }
        : it
    );
    persist(next);
  };

  const removeItem = (id: string) => {
    persist(items.filter((it) => it.id !== id));
    flash('Test item deleted.');
  };

  return (
    <div className="space-y-6">
      {toast ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {toast}
        </div>
      ) : null}

      <form onSubmit={handleAdd} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-[#06295c]">Add New Test / Quiz Item</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Question *"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
            required
          />
          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Answer *"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'Adult' | 'Children' | 'Daily')}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          >
            <option value="Adult">Adult</option>
            <option value="Children">Children</option>
            <option value="Daily">Daily</option>
          </select>
        </div>
        <button
          type="submit"
          className="px-5 py-2 rounded-xl bg-[#06295c] hover:bg-[#0b3d85] text-white text-xs font-bold"
        >
          + Add Test
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
        {items.map((it) => {
          const isEditing = editingId === it.id;
          return (
            <div key={it.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                  <input value={editQ} onChange={(e) => setEditQ(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <input value={editA} onChange={(e) => setEditA(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <select value={editCat} onChange={(e) => setEditCat(e.target.value as 'Adult' | 'Children' | 'Daily')} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900">
                    <option value="Adult">Adult</option>
                    <option value="Children">Children</option>
                    <option value="Daily">Daily</option>
                  </select>
                </div>
              ) : (
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{it.question}</p>
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                      {it.category}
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
                  <p className="text-xs text-slate-500 mt-0.5">Answer: {it.answer}</p>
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
