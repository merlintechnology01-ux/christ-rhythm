'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  loadMasterTags,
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
  const [folder, setFolder] = useState<TagFolderKey>('categories');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<MasterTagItem[]>([]);

  useEffect(() => {
    const sync = () => {
      const loaded = loadMasterTags(categoryNames).filter((t) => t.status === 'PUBLISHED');
      setItems(loaded);
    };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('cr-master-tags-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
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
      if (it.folder !== folder) return false;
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

    // Smart auto-fill when clicking a tag!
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
    <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#06295c]">
          Quick Tag Folders (Categories · Sections · Artists · A–Z)
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-[11px] font-bold text-blue-600 hover:underline"
        >
          {open ? 'Hide Folders ▲' : 'Open Tag Folders ▼'}
        </button>
      </div>

      {/* Always show compact Worship/Category quick pills */}
      {!open && (
        <div className="flex flex-wrap gap-1.5">
          {items
            .filter((it) => it.folder === 'categories')
            .slice(0, 8)
            .map((it) => {
              const active = selectedSet.has(it.label.toLowerCase());
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => toggleTag(it)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border transition ${
                    active
                      ? 'bg-[#06295c] border-[#06295c] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#06295c]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {it.label}
                </button>
              );
            })}
        </div>
      )}

      {open && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {TAG_FOLDERS.map((f) => {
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
                  📁 {f.title}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${folder} tags...`}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
          />

          <div className="max-h-48 overflow-y-auto flex flex-wrap gap-1.5 p-1">
            {visible.map((it) => {
              const active = selectedSet.has(it.label.toLowerCase());
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => toggleTag(it)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                    active
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#06295c]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {it.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
