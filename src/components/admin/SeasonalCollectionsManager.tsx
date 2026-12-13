'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_SEASONAL_COLLECTIONS,
  SEASONAL_STORAGE_KEY,
  type SeasonalCollectionItem,
} from '@/lib/seasonalCollections';
import ArtistEmblem from '@/components/artists/ArtistEmblem';

const GRADIENTS = [
  'linear-gradient(135deg,#0d9488,#0f766e)',
  'linear-gradient(135deg,#f59e0b,#b45309)',
  'linear-gradient(135deg,#6366f1,#4338ca)',
  'linear-gradient(135deg,#8b5cf6,#6d28d9)',
  'linear-gradient(135deg,#dc2626,#991b1b)',
  'linear-gradient(135deg,#059669,#047857)',
  'linear-gradient(135deg,#0284c7,#1d4ed8)',
  'linear-gradient(135deg,#ea580c,#c2410c)',
];

export default function SeasonalCollectionsManager() {
  const [items, setItems] = useState<SeasonalCollectionItem[]>(DEFAULT_SEASONAL_COLLECTIONS);
  const [toast, setToast] = useState('');

  // Add form
  const [newEn, setNewEn] = useState('');
  const [newTa, setNewTa] = useState('');
  const [newQ, setNewQ] = useState('');
  const [newGradient, setNewGradient] = useState(GRADIENTS[0]);
  const [newIcon, setNewIcon] = useState(5);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEn, setEditEn] = useState('');
  const [editTa, setEditTa] = useState('');
  const [editQ, setEditQ] = useState('');
  const [editIcon, setEditIcon] = useState(0);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SEASONAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SeasonalCollectionItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
          return;
        }
      }
    } catch {
      // keep defaults
    }
  }, []);

  const persist = (next: SeasonalCollectionItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(SEASONAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const en = newEn.trim();
    if (!en) return;
    const entry: SeasonalCollectionItem = {
      id: `sc-${Date.now()}`,
      en,
      ta: newTa.trim(),
      q: (newQ.trim() || en).toLowerCase(),
      gradient: newGradient,
      iconIndex: newIcon,
      status: 'PUBLISHED',
    };
    persist([entry, ...items]);
    setNewEn('');
    setNewTa('');
    setNewQ('');
    flash(`Added "${en}" to Seasonal Collections.`);
  };

  const startEdit = (it: SeasonalCollectionItem) => {
    setEditingId(it.id);
    setEditEn(it.en);
    setEditTa(it.ta);
    setEditQ(it.q);
    setEditIcon(it.iconIndex);
  };

  const saveEdit = (id: string) => {
    const en = editEn.trim();
    if (!en) return;
    persist(
      items.map((it) =>
        it.id === id
          ? {
              ...it,
              en,
              ta: editTa.trim(),
              q: (editQ.trim() || en).toLowerCase(),
              iconIndex: editIcon,
            }
          : it
      )
    );
    setEditingId(null);
    flash('Collection updated.');
  };

  const toggleStatus = (id: string) => {
    const next: SeasonalCollectionItem[] = items.map((it) =>
      it.id === id
        ? { ...it, status: it.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED' }
        : it
    );
    persist(next);
  };

  const removeItem = (id: string) => {
    persist(items.filter((it) => it.id !== id));
    flash('Collection deleted.');
  };

  const reloadDefaults = () => {
    persist(DEFAULT_SEASONAL_COLLECTIONS);
    flash('Restored all 16 default Seasonal Collections.');
  };

  const publishedCount = items.filter((i) => i.status === 'PUBLISHED').length;
  const hiddenCount = items.length - publishedCount;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total</p>
          <p className="text-2xl font-extrabold text-[#06295c] mt-1">{items.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Published</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{publishedCount}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Hidden</p>
          <p className="text-2xl font-extrabold text-slate-500 mt-1">{hiddenCount}</p>
        </div>
      </div>

      {toast ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {toast}
        </div>
      ) : null}

      {/* Add form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#06295c]">Add Seasonal Collection</h2>
            <p className="text-xs text-slate-500">
              Show, hide, edit, or delete collections shown on the Home page.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                persist(items);
                flash('Saved all Seasonal Collections! Home page updated.');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
            >
              💾 Save Changes
            </button>
            <button
              type="button"
              onClick={reloadDefaults}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Reload Defaults
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={newEn}
            onChange={(e) => setNewEn(e.target.value)}
            placeholder="English Name (e.g. Baptism) *"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
            required
          />
          <input
            value={newTa}
            onChange={(e) => setNewTa(e.target.value)}
            placeholder="Tamil Label (e.g. ஞானஸ்நானம்)"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
          <input
            value={newQ}
            onChange={(e) => setNewQ(e.target.value)}
            placeholder="Search Keyword (e.g. baptism)"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <ArtistEmblem
              iconIndex={newIcon}
              gradient={newGradient}
              alt={newEn || 'Collection'}
              size="md"
              shape="circle"
            />
            <div className="flex items-center gap-1 ml-1">
              {GRADIENTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setNewGradient(g)}
                  className={`w-5 h-5 rounded-full ring-2 transition ${
                    newGradient === g ? 'ring-[#06295c] scale-110' : 'ring-transparent'
                  }`}
                  style={{ background: g }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setNewIcon((v) => (v + 1) % 8)}
              className="ml-2 px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700"
            >
              Change Icon
            </button>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#06295c] hover:bg-[#0b3d85] text-white text-xs font-bold transition"
          >
            + Add Collection
          </button>
        </div>
      </form>

      {/* Rows */}
      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden">
        {items.map((it) => {
          const isEditing = editingId === it.id;
          return (
            <div
              key={it.id}
              className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <ArtistEmblem
                  iconIndex={isEditing ? editIcon : it.iconIndex}
                  gradient={it.gradient}
                  alt={it.en}
                  size="md"
                  shape="circle"
                />

                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                    <input
                      value={editEn}
                      onChange={(e) => setEditEn(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900"
                    />
                    <input
                      value={editTa}
                      onChange={(e) => setEditTa(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900"
                    />
                    <input
                      value={editQ}
                      onChange={(e) => setEditQ(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900"
                    />
                  </div>
                ) : (
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">{it.en}</p>
                      {it.status === 'HIDDEN' ? (
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {it.ta ? `${it.ta} · ` : ''}query: {it.q}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditIcon((v) => (v + 1) % 8)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-700"
                    >
                      Icon
                    </button>
                    <button
                      type="button"
                      onClick={() => saveEdit(it.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleStatus(it.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        it.status === 'PUBLISHED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {it.status === 'PUBLISHED' ? 'Published' : 'Hidden'}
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
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 px-5 py-3.5">
        <p className="text-xs font-semibold text-slate-600">
          {publishedCount} Published · {hiddenCount} Hidden
        </p>
        <button
          type="button"
          onClick={() => {
            persist(items);
            flash('Saved all Seasonal Collections! Home page updated.');
          }}
          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
        >
          💾 Save Changes
        </button>
      </div>
    </div>
  );
}
