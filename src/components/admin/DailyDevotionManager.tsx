'use client';

import { useEffect, useState } from 'react';
import type { DevotionEntry } from '@/lib/dailyDevotionData';

const STORAGE_KEY = 'cr_devotions_v2';

export default function DailyDevotionManager({
  initialEntries,
}: {
  initialEntries: DevotionEntry[];
}) {
  const [items, setItems] = useState<DevotionEntry[]>(initialEntries);
  const [expandedId, setExpandedId] = useState<number | null>(initialEntries[0]?.id ?? null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [toast, setToast] = useState('');

  // Add form state
  const [dateLabel, setDateLabel] = useState('');
  const [title, setTitle] = useState('');
  const [verse, setVerse] = useState('');
  const [reference, setReference] = useState('');
  const [devotion, setDevotion] = useState('');
  const [poem, setPoem] = useState('');
  const [shortStory, setShortStory] = useState('');
  const [commentary, setCommentary] = useState('');

  // Edit form state
  const [draft, setDraft] = useState<DevotionEntry | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DevotionEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
          return;
        }
      }
    } catch {
      // keep initialEntries
    }
  }, []);

  const persist = (next: DevotionEntry[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !verse.trim()) return;
    const nextId = items.reduce((m, it) => Math.max(m, it.id), 0) + 1;
    const entry: DevotionEntry = {
      id: nextId,
      dateLabel: dateLabel.trim() || `Day ${nextId}`,
      title: title.trim(),
      verse: verse.trim(),
      reference: reference.trim(),
      devotion: devotion.trim(),
      poem: poem.trim(),
      shortStory: shortStory.trim(),
      commentary: commentary.trim(),
      isHidden: false,
    };
    persist([entry, ...items]);
    setExpandedId(entry.id);
    setDateLabel('');
    setTitle('');
    setVerse('');
    setReference('');
    setDevotion('');
    setPoem('');
    setShortStory('');
    setCommentary('');
    flash(`Added "${entry.title}" with poem, story & commentary.`);
  };

  const startEdit = (it: DevotionEntry) => {
    setEditingId(it.id);
    setExpandedId(it.id);
    setDraft({ ...it });
  };

  const saveEdit = () => {
    if (!draft || !draft.title.trim()) return;
    persist(items.map((it) => (it.id === draft.id ? { ...draft } : it)));
    setEditingId(null);
    setDraft(null);
    flash('Saved changes!');
  };

  const toggleHide = (id: number) => {
    persist(
      items.map((it) => (it.id === id ? { ...it, isHidden: !it.isHidden } : it))
    );
  };

  const removeItem = (id: number) => {
    persist(items.filter((it) => it.id !== id));
    if (expandedId === id) setExpandedId(null);
    if (editingId === id) {
      setEditingId(null);
      setDraft(null);
    }
    flash('Deleted devotion.');
  };

  const resetDefaults = () => {
    persist(initialEntries);
    flash('Restored all built-in devotions & poems.');
  };

  return (
    <div className="space-y-6">
      {toast ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {toast}
        </div>
      ) : null}

      {/* Add Form */}
      <form onSubmit={handleAdd} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#06295c]">
              Add Daily Devotion, கவிதை, கதை &amp; விளக்கவுரை
            </h2>
            <p className="text-xs text-slate-500">
              Total entries: {items.length} · All edits sync automatically to /devotion
            </p>
          </div>
          <button
            type="button"
            onClick={resetDefaults}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Restore Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} placeholder="Label (e.g. Day 10)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title *" className="px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" required />
          <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference (e.g. சங்கீதம் 23:1)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
        </div>
        <input value={verse} onChange={(e) => setVerse(e.target.value)} placeholder="Verse *" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" required />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea rows={3} value={devotion} onChange={(e) => setDevotion(e.target.value)} placeholder="Daily Devotion..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
          <textarea rows={3} value={poem} onChange={(e) => setPoem(e.target.value)} placeholder="கவிதை (Poem)..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
          <textarea rows={3} value={shortStory} onChange={(e) => setShortStory(e.target.value)} placeholder="சுருக்கமான கதை (Short Story)..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
          <textarea rows={3} value={commentary} onChange={(e) => setCommentary(e.target.value)} placeholder="பைபிளின் விளக்கவுரைகள் (Commentary)..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900" />
        </div>
        <button type="submit" className="px-5 py-2 rounded-xl bg-[#06295c] hover:bg-[#0b3d85] text-white text-xs font-bold">
          + Add Devotion
        </button>
      </form>

      {/* Expandable List of ALL Devotions & Poems */}
      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
        {items.map((it) => {
          const isOpen = expandedId === it.id;
          const isEdit = editingId === it.id && draft;
          return (
            <div key={it.id} className="p-4 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : it.id)}
                  className="text-left flex-1 min-w-0"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-bold">
                      {it.dateLabel}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{it.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        !it.isHidden
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {!it.isHidden ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {it.reference ? `${it.reference} — ` : ''}
                    {it.verse}
                  </p>
                </button>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : it.id)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold"
                  >
                    {isOpen ? 'Close ▲' : 'Open ▼'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHide(it.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                      !it.isHidden
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {!it.isHidden ? 'Publish / Live' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(it)}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(it.id)}
                    className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {isEdit && draft ? (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input value={draft.dateLabel} onChange={(e) => setDraft({ ...draft, dateLabel: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                    <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                    <input value={draft.reference} onChange={(e) => setDraft({ ...draft, reference: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  </div>
                  <input value={draft.verse} onChange={(e) => setDraft({ ...draft, verse: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <textarea rows={3} value={draft.devotion} onChange={(e) => setDraft({ ...draft, devotion: e.target.value })} placeholder="Devotion" className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <textarea rows={4} value={draft.poem} onChange={(e) => setDraft({ ...draft, poem: e.target.value })} placeholder="கவிதை (Poem)" className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <textarea rows={3} value={draft.shortStory} onChange={(e) => setDraft({ ...draft, shortStory: e.target.value })} placeholder="சுருக்கமான கதை" className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <textarea rows={3} value={draft.commentary} onChange={(e) => setDraft({ ...draft, commentary: e.target.value })} placeholder="பைபிளின் விளக்கவுரைகள்" className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900" />
                  <div className="flex gap-2">
                    <button type="button" onClick={saveEdit} className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Save</button>
                    <button type="button" onClick={() => { setEditingId(null); setDraft(null); }} className="px-4 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">Cancel</button>
                  </div>
                </div>
              ) : isOpen ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div className="rounded-xl bg-amber-50/60 border border-amber-100 p-3">
                    <p className="text-[11px] font-extrabold text-amber-800 mb-1">🙏 Daily Devotion</p>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{it.devotion || '—'}</p>
                  </div>
                  <div className="rounded-xl bg-teal-50/60 border border-teal-100 p-3">
                    <p className="text-[11px] font-extrabold text-teal-800 mb-1">✍️ கவிதை (Poem)</p>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{it.poem || '—'}</p>
                  </div>
                  <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-3">
                    <p className="text-[11px] font-extrabold text-blue-800 mb-1">📖 சுருக்கமான கதை</p>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{it.shortStory || '—'}</p>
                  </div>
                  <div className="rounded-xl bg-violet-50/60 border border-violet-100 p-3">
                    <p className="text-[11px] font-extrabold text-violet-800 mb-1">📜 பைபிளின் விளக்கவுரைகள்</p>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{it.commentary || '—'}</p>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
