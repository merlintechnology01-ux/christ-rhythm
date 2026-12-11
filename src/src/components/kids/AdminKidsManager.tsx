'use client';

import { useEffect, useState } from 'react';
import SectionPublishBar from '@/components/admin/SectionPublishBar';

const KIDS_LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;
const MOTIFS = ['creation', 'ark', 'shepherd', 'david', 'star', 'sea', 'lion', 'crown', 'cross', 'dove'] as const;
const PUZZLE_CATS = ['SCRAMBLE', 'RIDDLE', 'VERSE_FILL', 'EMOJI_STORY'] as const;

type KidsType = 'STORY' | 'SONG' | 'VERSE' | 'PUZZLE' | 'COLOUR';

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

export default function AdminKidsManager() {
  const [tab, setTab] = useState<KidsType>('STORY');
  const [language, setLanguage] = useState<string>('Tamil');
  const [filterLang, setFilterLang] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<KidsItem[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [hiddenMap, setHiddenMap] = useState<Record<string, boolean>>({});
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');

  const [puzzleCategory, setPuzzleCategory] = useState<string>('RIDDLE');
  const [scrambled, setScrambled] = useState('');
  const [puzzleAnswer, setPuzzleAnswer] = useState('');
  const [puzzleHint, setPuzzleHint] = useState('');

  const [motif, setMotif] = useState<string>('creation');
  const [skyColor, setSkyColor] = useState('#38bdf8');
  const [sunColor, setSunColor] = useState('#fde047');
  const [hillsColor, setHillsColor] = useState('#22c55e');
  const [subjectColor, setSubjectColor] = useState('#f97316');
  const [accentColor, setAccentColor] = useState('#ec4899');

  const loadItems = async () => {
    setFetching(true);
    try {
      const res = await fetch('/api/kids', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.items)) {
        setItems(
          data.items.filter((i: any) =>
            ['STORY', 'SONG', 'VERSE', 'PUZZLE', 'COLOUR'].includes(i.type)
          )
        );
      } else if (data?.error) {
        setMessage(data.error);
      }
    } catch {
      setMessage('Could not load items from database.');
    } finally {
      setFetching(false);
    }
  };

  const loadVisibility = async () => {
    try {
      const res = await fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data?.hidden) setHiddenMap(data.hidden);
    } catch {
      // ignore
    }
  };

  const toggleItemVisibility = async (id: number, nextHidden: boolean) => {
    setTogglingId(id);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: `kids_item_${id}`, isHidden: nextHidden }),
      });
      const data = await res.json();
      if (res.ok && data?.hidden) {
        setHiddenMap(data.hidden);
        window.dispatchEvent(new Event('visibility-updated'));
      } else if (data?.error) {
        setMessage(data.error);
      }
    } catch {
      setMessage('Network error updating item visibility.');
    } finally {
      setTogglingId(null);
    }
  };

  useEffect(() => {
    loadItems();
    loadVisibility();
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

    if (item.type === 'PUZZLE') {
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
    setLoading(true);
    setMessage('');

    let payloadContent = content.trim();
    let extra: string | null = null;

    if (tab === 'STORY') {
      if (imageUrl.trim()) {
        extra = JSON.stringify({ imageUrl: imageUrl.trim() });
      }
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

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-600 bg-slate-800 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400';

  return (
    <div className="space-y-6 text-white">
      <SectionPublishBar sectionKey="kids" title="Christ Kids" />

      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['STORY', `📖 Stories (${countByType('STORY')})`],
                ['SONG', `🎵 Songs (${countByType('SONG')})`],
                ['VERSE', `⭐ Verses (${countByType('VERSE')})`],
                ['PUZZLE', `🧩 Puzzles (${countByType('PUZZLE')})`],
                ['COLOUR', `🎨 Colour Pages (${countByType('COLOUR')})`],
              ] as Array<[KidsType, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  resetForm();
                  setMessage('');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  tab === key
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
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

        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <h2 className="text-base font-extrabold text-white">
            {editingId ? `✏️ Editing Item #${editingId}` : `➕ Add New ${tab}`}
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
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={inputCls}
              >
                {KIDS_LANGS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {tab === 'VERSE' ? 'Verse Reference (e.g. John 3:16)' : 'Title'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tab === 'VERSE' ? 'e.g. John 3:16' : 'Enter title...'}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {tab === 'SONG' ? 'Category / Subtitle' : 'Bible Reference / Subtitle'}
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Genesis 6 or Action Song"
                className={inputCls}
              />
            </div>
          </div>

          {(tab === 'STORY' || tab === 'COLOUR') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Realistic Story Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... or upload an image file →"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Or Upload Realistic Image from PC
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-amber-400 file:text-[#06295c] file:font-bold"
                />
              </div>
            </div>
          )}

          {tab === 'PUZZLE' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Puzzle Type</label>
                  <select
                    value={puzzleCategory}
                    onChange={(e) => setPuzzleCategory(e.target.value)}
                    className={inputCls}
                  >
                    {PUZZLE_CATS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Answer</label>
                  <input required value={puzzleAnswer} onChange={(e) => setPuzzleAnswer(e.target.value)} placeholder="Exact answer..." className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Hint</label>
                  <input value={puzzleHint} onChange={(e) => setPuzzleHint(e.target.value)} placeholder="Helpful clue..." className={inputCls} />
                </div>
              </div>
              <textarea
                required
                rows={2}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Puzzle prompt / riddle / emoji clues..."
                className={inputCls}
              />
              {puzzleCategory === 'SCRAMBLE' ? (
                <input value={scrambled} onChange={(e) => setScrambled(e.target.value)} placeholder="Scrambled letters (e.g. H O A N)" className={inputCls} />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className={inputCls} />
                  <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className={inputCls} />
                  <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className={inputCls} />
                  <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className={inputCls} />
                </div>
              )}
            </div>
          )}

          {tab === 'COLOUR' && (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Motif</label>
                <select value={motif} onChange={(e) => setMotif(e.target.value)} className={inputCls}>
                  {MOTIFS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Sky</label>
                <input type="color" value={skyColor} onChange={(e) => setSkyColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-600 bg-slate-800" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Sun</label>
                <input type="color" value={sunColor} onChange={(e) => setSunColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-600 bg-slate-800" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Hills / Sea</label>
                <input type="color" value={hillsColor} onChange={(e) => setHillsColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-600 bg-slate-800" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Subject</label>
                <input type="color" value={subjectColor} onChange={(e) => setSubjectColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-600 bg-slate-800" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Accent</label>
                <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-full h-10 rounded-xl border border-slate-600 bg-slate-800" />
              </div>
            </div>
          )}

          {(tab === 'STORY' || tab === 'SONG' || tab === 'VERSE') && (
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {tab === 'STORY' ? 'Full Story Content' : tab === 'SONG' ? 'Song Lyrics' : 'Memory Verse Text'}
              </label>
              <textarea
                required
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write full content here..."
                className={inputCls}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
            >
              {loading ? 'Saving...' : editingId ? '💾 Save Changes' : `➕ Add ${tab}`}
            </button>
            {message && <span className="text-sm font-bold text-amber-300">{message}</span>}
          </div>
        </form>
      </div>

      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-white">
            SAVED {tab} ENTRIES ({filtered.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or text..."
              className="px-3 py-1.5 rounded-xl border border-slate-600 bg-slate-800 text-white text-xs"
            />
            {['All', ...KIDS_LANGS].map((l) => (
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
          <p className="text-sm text-slate-400">Loading items from database...</p>
        ) : filtered.length === 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-400">No items match your filter.</p>
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="px-4 py-2 rounded-xl bg-amber-400 text-[#06295c] text-xs font-extrabold"
            >
              Restore Default Items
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
                    {item.subtitle && (
                      <span className="text-xs text-amber-300">({item.subtitle})</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.content}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <span
                    className={`px-2 py-1 rounded-lg text-[10px] font-extrabold ${
                      hiddenMap[`kids_item_${item.id}`]
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {hiddenMap[`kids_item_${item.id}`] ? '🔴 Hidden' : '🟢 Live'}
                  </span>
                  <button
                    type="button"
                    disabled={togglingId === item.id || !hiddenMap[`kids_item_${item.id}`]}
                    onClick={() => toggleItemVisibility(item.id, false)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                      !hiddenMap[`kids_item_${item.id}`]
                        ? 'bg-emerald-500/15 text-emerald-300/60 cursor-default'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    }`}
                  >
                    🚀 Publish
                  </button>
                  <button
                    type="button"
                    disabled={togglingId === item.id || Boolean(hiddenMap[`kids_item_${item.id}`])}
                    onClick={() => toggleItemVisibility(item.id, true)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                      hiddenMap[`kids_item_${item.id}`]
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
    </div>
  );
}
