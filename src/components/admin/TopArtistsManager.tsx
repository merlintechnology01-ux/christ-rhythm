'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  POPULAR_TAMIL_ARTISTS,
  FEATURED_TOP_ARTISTS,
  getIconIndex,
} from '@/lib/topArtistsPresets';
import ArtistEmblem from '@/components/artists/ArtistEmblem';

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
  tamilName?: string;
  songCount: number;
  gradient: string;
  iconIndex: number;
  imageUrl: string;
  featured: boolean;
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_top_artists_v2';
const PAGE_SIZE = 25;

const GRADIENTS = [
  'linear-gradient(135deg,#0d9488,#0f766e)', // Teal
  'linear-gradient(135deg,#f59e0b,#b45309)', // Gold Amber
  'linear-gradient(135deg,#6366f1,#4338ca)', // Indigo
  'linear-gradient(135deg,#8b5cf6,#6d28d9)', // Violet
  'linear-gradient(135deg,#06b6d4,#0e7490)', // Cyan
  'linear-gradient(135deg,#10b981,#047857)', // Emerald
  'linear-gradient(135deg,#f43f5e,#be123c)', // Rose
  'linear-gradient(135deg,#3b82f6,#1d4ed8)', // Royal Blue
];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildInitialList(dbArtists: DbArtist[]): TopArtistItem[] {
  const dbMap = new Map(dbArtists.map((a) => [a.slug.toLowerCase(), a]));
  const featuredSet = new Set(FEATURED_TOP_ARTISTS.map((f) => f.name.toLowerCase()));
  const seen = new Set<string>();
  const items: TopArtistItem[] = [];

  for (const p of POPULAR_TAMIL_ARTISTS) {
    const key = p.slug.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const dbMatch = dbMap.get(key);
    items.push({
      id: `preset-${key}`,
      name: p.name,
      slug: p.slug,
      tamilName: p.tamilName || '',
      songCount: dbMatch?._count?.songs ?? 0,
      gradient: p.gradient,
      iconIndex: getIconIndex(p.slug),
      imageUrl: '',
      featured: featuredSet.has(p.name.toLowerCase()),
      status: 'PUBLISHED',
    });
  }

  for (const d of dbArtists) {
    const key = d.slug.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      id: `db-${d.id}`,
      name: d.name,
      slug: d.slug,
      tamilName: '',
      songCount: d._count?.songs ?? 0,
      gradient: GRADIENTS[items.length % GRADIENTS.length],
      iconIndex: getIconIndex(d.slug),
      imageUrl: '',
      featured: false,
      status: 'PUBLISHED',
    });
  }

  return items;
}

export default function TopArtistsManager({ dbArtists }: { dbArtists: DbArtist[] }) {
  const [items, setItems] = useState<TopArtistItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'PUBLISHED' | 'HIDDEN' | 'FEATURED'>('ALL');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState('');

  // Add form state
  const [newName, setNewName] = useState('');
  const [newTamil, setNewTamil] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newGradient, setNewGradient] = useState(GRADIENTS[0]);
  const [newIcon, setNewIcon] = useState(0);
  const [newFeatured, setNewFeatured] = useState(true);

  // Edit modal/inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTamil, setEditTamil] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editGradient, setEditGradient] = useState(GRADIENTS[0]);
  const [editIcon, setEditIcon] = useState(0);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TopArtistItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge latest DB song counts
          const dbCountMap = new Map(dbArtists.map((d) => [d.slug.toLowerCase(), d._count?.songs ?? 0]));
          setItems(
            parsed.map((it) => ({
              ...it,
              songCount: dbCountMap.has(it.slug.toLowerCase())
                ? dbCountMap.get(it.slug.toLowerCase()) || 0
                : it.songCount,
            }))
          );
          setLoaded(true);
          return;
        }
      }
    } catch {
      // fall through to default seed
    }
    const seeded = buildInitialList(dbArtists);
    setItems(seeded);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    } catch {
      // ignore storage quota errors
    }
    setLoaded(true);
  }, [dbArtists]);

  const persist = (next: TopArtistItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      flash('Saved in session (browser storage full — use smaller image files).');
    }
  };

  const handleFileUpload = (file: File, target: 'new' | 'edit') => {
    if (!file.type.startsWith('image/')) {
      flash('Please select an image file (PNG/JPG/WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (target === 'new') setNewImageUrl(dataUrl);
      else setEditImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const slug = slugify(clean);
    if (items.some((i) => i.slug.toLowerCase() === slug)) {
      flash('Artist already exists in Top Artists.');
      return;
    }
    const entry: TopArtistItem = {
      id: `custom-${Date.now()}`,
      name: clean,
      slug,
      tamilName: newTamil.trim(),
      songCount: 0,
      gradient: newGradient,
      iconIndex: newIcon,
      imageUrl: newImageUrl.trim(),
      featured: newFeatured,
      status: 'PUBLISHED',
    };
    persist([entry, ...items]);
    setNewName('');
    setNewTamil('');
    setNewImageUrl('');
    setPage(1);
    flash(`Added "${clean}" to Top Artists.`);
  };

  const startEdit = (item: TopArtistItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditTamil(item.tamilName || '');
    setEditImageUrl(item.imageUrl || '');
    setEditGradient(item.gradient);
    setEditIcon(item.iconIndex);
  };

  const saveEdit = (id: string) => {
    const clean = editName.trim();
    if (!clean) return;
    const next = items.map((it) =>
      it.id === id
        ? {
            ...it,
            name: clean,
            slug: slugify(clean),
            tamilName: editTamil.trim(),
            imageUrl: editImageUrl.trim(),
            gradient: editGradient,
            iconIndex: editIcon,
          }
        : it
    );
    persist(next);
    setEditingId(null);
    flash('Artist updated.');
  };

  const toggleStatus = (id: string) => {
    const next: TopArtistItem[] = items.map((it) =>
      it.id === id
        ? { ...it, status: it.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED' }
        : it
    );
    persist(next);
  };

  const toggleFeatured = (id: string) => {
    const next = items.map((it) =>
      it.id === id ? { ...it, featured: !it.featured } : it
    );
    persist(next);
  };

  const removeItem = (id: string) => {
    const next = items.filter((it) => it.id !== id);
    persist(next);
    flash('Artist removed from Top Artists.');
  };

  const resetAllPresets = () => {
    const seeded = buildInitialList(dbArtists);
    persist(seeded);
    setPage(1);
    flash(`Loaded all ${seeded.length} worship leaders.`);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (filter === 'PUBLISHED' && it.status !== 'PUBLISHED') return false;
      if (filter === 'HIDDEN' && it.status !== 'HIDDEN') return false;
      if (filter === 'FEATURED' && !it.featured) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        (it.tamilName || '').toLowerCase().includes(q)
      );
    });
  }, [items, query, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const publishedCount = items.filter((i) => i.status === 'PUBLISHED').length;
  const featuredCount = items.filter((i) => i.featured).length;

  const handleExportArtistsExcel = async () => {
    try {
      flash('Preparing Artists Excel report...');
      const XLSX = await import('xlsx');

      // Fetch live songs from DB API (supports array or { songs } shape)
      let dbSongs: any[] = [];
      try {
        const res = await fetch('/api/songs?limit=5000');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) dbSongs = data;
          else if (Array.isArray(data?.songs)) dbSongs = data.songs;
        }
      } catch {
        // Continue with artist list even if API is unreachable
      }

      const norm = (v: string) =>
        (v || '').toLowerCase().replace(/[^a-z0-9\u0B80-\u0BFF]+/g, '').trim();

      const matchSongs = (artistName: string, tamilName?: string) => {
        const k1 = norm(artistName);
        const k2 = norm(tamilName || '');
        return dbSongs.filter((s) => {
          const sa = norm(String(s?.artist || ''));
          const st = norm(String(s?.tags || ''));
          if (k1 && (sa === k1 || sa.includes(k1) || st.includes(k1))) return true;
          if (k2 && (sa === k2 || sa.includes(k2))) return true;
          return false;
        });
      };

      const summaryRows = items.map((a, idx) => {
        const matched = matchSongs(a.name, a.tamilName);
        const titles = matched.map((s) => s?.title || '').filter(Boolean);
        return {
          'S.No': idx + 1,
          'Artist Name': a.name,
          'Tamil Name': a.tamilName || '',
          Status: a.status || 'PUBLISHED',
          'Front Page (Featured)': a.featured ? 'YES' : 'NO',
          'Song Count': titles.length,
          'Song Titles': titles.join(' | '),
        };
      });

      const hiddenRows = summaryRows.filter((r) => r.Status === 'HIDDEN');

      const songsDetailRows = dbSongs.map((s, idx) => ({
        'S.No': idx + 1,
        Artist: s?.artist || '',
        Title: s?.title || '',
        Language: s?.language || '',
        Category: s?.category || '',
        Status: s?.status || '',
        Lyrics: s?.tamilLyrics || s?.lyrics || s?.englishLyrics || '',
      }));

      const wb = XLSX.utils.book_new();
      const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
      const wsSongs = XLSX.utils.json_to_sheet(
        songsDetailRows.length > 0
          ? songsDetailRows
          : [{ Info: 'No songs returned from /api/songs' }]
      );
      const wsHidden = XLSX.utils.json_to_sheet(
        hiddenRows.length > 0
          ? hiddenRows
          : [{ Info: 'No hidden artists found' }]
      );

      XLSX.utils.book_append_sheet(wb, wsSummary, 'All Artists');
      XLSX.utils.book_append_sheet(wb, wsSongs, 'Songs & Lyrics');
      XLSX.utils.book_append_sheet(wb, wsHidden, 'Hidden Artists');
      XLSX.writeFile(wb, 'christ-rhythm-artists-report.xlsx');
      flash(`Downloaded Excel (${items.length} artists, ${dbSongs.length} songs).`);
    } catch {
      flash('Could not export Excel. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats + Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Leaders</p>
          <p className="text-2xl font-extrabold text-[#06295c] mt-1">{items.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Published</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{publishedCount}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Featured</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{featuredCount}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Default Icons</p>
          <p className="text-xs font-semibold text-teal-700 mt-1">100% Copyright-Safe SVG Badges</p>
        </div>
      </div>

      {toast ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {toast}
        </div>
      ) : null}

      {/* Add Artist Card */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#06295c]">Add New Top Artist</h2>
            <p className="text-xs text-slate-500">
              Uses a tiny copyright-safe worship icon badge by default — upload your own photo anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                persist(items);
                flash('Saved all Top Artists! Public /artists page updated.');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
            >
              💾 Save Changes
            </button>
            <button
              type="button"
              onClick={handleExportArtistsExcel}
              className="px-3.5 py-1.5 rounded-lg bg-[#06295c] hover:bg-[#0a3d88] text-white text-xs font-extrabold shadow-sm transition"
            >
              📊 Export Artists Excel
            </button>
            <button
              type="button"
              onClick={resetAllPresets}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Reload All Presets
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Artist Name (English) *"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
            required
          />
          <input
            value={newTamil}
            onChange={(e) => setNewTamil(e.target.value)}
            placeholder="Tamil Name (optional)"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
          <input
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="Photo URL (optional)"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
          <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-300 text-xs font-bold text-slate-600 cursor-pointer hover:bg-slate-50">
            Upload Tiny Photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f, 'new');
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Badge Preview:</span>
            <ArtistEmblem
              iconIndex={newIcon}
              gradient={newGradient}
              imageUrl={newImageUrl}
              alt={newName || 'Preview'}
              size="md"
              shape="circle"
            />
            <div className="flex items-center gap-1 ml-2">
              {GRADIENTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setNewGradient(g)}
                  className={`w-5 h-5 rounded-full ring-2 transition ${
                    newGradient === g ? 'ring-[#06295c] scale-110' : 'ring-transparent'
                  }`}
                  style={{ background: g }}
                  title="Pick badge color"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setNewIcon((v) => (v + 1) % 8)}
              className="ml-2 px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
            >
              Change Icon
            </button>
            <label className="ml-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newFeatured}
                onChange={(e) => setNewFeatured(e.target.checked)}
              />
              Featured
            </label>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#06295c] hover:bg-[#0b3d85] text-white text-xs font-bold transition"
          >
            + Add Top Artist
          </button>
        </div>
      </form>

      {/* Search & Filters */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'FEATURED', 'PUBLISHED', 'HIDDEN'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setFilter(tab);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  filter === tab
                    ? 'bg-[#06295c] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'ALL' ? `All (${items.length})` : tab}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search worship leader..."
            className="w-full sm:max-w-xs px-3.5 py-1.5 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
        </div>

        {/* Rows */}
        {!loaded ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading Top Artists...</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pageItems.map((it) => {
              const isEditing = editingId === it.id;
              return (
                <div
                  key={it.id}
                  className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <ArtistEmblem
                      iconIndex={isEditing ? editIcon : it.iconIndex}
                      gradient={isEditing ? editGradient : it.gradient}
                      imageUrl={isEditing ? editImageUrl : it.imageUrl}
                      alt={it.name}
                      size="md"
                      shape="circle"
                    />

                    {isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900"
                          placeholder="Name"
                        />
                        <input
                          value={editTamil}
                          onChange={(e) => setEditTamil(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900"
                          placeholder="Tamil name"
                        />
                        <div className="flex items-center gap-1.5">
                          <input
                            value={editImageUrl}
                            onChange={(e) => setEditImageUrl(e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 flex-1 min-w-0"
                            placeholder="Photo URL"
                          />
                          <label className="px-2 py-1.5 rounded-lg bg-slate-200 text-[10px] font-bold text-slate-700 cursor-pointer shrink-0">
                            File
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFileUpload(f, 'edit');
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-900 truncate">{it.name}</p>
                          {it.featured ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                              Top
                            </span>
                          ) : null}
                          {it.status === 'HIDDEN' ? (
                            <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">
                              Hidden
                            </span>
                          ) : null}
                        </div>
                        <p className="text-xs text-slate-500 truncate">
                          {it.tamilName ? `${it.tamilName} · ` : ''}
                          {it.songCount} songs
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
                          onClick={() => toggleFeatured(it.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            it.featured
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {it.featured ? '★ Featured' : '☆ Feature'}
                        </button>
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

            {pageItems.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                No artists matched your filter.
              </div>
            ) : null}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 ? (
          <div className="p-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600">
            <span>
              Page {safePage} of {totalPages} ({filtered.length} artists)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
