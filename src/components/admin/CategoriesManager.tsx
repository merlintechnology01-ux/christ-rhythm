'use client';

import { useMemo, useState } from 'react';

export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  description: string;
  tags: string[];
  status: 'PUBLISHED' | 'HIDDEN';
  songsCount: number;
}

export default function CategoriesManager({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const [items, setItems] = useState<CategoryRow[]>(initialCategories);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'HIDDEN'>('ALL');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add form
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState<'PUBLISHED' | 'HIDDEN'>('PUBLISHED');
  const [creating, setCreating] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStatus, setEditStatus] = useState<'PUBLISHED' | 'HIDDEN'>('PUBLISHED');

  const counts = useMemo(() => {
    const pub = items.filter((c) => c.status === 'PUBLISHED').length;
    const hid = items.length - pub;
    return { total: items.length, pub, hid };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, search, statusFilter]);

  const flash = (type: 'ok' | 'err', text: string) => {
    setMessage({ type, text });
    window.setTimeout(() => setMessage(null), 3500);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          tags: newTags,
          description: newDesc.trim(),
          status: newStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Create failed');
      setItems((prev) => [...prev, data.category]);
      setNewName('');
      setNewTags('');
      setNewDesc('');
      setNewStatus('PUBLISHED');
      setShowAdd(false);
      flash('ok', `Added "${data.category.name}"`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to create category');
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (c: CategoryRow) => {
    setEditingId(c.id);
    setEditName(c.name);
    setEditSlug(c.slug);
    setEditTags(c.tags.join(', '));
    setEditDesc(c.description);
    setEditStatus(c.status);
  };

  const handleSaveEdit = async (id: number) => {
    if (!editName.trim()) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          slug: editSlug.trim(),
          tags: editTags,
          description: editDesc.trim(),
          status: editStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setItems((prev) => prev.map((c) => (c.id === id ? data.category : c)));
      setEditingId(null);
      flash('ok', `Saved "${data.category.name}"`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to update category');
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublish = async (c: CategoryRow) => {
    const nextStatus = c.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED';
    setBusyId(c.id);
    try {
      const res = await fetch(`/api/admin/categories/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status update failed');
      setItems((prev) => prev.map((item) => (item.id === c.id ? data.category : item)));
      flash('ok', `${c.name} is now ${nextStatus}`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (c: CategoryRow) => {
    const msg =
      c.songsCount > 0
        ? `Delete "${c.name}"? (${c.songsCount} linked songs will stay safe with no category.)`
        : `Delete "${c.name}"?`;
    if (!window.confirm(msg)) return;
    setBusyId(c.id);
    try {
      const res = await fetch(`/api/admin/categories/${c.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setItems((prev) => prev.filter((item) => item.id !== c.id));
      flash('ok', `Deleted "${c.name}"`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to delete category');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">
            Categories ({counts.total})
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-bold">
            <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5">
              Published: {counts.pub}
            </span>
            <span className="rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5">
              Hidden: {counts.hid}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="rounded-xl bg-[#06295c] hover:bg-[#0a3c85] text-white px-4 py-2 text-xs font-bold transition"
        >
          {showAdd ? '✕ Close' : '+ Add Category'}
        </button>
      </div>

      {/* Feedback Toast */}
      {message && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${
            message.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Add Category Form */}
      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#06295c]">
            New Category
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Category Name (e.g. Choir)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              placeholder="Tags (comma separated: choir, praise)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as 'PUBLISHED' | 'HIDDEN')}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="HIDDEN">HIDDEN</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-4 py-2 text-xs font-bold transition"
            >
              {creating ? 'Saving...' : 'Save Category'}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl border border-slate-300 bg-white text-slate-700 px-4 py-2 text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(['ALL', 'PUBLISHED', 'HIDDEN'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-3.5 py-1 text-xs font-bold border transition ${
                statusFilter === tab
                  ? 'bg-[#06295c] border-[#06295c] text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or tag..."
          className="w-full sm:w-64 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Tags</th>
              <th className="py-3 pr-4">Songs</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c) => {
              const isEditing = editingId === c.id;
              const isBusy = busyId === c.id;

              if (isEditing) {
                return (
                  <tr key={c.id} className="bg-blue-50/50">
                    <td className="py-3 pr-3 align-top space-y-1.5">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold text-slate-900"
                        placeholder="Category name"
                      />
                      <input
                        type="text"
                        value={editSlug}
                        onChange={(e) => setEditSlug(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-600"
                        placeholder="slug"
                      />
                    </td>
                    <td className="py-3 pr-3 align-top space-y-1.5">
                      <input
                        type="text"
                        value={editTags}
                        onChange={(e) => setEditTags(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                        placeholder="tag1, tag2, tag3"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-600"
                        placeholder="Description"
                      />
                    </td>
                    <td className="py-3 pr-3 align-top font-semibold text-slate-700">
                      {c.songsCount}
                    </td>
                    <td className="py-3 pr-3 align-top">
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as 'PUBLISHED' | 'HIDDEN')}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-slate-900"
                      >
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="HIDDEN">HIDDEN</option>
                      </select>
                    </td>
                    <td className="py-3 align-top text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveEdit(c.id)}
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-3 py-1.5 text-xs font-bold"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-300 bg-white text-slate-700 px-3 py-1.5 text-xs font-bold"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={c.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 pr-4">
                    <div className="font-bold text-[#06295c]">{c.name}</div>
                    <div className="text-[11px] text-slate-400">/{c.slug}</div>
                  </td>
                  <td className="py-3.5 pr-4">
                    {c.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {c.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className="text-[11px] font-semibold text-blue-600 hover:underline"
                      >
                        + Add tags
                      </button>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 font-semibold text-slate-700">{c.songsCount}</td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                        c.status === 'PUBLISHED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEdit(c)}
                      className="rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 px-2.5 py-1 text-xs font-bold transition"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleTogglePublish(c)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition ${
                        c.status === 'PUBLISHED'
                          ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                          : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      {c.status === 'PUBLISHED' ? 'Hide' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(c)}
                      className="rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-2.5 py-1 text-xs font-bold transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs font-semibold text-slate-400">
                  No categories match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
