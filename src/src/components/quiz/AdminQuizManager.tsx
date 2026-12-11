'use client';

import { useEffect, useState } from 'react';

const LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;
type QuizTab = 'QUIZ' | 'ADULT_QUIZ' | 'ATTEMPTS';

interface QuizItem {
  id: number;
  type: 'QUIZ' | 'ADULT_QUIZ';
  language: string;
  title: string;
  subtitle?: string | null;
  content: string;
  answerIndex?: number | null;
}

interface UserSummary {
  userName: string;
  userEmail: string;
  total: number;
  correct: number;
  wrong: number;
  lastActive: string;
}

interface AttemptRow {
  id: number;
  userName: string;
  userEmail: string | null;
  quizId: number;
  quizTitle: string;
  category: string;
  language: string;
  selectedAnswer: string;
  isCorrect: boolean;
  createdAt: string;
}

export default function AdminQuizManager() {
  const [tab, setTab] = useState<QuizTab>('QUIZ');
  const [language, setLanguage] = useState<string>('Tamil');
  const [filterLang, setFilterLang] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<QuizItem[]>([]);
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [userSummaries, setUserSummaries] = useState<UserSummary[]>([]);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [savingVis, setSavingVis] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [answerIndex, setAnswerIndex] = useState(0);

  const loadVisibility = async () => {
    try {
      const res = await fetch('/api/admin/visibility', { cache: 'no-store' });
      const data = await res.json();
      if (data?.hidden) { setHidden(data.hidden); window.dispatchEvent(new Event('visibility-updated')); }
    } catch {
      // ignore
    }
  };

  const toggleVisibility = async (key: 'quiz' | 'quiz_children' | 'quiz_adult') => {
    setSavingVis(key);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, isHidden: !hidden[key] }),
      });
      const data = await res.json();
      if (data?.hidden) { setHidden(data.hidden); window.dispatchEvent(new Event('visibility-updated')); }
    } finally {
      setSavingVis(null);
    }
  };

  const toggleItemVisibility = async (id: number, nextHidden: boolean) => {
    const key = `kids_item_${id}`;
    setSavingVis(key);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, isHidden: nextHidden }),
      });
      const data = await res.json();
      if (res.ok && data?.hidden) {
        setHidden(data.hidden);
        window.dispatchEvent(new Event('visibility-updated'));
      } else if (data?.error) {
        setMessage(data.error);
      }
    } finally {
      setSavingVis(null);
    }
  };

  const loadItems = async () => {
    setFetching(true);
    try {
      const res = await fetch('/api/kids', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.items)) {
        setItems(data.items.filter((i: any) => i.type === 'QUIZ' || i.type === 'ADULT_QUIZ'));
      }
    } catch {
      setMessage('Could not load quiz questions from database.');
    } finally {
      setFetching(false);
    }
  };

  const loadAttempts = async () => {
    try {
      const res = await fetch('/api/kids/attempts', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.attempts)) setAttempts(data.attempts);
      if (Array.isArray(data?.users)) setUserSummaries(data.users);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadVisibility();
    loadItems();
    loadAttempts();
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

  const startEdit = (item: QuizItem) => {
    setTab(item.type);
    setEditingId(item.id);
    setLanguage(item.language || 'English');
    setTitle(item.title || '');
    setSubtitle(item.subtitle || '');
    setMessage('');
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
    setAnswerIndex(item.answerIndex ?? 0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'ATTEMPTS') return;
    setLoading(true);
    setMessage('');
    try {
      const url = editingId ? `/api/kids/${editingId}` : '/api/kids';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: tab,
          language,
          title: title.trim(),
          subtitle: subtitle.trim() || null,
          content: JSON.stringify([optA.trim(), optB.trim(), optC.trim(), optD.trim()]),
          answerIndex,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to save question');
      } else {
        const wasEditing = Boolean(editingId);
        resetForm();
        setMessage(
          wasEditing
            ? `Updated ${language} quiz question!`
            : `Added ${language} quiz question!`
        );
        await loadItems();
      }
    } catch {
      setMessage('Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this quiz question permanently?')) return;
    const res = await fetch(`/api/kids/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      setItems((prev) => prev.filter((i) => i.id !== id));
      setMessage('Deleted quiz question.');
    }
  };

  const handleDeleteAttempt = async (id?: number) => {
    const msg = id ? 'Delete this quiz attempt?' : 'Clear all quiz tracking records?';
    if (!confirm(msg)) return;
    const url = id ? `/api/kids/attempts?id=${id}` : '/api/kids/attempts';
    const res = await fetch(url, { method: 'DELETE' });
    if (res.ok) await loadAttempts();
  };

  const handleRestoreDefaults = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/kids', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore_defaults' }),
      });
      const data = await res.json();
      setMessage(`Restored ${data.restored ?? 0} missing default items.`);
      await loadItems();
    } catch {
      setMessage('Failed to restore defaults');
    } finally {
      setLoading(false);
    }
  };

  const countByType = (t: 'QUIZ' | 'ADULT_QUIZ') => items.filter((i) => i.type === t).length;

  const filtered = items.filter((i) => {
    if (i.type !== tab) return false;
    if (filterLang !== 'All' && i.language !== filterLang) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        i.title.toLowerCase().includes(q) ||
        (i.subtitle || '').toLowerCase().includes(q) ||
        i.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-600 bg-slate-800 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400';

  return (
    <div className="space-y-6 text-white">
      {/* Hide / Release Controls right inside Bible Quiz Admin */}
      <div className="bg-slate-900 rounded-2xl p-5 border border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-3">
        {(
          [
            ['quiz', '🎮 Bible Quiz (Overall)', 'Header Quiz menu & /quiz page'],
            ['quiz_children', "🧒 Children's Quiz", 'Children’s Bible Quiz section'],
            ['quiz_adult', '🧑 Adult Quiz', 'Adult Bible Quiz section'],
          ] as Array<['quiz' | 'quiz_children' | 'quiz_adult', string, string]>
        ).map(([key, label, desc]) => {
          const isHidden = Boolean(hidden[key]);
          return (
            <div
              key={key}
              className={`rounded-xl p-4 border flex items-center justify-between gap-3 ${
                isHidden ? 'bg-rose-950/30 border-rose-500/40' : 'bg-slate-800/70 border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isHidden ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {isHidden ? 'Hidden' : 'Live'}
                  </span>
                  <span className="text-xs font-extrabold text-white">{label}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{desc}</p>
              </div>
              <button
                type="button"
                disabled={savingVis === key}
                onClick={() => toggleVisibility(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold shrink-0 ${
                  isHidden
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                }`}
              >
                {savingVis === key ? '...' : isHidden ? '👁️ Release' : '🙈 Hide'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Main Quiz Tabs & Add/Edit Form */}
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['QUIZ', `🧒 Children's Quiz (${countByType('QUIZ')})`],
                ['ADULT_QUIZ', `🧑 Adult Quiz (${countByType('ADULT_QUIZ')})`],
                ['ATTEMPTS', `📊 Quiz & Login Tracker (${attempts.length})`],
              ] as Array<[QuizTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  resetForm();
                  setMessage('');
                  if (key === 'ATTEMPTS') loadAttempts();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  tab === key ? 'bg-blue-600 text-white shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRestoreDefaults}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 text-[#06295c] hover:bg-amber-300 transition"
          >
            ↺ Restore Missing Defaults
          </button>
        </div>

        {tab !== 'ATTEMPTS' && (
          <>
            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <h2 className="text-base font-extrabold text-white">
                {editingId
                  ? `✏️ Editing Question #${editingId}`
                  : tab === 'ADULT_QUIZ'
                  ? '➕ Add Adult Quiz Question'
                  : "➕ Add Children's Quiz Question"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-700 text-slate-200 hover:bg-slate-600"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Language</label>
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} className={inputCls}>
                    {LANGS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Question</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter Bible quiz question..."
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Bible Reference</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Genesis 6 or Romans 8"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className={inputCls} />
                <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className={inputCls} />
                <input required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className={inputCls} />
                <input required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className={inputCls} />
              </div>

              <div className="max-w-xs">
                <label className="block text-xs font-bold text-slate-300 mb-1">Correct Option</label>
                <select
                  value={answerIndex}
                  onChange={(e) => setAnswerIndex(Number(e.target.value))}
                  className={inputCls}
                >
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
                >
                  {loading ? 'Saving...' : editingId ? '💾 Save Changes' : '➕ Add Question'}
                </button>
                {message && <span className="text-sm font-bold text-amber-300">{message}</span>}
              </div>
            </form>
          </>
        )}
      </div>

      {/* Tracker OR Question List */}
      {tab === 'ATTEMPTS' ? (
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-extrabold text-white">
                Logged-in Users &amp; Quiz Participants ({userSummaries.length})
              </h3>
              {attempts.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleDeleteAttempt()}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-bold"
                >
                  Clear All Logs
                </button>
              )}
            </div>

            {userSummaries.length === 0 ? (
              <p className="text-sm text-slate-400">
                No quiz attempts recorded yet. When visitors answer questions on /quiz, their name, email, and correct/wrong scores appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Answered</th>
                      <th className="py-2 pr-4 text-emerald-400">Correct ✓</th>
                      <th className="py-2 pr-4 text-rose-400">Wrong ✗</th>
                      <th className="py-2">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userSummaries.map((u, idx) => (
                      <tr key={idx} className="border-b border-slate-800">
                        <td className="py-2.5 pr-4 font-bold text-white">{u.userName}</td>
                        <td className="py-2.5 pr-4 text-slate-300">{u.userEmail}</td>
                        <td className="py-2.5 pr-4 font-semibold">{u.total}</td>
                        <td className="py-2.5 pr-4 font-bold text-emerald-400">{u.correct}</td>
                        <td className="py-2.5 pr-4 font-bold text-rose-400">{u.wrong}</td>
                        <td className="py-2.5 font-extrabold text-amber-300">
                          {u.total > 0 ? Math.round((u.correct / u.total) * 100) : 0}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {attempts.length > 0 && (
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-sm space-y-3">
              <h3 className="text-base font-extrabold text-white">
                Detailed Quiz Answer Log ({attempts.length})
              </h3>
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {attempts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-800/70 border border-slate-700"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            a.isCorrect ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {a.isCorrect ? '✓ Correct' : '✗ Wrong'}
                        </span>
                        <span className="font-bold text-xs text-white">{a.userName}</span>
                        {a.userEmail && <span className="text-xs text-slate-400">({a.userEmail})</span>}
                        <span className="text-[11px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-bold">
                          {a.category === 'ADULT_QUIZ' ? 'Adult' : 'Children'} • {a.language}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-200 mt-1">{a.quizTitle}</p>
                      <p className="text-xs text-slate-400">
                        Answer: <span className="font-bold text-amber-300">{a.selectedAnswer}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAttempt(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-bold shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-white">
              {tab === 'ADULT_QUIZ' ? 'ADULT QUIZ QUESTIONS' : "CHILDREN'S QUIZ QUESTIONS"} ({filtered.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search question..."
                className="px-3 py-1.5 rounded-xl border border-slate-600 bg-slate-800 text-white text-xs"
              />
              {['All', ...LANGS].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setFilterLang(l)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    filterLang === l ? 'bg-amber-400 text-[#06295c]' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {fetching ? (
            <p className="text-sm text-slate-400">Loading quiz questions...</p>
          ) : filtered.length === 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-400">No questions match your filter.</p>
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="px-4 py-2 rounded-xl bg-amber-400 text-[#06295c] text-xs font-extrabold"
              >
                Restore Default Questions
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {filtered.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-4 p-4 rounded-xl border ${
                    editingId === item.id
                      ? 'bg-amber-950/40 border-amber-400'
                      : 'bg-slate-800/60 border-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[11px] font-bold">
                        {item.language}
                      </span>
                      <span className="font-bold text-white text-sm">{item.title}</span>
                      {item.subtitle && <span className="text-xs text-amber-300">({item.subtitle})</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <span
                      className={`px-2 py-1 rounded-lg text-[10px] font-extrabold ${
                        hidden[`kids_item_${item.id}`]
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {hidden[`kids_item_${item.id}`] ? '🔴 Hidden' : '🟢 Live'}
                    </span>
                    <button
                      type="button"
                      disabled={savingVis === `kids_item_${item.id}` || !hidden[`kids_item_${item.id}`]}
                      onClick={() => toggleItemVisibility(item.id, false)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                        !hidden[`kids_item_${item.id}`]
                          ? 'bg-emerald-500/15 text-emerald-300/60 cursor-default'
                          : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      }`}
                    >
                      🚀 Publish
                    </button>
                    <button
                      type="button"
                      disabled={savingVis === `kids_item_${item.id}` || Boolean(hidden[`kids_item_${item.id}`])}
                      onClick={() => toggleItemVisibility(item.id, true)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                        hidden[`kids_item_${item.id}`]
                          ? 'bg-rose-500/30 text-rose-200 cursor-default'
                          : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                      }`}
                    >
                      🙈 Hide
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 text-xs font-bold"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-bold"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
