'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  getVisiblePublishedTags,
  MasterTagItem,
  TAG_FOLDERS,
  TagFolderKey,
} from '@/lib/masterTags';

export default function SongTagFolderPicker({
  tags,
  onChangeTags,
  categoryNames,
  onSelectCategory,
  onSelectArtist,
  onSelectSection,
}: {
  tags: string;
  onChangeTags: (nextTags: string) => void;
  categoryNames: string[];
  onSelectCategory: (catName: string) => void;
  onSelectArtist: (artistName: string) => void;
  onSelectSection: (sectionName: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [folder, setFolder] = useState<'all' | TagFolderKey>('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<MasterTagItem[]>([]);

  useEffect(() => {
    const sync = () => {
      setItems(getVisiblePublishedTags(categoryNames));
    };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    window.addEventListener('cr-master-tags-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
      window.removeEventListener('cr-master-tags-updated', sync);
    };
  }, [categoryNames]);

  const selectedSet = useMemo(() => {
    return new Set(
      tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    );
  }, [tags]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (folder !== 'all' && it.folder !== folder) return false;
      if (!q) return true;
      return it.label.toLowerCase().includes(q);
    });
  }, [items, folder, search]);

  const toggleTag = (item: MasterTagItem) => {
    const current = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const lower = item.label.toLowerCase();
    const exists = current.some((t) => t.toLowerCase() === lower);

    const next = exists
      ? current.filter((t) => t.toLowerCase() !== lower)
      : [...current, item.label];
    onChangeTags(next.join(', '));

    if (!exists) {
      if (item.folder === 'categories') {
        onSelectCategory(item.label);
      } else if (item.folder === 'artists') {
        onSelectArtist(item.label);
      } else if (item.folder === 'sections') {
        onSelectSection(item.label);
      }
    }
  };

  return (
    <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#06295c]">
          Quick Tags ({items.length} unique)
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#06295c] hover:bg-slate-100 transition"
        >
          {open ? 'Hide Quick Tags ▲' : 'Show Quick Tags ▼'}
        </button>
      </div>

      {open && (
        <>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFolder('all');
                setSearch('');
              }}
              className={`rounded-lg px-3 py-1 text-[11px] font-bold border transition ${
                folder === 'all'
                  ? 'bg-[#06295c] border-[#06295c] text-white'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              All ({items.length})
            </button>
            {TAG_FOLDERS.map((f) => {
              const count = items.filter((it) => it.folder === f.key).length;
              const active = folder === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setFolder(f.key);
                    setSearch('');
                  }}
                  className={`rounded-lg px-3 py-1 text-[11px] font-bold border transition ${
                    active
                      ? 'bg-[#06295c] border-[#06295c] text-white'
                      : 'bg-white border-slate-300 text-slate-700'
                  }`}
                >
                  {f.title} ({count})
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search unique published tags or type custom tag above..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
          />

          <div className="max-h-56 overflow-y-auto flex flex-wrap gap-1.5 p-2 rounded-lg border border-slate-200 bg-white">
            {visible.length === 0 ? (
              <span className="text-xs text-slate-400">No matching published tags. You can type above directly.</span>
            ) : (
              visible.map((it) => {
                const active = selectedSet.has(it.label.toLowerCase());
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => toggleTag(it)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                      active
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-[#06295c]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {it.label}
                  </button>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
