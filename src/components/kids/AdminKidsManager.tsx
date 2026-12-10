'use client';

import { useEffect, useState } from 'react';

const KIDS_LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;

interface KidsItem {
  id: number;
  type: 'STORY' | 'SONG' | 'VERSE' | 'QUIZ';
  language: string;
  title: string;
  subtitle?: string | null;
  content: string;
  answerIndex?: number | null;
}

export default function AdminKidsManager() {
  const [tab, setTab] = useState<'STORY' | 'SONG' | 'VERSE' | 'QUIZ'>('STORY');
  const [language, setLanguage] = useState<string>('Tamil');
  const [filterLang, setFilterLang] = useState<string>('All');
  const [items, setItems] = useState<KidsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [answerIndex, setAnswerIndex] = useState(0);

  const loadItems = async () => {
    try {
      const res = await fetch('/api/kids', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.items)) setItems(data.items);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const resetForm = () => {
    setTitle('');
    setSubtitle('');
    setContent('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setAnswerIndex(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const payloadContent =
      tab === 'QUIZ'
        ? JSON.stringify([optA.trim(), optB.trim(), optC.trim(), optD.trim()])
        : content.trim();

    try {
      const res = await fetch('/api/kids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: tab,
          language,
          title: title.trim(),
          subtitle: subtitle.trim() || null,
          content: payloadContent,
          answerIndex: tab === 'QUIZ' ? answerIndex : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to save');
      } else {
        resetForm();
        setMessage(`Saved ${language} ${tab.toLowerCase()} successfully!`);
        await loadItems();
      }
    } catch {
      setMessage('Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this item?')) return;
    const res = await fetch(`/api/kids/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const filtered = items.filter(
    (i) => i.type === tab && (filterLang === 'All' || i.language === filterLang)
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            ['STORY', '📖 Bible Stories'],
            ['SONG', '🎵 Kids Songs'],
            ['VERSE', '⭐ Memory Verses'],
            ['QUIZ', '🎮 Bible Quiz'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key as any);
                setMessage('');
                resetForm();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === key ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-600 mr-1">Language:</span>
          {KIDS_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLanguage(l)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                language === l ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[#06295c] text-xs font-bold">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'STORY' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`Story Title (${language})`}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Bible Reference / Lesson"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <textarea
                required
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Write the Bible story in ${language}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </>
          )}

          {tab === 'SONG' && (
            <>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`Kids Song Title (${language})`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <textarea
                required
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Paste Kids Song Lyrics in ${language}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </>
          )}

          {tab === 'VERSE' && (
            <>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`Bible Reference (${language})`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <textarea
                required
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Memory Verse Text in ${language}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </>
          )}

          {tab === 'QUIZ' && (
            <>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`Quiz Question in ${language}`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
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
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
          >
            {loading ? 'Saving...' : `Add ${language} ${tab.toLowerCase()}`}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#06295c]">
            Saved {tab} Entries ({filtered.length})
          </h2>
          <select
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
          >
            <option value="All">All Languages</option>
            {KIDS_LANGS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-500">No entries yet. Use the form above to add your own!</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                      {item.language || 'English'}
                    </span>
                    <span className="font-bold text-sm text-[#06295c]">{item.title}</span>
                  </div>
                  {item.subtitle && <div className="text-xs text-slate-500 font-semibold mt-0.5">{item.subtitle}</div>}
                  <p className="text-xs text-slate-600 mt-1 whitespace-pre-wrap">{item.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="px-3 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
