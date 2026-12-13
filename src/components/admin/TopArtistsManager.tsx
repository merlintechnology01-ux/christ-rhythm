'use client';

import { useEffect, useState } from 'react';
import { POPULAR_TAMIL_ARTISTS } from '@/lib/topArtistsPresets';

type DbArtist = {
  id: number;
  name: string;
  slug: string;
  _count?: { songs: number };
};

type TopArtistItem = {
  id: string;
  name: string;
  slug: string;
  songCount: number;
  color: string;
  logoUrl: string;
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_top_artists_v1';

const BADGE_COLORS = [
  '#2563eb', // Blue
  '#0d9488', // Teal
  '#d97706', // Amber
  '#7c3aed', // Violet
  '#e11d48', // Rose
  '#059669', // Emerald
  '#ea580c', // Orange
  '#0891b2', // Cyan
];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function makeInitialBadgeDataUrl(name: string, bg: string): string {
  const letter = (name.trim()[0] || 'A').toUpperCase();
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Rounded-square colorful badge
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 400, 400);

  // Subtle diagonal sheen
  const grad = ctx.createLinearGradient(0, 0, 400, 400);
  grad.addColorStop(0, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 400, 400);

  // Initial letter centered
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 200px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 200, 212);

  return canvas.toDataURL('image/png');
}

export default function TopArtistsManager({ dbArtists }: { dbArtists: DbArtist[] }) {
  const [items, setItems] = useState<TopArtistItem[]>([]);
  const [name, setName] = useState('');
  const [color, setColor] = useState(BADGE_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
          return;
        }
      }
      // Seed initially with up to 8 artists from DB
      const initial: TopArtistItem[] = dbArtists.slice(0, 8).map((a, idx) => ({
        id: `ta-${a.id}`,
        name: a.name,
        slug: a.slug || slugify(a.name),
        songCount: a._count?.songs ?? 0,
        color: BADGE_COLORS[idx % BADGE_COLORS.length],
        logoUrl: '',
        status: 'PUBLISHED',
      }));
      setItems(initial);
    } catch {
      // ignore
    }
  }, [dbArtists]);

  const persist = (next: TopArtistItem[]) => {
    setItems(next);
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

  const addOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    const autoLogo = makeInitialBadgeDataUrl(clean, color);

    if (editingId) {
      const next = items.map((it) =>
        it.id === editingId
          ? { ...it, name: clean, slug: slugify(clean) || it.slug, color, logoUrl: autoLogo }
          : it
      );
      persist(next);
      setEditingId(null);
      flash('Updated Top Artist!');
    } else {
      const created: TopArtistItem = {
        id: `ta-${Date.now()}`,
        name: clean,
        slug: slugify(clean),
        songCount: 0,
        color,
        logoUrl: autoLogo,
        status: 'PUBLISHED',
      };
      persist([...items, created]);
      flash('Added to Top Artists with auto badge!');
    }
    setName('');
  };

  const toggleFromDb = (artist: DbArtist) => {
    const exists = items.find((i) => i.slug === artist.slug || i.name.toLowerCase() === artist.name.toLowerCase());
    if (exists) {
      persist(items.filter((i) => i.id !== exists.id));
      flash(`Removed ${artist.name} from Top Artists`);
    } else {
      const c = BADGE_COLORS[items.length % BADGE_COLORS.length];
      const logo = makeInitialBadgeDataUrl(artist.name, c);
      persist([
        ...items,
        {
          id: `ta-${artist.id}-${Date.now()}`,
          name: artist.name,
          slug: artist.slug || slugify(artist.name),
          songCount: artist._count?.songs ?? 0,
          color: c,
          logoUrl: logo,
          status: 'PUBLISHED',
        },
      ]);
      flash(`Added ${artist.name} to Top Artists!`);
    }
  };

  const loadPresetTamilArtists = () => {
    const existing = new Set(items.map((i) => i.name.toLowerCase()));
    const added: TopArtistItem[] = POPULAR_TAMIL_ARTISTS.filter(
      (p) => !existing.has(p.name.toLowerCase())
    ).map((p, idx) => ({
      id: `ta-preset-${p.slug}-${idx}`,
      name: p.name,
      slug: p.slug,
      songCount: 0,
      color: p.color,
      logoUrl: makeInitialBadgeDataUrl(p.name, p.color),
      status: 'PUBLISHED',
    }));
    if (added.length === 0) {
      flash(`All ${POPULAR_TAMIL_ARTISTS.length} popular Tamil artists are already added!`);
      return;
    }
    persist([...items, ...added]);
    flash(`Added ${added.length} popular Tamil artists with tiny badge icons!`);
  };

  const generateBadgeForItem = (id: string) => {
    const next = items.map((it) =>
      it.id === id ? { ...it, logoUrl: makeInitialBadgeDataUrl(it.name, it.color) } : it
    );
    persist(next);
    flash('Auto-generated crisp letter-badge logo!');
  };

  const toggleStatus = (id: string) => {
    const next: TopArtistItem[] = items.map((it) =>
      it.id === id
        ? { ...it, status: (it.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED') as 'PUBLISHED' | 'HIDDEN' }
        : it
    );
    persist(next);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    persist(copy);
  };

  const remove = (id: string) => {
    if (!confirm('Remove from Top Artists?')) return;
    persist(items.filter((it) => it.id !== id));
    flash('Removed.');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-[#06295c]">
            ★ Top Artists Manager ({items.length})
          </h2>
          <p className="text-xs text-slate-500">
            Choose, reorder, edit, hide/publish Top Artists with auto-generated tiny colorful badge icons
          </p>
        </div>
        <button
          type="button"
          onClick={loadPresetTamilArtists}
          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
        >
          + Load All {POPULAR_TAMIL_ARTISTS.length} Tamil Artists
        </button>
      </div>

      {notice && (
        <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          {notice}
        </div>
      )}

      {/* Add / Edit Form */}
      <form onSubmit={addOrUpdate} className="flex flex-wrap items-center gap-2.5 bg-slate-50 border border-slate-200 p-4 rounded-xl">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Artist / Worship leader name..."
          className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
        />
        <select
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
        >
          {BADGE_COLORS.map((hex, i) => (
            <option key={hex} value={hex}>Badge Color {i + 1}</option>
          ))}
        </select>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#06295c] text-white text-xs font-bold hover:bg-blue-900"
        >
          {editingId ? 'Update Artist' : '+ Add with Auto Badge'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setName('');
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            Cancel
          </button>
        )}
      </form>

      {/* Quick Toggle from DB Artists */}
      {dbArtists.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Click to Add / Remove from Existing Artists
          </p>
          <div className="flex flex-wrap gap-1.5">
            {dbArtists.slice(0, 24).map((a) => {
              const selected = items.some(
                (i) => i.slug === a.slug || i.name.toLowerCase() === a.name.toLowerCase()
              );
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleFromDb(a)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                    selected
                      ? 'bg-amber-100 border-amber-400 text-amber-900'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {selected ? '★ ' : '+ '}{a.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Artists List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((it, idx) => (
          <div
            key={it.id}
            className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white"
          >
            <div className="flex items-center gap-3 min-w-0">
              {it.logoUrl ? (
                <img
                  src={it.logoUrl}
                  alt={it.name}
                  className="w-11 h-11 rounded-xl shrink-0 shadow-sm"
                />
              ) : (
                <div
                  className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center text-white font-black text-lg shadow-sm"
                  style={{ backgroundColor: it.color }}
                >
                  {(it.name[0] || 'A').toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#06295c] truncate">{it.name}</p>
                <p className="text-[11px] text-slate-500">
                  {it.songCount} songs ·{' '}
                  <span className={it.status === 'PUBLISHED' ? 'text-emerald-600 font-bold' : 'text-slate-400 font-bold'}>
                    {it.status}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-1 shrink-0">
              <button
                onClick={() => move(idx, -1)}
                title="Move up"
                className="px-2 py-1 rounded bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700"
              >
                ↑
              </button>
              <button
                onClick={() => move(idx, 1)}
                title="Move down"
                className="px-2 py-1 rounded bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700"
              >
                ↓
              </button>
              <button
                onClick={() => generateBadgeForItem(it.id)}
                className="px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-bold"
              >
                Auto Badge
              </button>
              <button
                onClick={() => {
                  setEditingId(it.id);
                  setName(it.name);
                  setColor(it.color);
                }}
                className="px-2 py-1 rounded bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-bold"
              >
                Edit
              </button>
              <button
                onClick={() => toggleStatus(it.id)}
                className={`px-2 py-1 rounded text-white text-[11px] font-bold ${
                  it.status === 'PUBLISHED' ? 'bg-amber-500' : 'bg-emerald-600'
                }`}
              >
                {it.status === 'PUBLISHED' ? 'Hide' : 'Publish'}
              </button>
              <button
                onClick={() => remove(it.id)}
                className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-bold"
              >
                Del
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
