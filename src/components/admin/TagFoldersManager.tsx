'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  buildDefaultMasterTags,
  loadMasterTags,
  MasterTagItem,
  saveMasterTags,
  TAG_FOLDERS,
  TagFolderKey,
} from '@/lib/masterTags';

export default function TagFoldersManager({
  categoryNames,
}: {
  categoryNames: string[];
}) {
  const [items, setItems] = useState<MasterTagItem[]>([]);
  const [openFolder, setOpenFolder] = useState<TagFolderKey>('categories');
  const [search, setSearch] = useState('');
  const [newTag, setNewTag] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [toast, setToast] = useState('');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setItems(loadMasterTags(categoryNames));
  }, [categoryNames]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  };

  const persist = (next: MasterTagItem[], msg?: string) => {
    setItems(next);
    saveMasterTags(next);
    setDirty(false);
    if (msg) showToast(msg);
  };

  const folderCounts = useMemo(() => {
    const map: Record<TagFolderKey, { total: number; pub: number }> = {
      categories: { total: 0, pub: 0 },
      sections: { total: 0, pub: 0 },
      artists: { total: 0, pub: 0 },
      atoz: { total: 0, pub: 0 },
    };
    items.forEach((it) => {
      if (!map[it.folder]) return;
      map[it.folder].total += 1;
      if (it.status === 'PUBLISHED') map[it.folder].pub += 1;
    });
    return map;
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (it.folder !== openFolder) return false;
      if (!q) return true;
      return it.label.toLowerCase().includes(q);
    });
  }, [items, openFolder, search]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTag.trim();
    if (!clean) return;
    const exists = items.some(
      (it) => it.folder === openFolder && it.label.toLowerCase() === clean.toLowerCase()
    );
    if (exists) {
      showToast(`"${clean}" already exists in this folder.`);
      return;
    }
    const next: MasterTagItem[] = [
      {
        id: `custom-${openFolder}-${Date.now()}`,
        label: clean,
        folder: openFolder,
        status: 'PUBLISHED',
      },
      ...items,
    ];
    setNewTag('');
    persist(next, `Added tag "${clean}"`);
  };

  const handleSaveEdit = (id: string) => {
    const clean = editLabel.trim();
    if (!clean) return;
    const next = items.map((it) => (it.id === id ? { ...it, label: clean } : it));
    setEditingId(null);
    persist(next, 'Tag updated');
  };

  const handleSetFolderStatus = (nextStatus: 'PUBLISHED' | 'HIDDEN') => {
    const next = items.map((it) =>
      it.folder === openFolder ? { ...it, status: nextStatus } : it
    );
    persist(
      next,
      nextStatus === 'HIDDEN'
        ? `Hidden all tags in ${openFolder}`
        : `Published all tags in ${openFolder}`
    );
  };

  const handleToggle = (id: string) => {
    const next = items.map((it) =>
      it.id === id
        ? { ...it, status: (it.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED') as 'PUBLISHED' | 'HIDDEN' }
        : it
    );
    setItems(next);
    setDirty(true);
  };

  const handleDelete = (it: MasterTagItem) => {
    if (!window.confirm(`Delete tag "${it.label}"?`)) return;
    const next = items.filter((x) => x.id !== it.id);
    persist(next, `Deleted "${it.label}"`);
  };

  const handleReloadDefaults = () => {
    if (!window.confirm('Reload all default Categories, Sections, Artists & A-Z tags?')) return;
    const defaults = buildDefaultMasterTags(categoryNames);
    persist(defaults, `Reloaded ${defaults.length} default tags!`);
  };

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#06295c]">
            Tag Folders Library ({items.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Artists, Sections, Categories &amp; A–Z tags auto-sync with the Upload Song page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReloadDefaults}
            className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2 text-xs font-bold"
          >
            ↻ Sync All Defaults
          </button>
          <button
            type="button"
            onClick={() => persist(items, 'All Tag Folder changes saved!')}
            className={`rounded-xl px-4 py-2 text-xs font-bold text-white transition ${
              dirty ? 'bg-emerald-600 hover:bg-emerald-700 shadow-md' : 'bg-[#06295c] hover:bg-[#0a3c85]'
            }`}
          >
            💾 Save Changes
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 text-xs font-bold">
          {toast}
        </div>
      )}

      {/* 4 Folder Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TAG_FOLDERS.map((f) => {
          const active = openFolder === f.key;
          const cnt = folderCounts[f.key];
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                setOpenFolder(f.key);
                setSearch('');
              }}
              className={`text-left rounded-2xl border p-4 transition ${
                active
                  ? 'border-[#06295c] bg-[#06295c] text-white shadow-md'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-400 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">
                  {active ? '📂' : '📁'} {f.title}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-white border border-slate-200 text-slate-700'
                  }`}
                >
                  {cnt.pub}/{cnt.total}
                </span>
              </div>
              <p className={`text-[11px] mt-1 ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                {f.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Add + Search inside open folder */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <form onSubmit={handleAdd} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder={`Add new tag inside ${TAG_FOLDERS.find((f) => f.key === openFolder)?.title}...`}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold whitespace-nowrap"
          >
            + Add Tag
          </button>
        </form>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSetFolderStatus('PUBLISHED')}
              className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
            >
              Publish All in Folder
            </button>
            <button
              type="button"
              onClick={() => handleSetFolderStatus('HIDDEN')}
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              Hide All in Folder
            </button>
          </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search inside folder..."
          className="w-full sm:w-60 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tag Rows */}
      <div className="max-h-[420px] overflow-y-auto border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {visible.map((it) => {
          const isEdit = editingId === it.id;
          return (
            <div
              key={it.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 hover:bg-slate-50"
            >
              {isEdit ? (
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <input
                    type="text"
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(it.id)}
                    className="rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-xs font-bold"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 px-2.5 py-0.5 text-xs font-bold">
                    #{it.label}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                      it.status === 'PUBLISHED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {it.status}
                  </span>
                </div>
              )}

              {!isEdit && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(it.id);
                      setEditLabel(it.label);
                    }}
                    className="rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1 text-[11px] font-bold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(it.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border ${
                      it.status === 'PUBLISHED'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}
                  >
                    {it.status === 'PUBLISHED' ? 'Hide' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(it)}
                    className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-2.5 py-1 text-[11px] font-bold"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {visible.length === 0 && (
          <p className="py-8 text-center text-xs font-semibold text-slate-400">
            No tags found in this folder.
          </p>
        )}
      </div>
    </div>
  );
}
