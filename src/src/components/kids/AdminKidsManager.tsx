'use client';

import { useEffect, useState } from 'react';

const KIDS_LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;
const MOTIFS = ['creation', 'ark', 'shepherd', 'david', 'star', 'sea', 'lion', 'crown', 'cross', 'dove'] as const;
const PUZZLE_CATS = ['SCRAMBLE', 'RIDDLE', 'VERSE_FILL', 'EMOJI_STORY'] as const;

type KidsType = 'STORY' | 'SONG' | 'VERSE' | 'QUIZ' | 'PUZZLE' | 'COLOUR';
type AdminTab = KidsType | 'ATTEMPTS';

interface KidsItem {
  id: number;
  type: KidsType;
  language: string;
  title: string;
  subtitle?: string | null;
  content: string;
  answerIndex?: number | null;
  extra?: string | null;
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

export default function AdminKidsManager() {
  const [tab, setTab] = useState<AdminTab>('STORY');
  const [language, setLanguage] = useState<string>('Tamil');
  const [filterLang, setFilterLang] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<KidsItem[]>([]);
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [userSummaries, setUserSummaries] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  // Common fields
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Quiz fields
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [answerIndex, setAnswerIndex] = useState(0);

  // Puzzle fields
  const [puzzleCategory, setPuzzleCategory] = useState<string>('RIDDLE');
  const [scrambled, setScrambled] = useState('');
  const [puzzleAnswer, setPuzzleAnswer] = useState('');
  const [puzzleHint, setPuzzleHint] = useState('');

  // Colour Scene fields
  const [motif, setMotif] = useState<string>('creation');
  const [skyColor, setSkyColor] = useState('#38bdf8');
  const [sunColor, setSunColor] = useState('#fde047');
  const [hillsColor, setHillsColor] = useState('#22c55e');
  const [subjectColor, setSubjectColor] = useState('#f97316');
  const [accentColor, setAccentColor] = useState('#ec4899');

  const loadItems = async () => {
    try {
      const res = await fetch('/api/kids', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.items)) setItems(data.items);
    } catch {
      // ignore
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
    loadItems();
    loadAttempts();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setContent('');
    setImageUrl('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setAnswerIndex(0);
    setPuzzleCategory('RIDDLE');
    setScrambled('');
    setPuzzleAnswer('');
    setPuzzleHint('');
    setMotif('creation');
    setSkyColor('#38bdf8');
    setSunColor('#fde047');
    setHillsColor('#22c55e');
    setSubjectColor('#f97316');
    setAccentColor('#ec4899');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEdit = (item: KidsItem) => {
    setTab(item.type);
    setEditingId(item.id);
    setLanguage(item.language || 'English');
    setTitle(item.title || '');
    setSubtitle(item.subtitle || '');
    setMessage('');

    let parsedExtra: any = {};
    try {
      if (item.extra) parsedExtra = JSON.parse(item.extra);
    } catch {
      parsedExtra = {};
    }
    setImageUrl(parsedExtra.imageUrl || '');

    if (item.type === 'QUIZ') {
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
    } else if (item.type === 'PUZZLE') {
      setContent(item.content || '');
      setPuzzleCategory(parsedExtra.category || 'RIDDLE');
      setScrambled(parsedExtra.scrambled || '');
      setPuzzleAnswer(parsedExtra.answer || '');
      setPuzzleHint(parsedExtra.hint || '');
      const opts = Array.isArray(parsedExtra.options) ? parsedExtra.options : [];
      setOptA(opts[0] || '');
      setOptB(opts[1] || '');
      setOptC(opts[2] || '');
      setOptD(opts[3] || '');
    } else if (item.type === 'COLOUR') {
      setContent(parsedExtra.motif || item.content || 'creation');
      setMotif(parsedExtra.motif || item.content || 'creation');
      setSkyColor(parsedExtra.sky || '#38bdf8');
      setSunColor(parsedExtra.sun || '#fde047');
      setHillsColor(parsedExtra.hills || '#22c55e');
      setSubjectColor(parsedExtra.subject || '#f97316');
      setAccentColor(parsedExtra.accent || '#ec4899');
    } else {
      setContent(item.content || '');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'ATTEMPTS') return;
    setLoading(true);
    setMessage('');

    let payloadContent = content.trim();
    let extra: string | null = null;

    if (tab === 'STORY') {
      if (imageUrl.trim()) {
        extra = JSON.stringify({ imageUrl: imageUrl.trim() });
      }
    } else if (tab === 'QUIZ') {
      payloadContent = JSON.stringify([optA.trim(), optB.trim(), optC.trim(), optD.trim()]);
    } else if (tab === 'PUZZLE') {
      const opts = [optA.trim(), optB.trim(), optC.trim(), optD.trim()].filter(Boolean);
      extra = JSON.stringify({
        category: puzzleCategory,
        scrambled: scrambled.trim() || null,
        options: opts.length > 0 ? opts : null,
        answer: puzzleAnswer.trim(),
        hint: puzzleHint.trim(),
      });
    } else if (tab === 'COLOUR') {
      payloadContent = motif;
      extra = JSON.stringify({
        motif,
        sky: skyColor,
        sun: sunColor,
        hills: hillsColor,
        subject: subjectColor,
        accent: accentColor,
        imageUrl: imageUrl.trim() || null,
      });
    }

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
          content: payloadContent,
          answerIndex: tab === 'QUIZ' ? answerIndex : null,
          extra,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to save');
      } else {
        const wasEditing = Boolean(editingId);
        resetForm();
        setMessage(
          wasEditing
            ? `Updated ${language} ${tab.toLowerCase()} successfully!`
            : `Added ${language} ${tab.toLowerCase()} successfully!`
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
    if (!confirm('Delete this item permanently?')) return;
    const res = await fetch(`/api/kids/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      setItems((prev) => prev.filter((i) => i.id !== id));
      setMessage('Deleted item successfully.');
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

  const countByType = (t: KidsType) => items.filter((i) => i.type === t).length;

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

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['STORY', `📖 Stories (${countByType('STORY')})`],
                ['SONG', `🎵 Songs (${countByType('SONG')})`],
                ['VERSE', `⭐ Verses (${countByType('VERSE')})`],
                ['QUIZ', `🎮 Quiz (${countByType('QUIZ')})`],
                ['PUZZLE', `🧩 Puzzles (${countByType('PUZZLE')})`],
                ['COLOUR', `🎨 Colour Pages (${countByType('COLOUR')})`],
                ['ATTEMPTS', `📊 Quiz & Login Tracker (${attempts.length})`],
              ] as Array<[AdminTab, string]>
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
                  tab === key
                    ? 'bg-[#06295c] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 text-amber-800 hover:bg-amber-200 transition"
          >
            ↺ Restore Missing 50 Defaults
          </button>
        </div>

        {tab !== 'ATTEMPTS' && (
          <>
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <h2 className="text-base font-extrabold text-[#06295c]">
                {editingId ? `✏️ Editing Item #${editingId}` : `➕ Add New ${tab}`}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-200 text-slate-700 hover:bg-slate-300"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-semibold"
                  >
                    {KIDS_LANGS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {tab === 'QUIZ'
                      ? 'Quiz Question'
                      : tab === 'VERSE'
                      ? 'Verse Reference (e.g. John 3:16)'
                      : 'Title'}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      tab === 'QUIZ'
                        ? 'e.g. Who built the ark?'
                        : tab === 'VERSE'
                        ? 'e.g. John 3:16'
                        : 'Enter title...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {tab === 'SONG' ? 'Category / Subtitle' : 'Bible Reference / Subtitle'}
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Genesis 6 or Action Song"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {(tab === 'STORY' || tab === 'COLOUR') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Realistic Story Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://... or upload an image file →"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Or Upload Realistic AI Image from PC
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#06295c] file:text-white file:font-bold"
                    />
                  </div>
                </div>
              )}

              {tab === 'QUIZ' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                    <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                    <input required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                    <input required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Correct Option</label>
                    <select
                      value={answerIndex}
                      onChange={(e) => setAnswerIndex(Number(e.target.value))}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value={0}>Option A</option>
                      <option value={1}>Option B</option>
                      <option value={2}>Option C</option>
                      <option value={3}>Option D</option>
                    </select>
                  </div>
                </div>
              )}

              {tab === 'PUZZLE' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Puzzle Type</label>
                      <select
                        value={puzzleCategory}
                        onChange={(e) => setPuzzleCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        {PUZZLE_CATS.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Answer</label>
                      <input
                        required
                        value={puzzleAnswer}
                        onChange={(e) => setPuzzleAnswer(e.target.value)}
                        placeholder="Exact answer..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Hint</label>
                      <input
                        value={puzzleHint}
                        onChange={(e) => setPuzzleHint(e.target.value)}
                        placeholder="Helpful clue..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Puzzle prompt / riddle / emoji clues..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  {puzzleCategory === 'SCRAMBLE' ? (
                    <input
                      value={scrambled}
                      onChange={(e) => setScrambled(e.target.value)}
                      placeholder="Scrambled letters (e.g. H O A N)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                      <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                      <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                      <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                    </div>
                  )}
                </div>
              )}

              {tab === 'COLOUR' && (
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Motif</label>
                    <select
                      value={motif}
                      onChange={(e) => setMotif(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      {MOTIFS.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Sky</label>
                    <input type="color" value={skyColor} onChange={(e) => setSkyColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Sun</label>
                    <input type="color" value={sunColor} onChange={(e) => setSunColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Hills / Sea</label>
                    <input type="color" value={hillsColor} onChange={(e) => setHillsColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Subject</label>
                    <input type="color" value={subjectColor} onChange={(e) => setSubjectColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Accent</label>
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-300" />
                  </div>
                </div>
              )}

              {(tab === 'STORY' || tab === 'SONG' || tab === 'VERSE') && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {tab === 'STORY' ? 'Full Story Content' : tab === 'SONG' ? 'Song Lyrics' : 'Memory Verse Text'}
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write full content here..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-[#06295c] font-extrabold text-sm transition"
                >
                  {loading ? 'Saving...' : editingId ? '💾 Save Changes' : `➕ Add ${tab}`}
                </button>
                {message && <span className="text-sm font-bold text-emerald-700">{message}</span>}
              </div>
            </form>
          </>
        )}
      </div>

      {/* Quiz & Login Tracker Tab */}
      {tab === 'ATTEMPTS' ? (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-extrabold text-[#06295c]">
                Logged-in Users &amp; Quiz Participants ({userSummaries.length})
              </h3>
              {attempts.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleDeleteAttempt()}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold"
                >
                  Clear All Logs
                </button>
              )}
            </div>

            {userSummaries.length === 0 ? (
              <p className="text-sm text-slate-500">
                No quiz attempts recorded yet. When users answer Bible Quiz questions on /kids, their login name, email, and correct/wrong scores appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Answered</th>
                      <th className="py-2 pr-4 text-emerald-700">Correct ✓</th>
                      <th className="py-2 pr-4 text-rose-600">Wrong ✗</th>
                      <th className="py-2">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userSummaries.map((u, idx) => (
                      <tr key={idx} className="border-b border-slate-100">
                        <td className="py-2.5 pr-4 font-bold text-[#06295c]">{u.userName}</td>
                        <td className="py-2.5 pr-4 text-slate-600">{u.userEmail}</td>
                        <td className="py-2.5 pr-4 font-semibold">{u.total}</td>
                        <td className="py-2.5 pr-4 font-bold text-emerald-700">{u.correct}</td>
                        <td className="py-2.5 pr-4 font-bold text-rose-600">{u.wrong}</td>
                        <td className="py-2.5 font-extrabold text-[#06295c]">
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
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-base font-extrabold text-[#06295c]">
                Detailed Quiz Answer Log ({attempts.length})
              </h3>
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {attempts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            a.isCorrect
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {a.isCorrect ? '✓ Correct' : '✗ Wrong'}
                        </span>
                        <span className="font-bold text-xs text-[#06295c]">{a.userName}</span>
                        {a.userEmail && (
                          <span className="text-xs text-slate-500">({a.userEmail})</span>
                        )}
                        <span className="text-[11px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                          {a.language}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 mt-1">{a.quizTitle}</p>
                      <p className="text-xs text-slate-500">
                        Answer: <span className="font-bold">{a.selectedAnswer}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAttempt(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold shrink-0"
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
        /* Existing Items List with Edit & Delete */
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-[#06295c]">
              Manage {tab} Items ({filtered.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or text..."
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
              />
              {['All', ...KIDS_LANGS].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setFilterLang(l)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    filterLang === l ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-slate-500">No items match your filter.</p>
          ) : (
            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {filtered.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-4 p-4 rounded-xl border ${
                    editingId === item.id
                      ? 'bg-amber-50 border-amber-400'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                        {item.language}
                      </span>
                      <span className="font-bold text-[#06295c] text-sm">{item.title}</span>
                      {item.subtitle && (
                        <span className="text-xs text-slate-500">({item.subtitle})</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.content}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold"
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
