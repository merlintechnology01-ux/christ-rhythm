'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const SECTIONS = [
  { key: 'songs', label: 'Songs', desc: 'All song lyrics pages & Songs dropdown in Header', adminHref: '/admin/songs' },
  { key: 'upload_song', label: 'Upload Song', desc: 'Song Upload feature visibility', adminHref: '/admin/songs/upload' },
  { key: 'ppt', label: 'PPT Builder', desc: 'PowerPoint Builder tool', adminHref: '/admin/ppt-builder' },
  { key: 'artists', label: 'Artists', desc: 'Featured Artists grid on Home & Artists pages', adminHref: '/admin/artists' },
  { key: 'categories', label: 'Categories', desc: 'Collections / Categories grid on Home Page', adminHref: '/admin/categories' },
  { key: 'praises', label: '1000 Praises', desc: '1000 Praises menu link & page', adminHref: '/admin/praises' },
  { key: 'daily_verses', label: 'Daily Verses (Daily Manna)', desc: 'Daily Manna menu link & verses', adminHref: '/admin/verses' },
  { key: 'quotes', label: 'Quotes Marquee', desc: 'Scrolling Bible quotes marquee on Home Page', adminHref: '/admin/quotes' },
  { key: 'bible', label: 'Bible & Daily Bible Plans', desc: 'Bible dropdown, 66 books & 365/90-day study plans', adminHref: '/admin/bible' },
  { key: 'quiz', label: 'Bible Quiz (Overall)', desc: 'Quiz dropdown in Header & /quiz page', adminHref: '/admin/quiz' },
  { key: 'quiz_children', label: "Children's Bible Quiz", desc: 'Children’s Bible Quiz section', adminHref: '/admin/quiz' },
  { key: 'quiz_adult', label: 'Adult Bible Quiz', desc: 'Adult Bible Quiz section', adminHref: '/admin/quiz' },
  { key: 'kids', label: 'Christ Kids', desc: 'Christ Kids dropdown in Header & /kids zone', adminHref: '/admin/kids' },
] as const;

export default function AdminVisibilityManager() {
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [meta, setMeta] = useState<Record<string, { label: string; desc: string }>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const load = async () => {
    try {
      const res = await fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data?.hidden) { setHidden(data.hidden); window.dispatchEvent(new Event('visibility-updated')); }
      if (data?.meta) setMeta(data.meta);
    } catch {
      setStatusMsg({ text: 'Could not load visibility settings.', isError: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleSection = async (key: string, nextHidden: boolean, label: string) => {
    setSavingKey(key);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, isHidden: nextHidden }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ text: data?.error || 'Action failed. Please check login.', isError: true });
        return;
      }
      if (data?.hidden) { setHidden(data.hidden); window.dispatchEvent(new Event('visibility-updated')); }
      setStatusMsg({
        text: nextHidden
          ? `🙈 "${label}" is now Hidden from public visitors.`
          : `🚀 "${label}" is now Published live!`,
      });
    } catch {
      setStatusMsg({ text: 'Network error while updating visibility.', isError: true });
    } finally {
      setSavingKey(null);
    }
  };

  const bulkAction = async (action: 'hide_all' | 'release_all') => {
    setSavingKey(action);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ text: data?.error || 'Bulk action failed.', isError: true });
        return;
      }
      if (data?.hidden) { setHidden(data.hidden); window.dispatchEvent(new Event('visibility-updated')); }
      setStatusMsg({
        text:
          action === 'hide_all'
            ? '🙈 All sections are now Hidden (Draft Mode).'
            : '🚀 All sections are now Published live!',
      });
    } catch {
      setStatusMsg({ text: 'Network error during bulk update.', isError: true });
    } finally {
      setSavingKey(null);
    }
  };

  const startEdit = (key: string, currentLabel: string, currentDesc: string) => {
    setEditingKey(key);
    setEditLabel(currentLabel);
    setEditDesc(currentDesc);
    setStatusMsg(null);
  };

  const saveEdit = async (key: string) => {
    setSavingKey(key);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit',
          key,
          label: editLabel,
          desc: editDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ text: data?.error || 'Failed to save changes.', isError: true });
        return;
      }
      if (data?.hidden) { setHidden(data.hidden); window.dispatchEvent(new Event('visibility-updated')); }
      if (data?.meta) setMeta(data.meta);
      setEditingKey(null);
      setStatusMsg({ text: `💾 Saved changes for "${editLabel}".` });
    } catch {
      setStatusMsg({ text: 'Network error while saving.', isError: true });
    } finally {
      setSavingKey(null);
    }
  };

  const deleteReset = async (key: string, label: string) => {
    if (!confirm(`Reset / Delete custom visibility state for "${label}"?`)) return;
    setSavingKey(key);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', key }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ text: data?.error || 'Delete failed.', isError: true });
        return;
      }
      if (data?.hidden) { setHidden(data.hidden); window.dispatchEvent(new Event('visibility-updated')); }
      if (data?.meta) setMeta(data.meta);
      if (editingKey === key) setEditingKey(null);
      setStatusMsg({ text: `🗑️ Reset "${label}" to default.` });
    } catch {
      setStatusMsg({ text: 'Network error during reset.', isError: true });
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 text-slate-300 text-sm">
        Loading publish &amp; hide controls...
      </div>
    );
  }

  return (
    <div className="space-y-6 text-white">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-white">
            Publish / Hide Controls (Edit • Save • Delete • Hide)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Only sections marked 🟢 Published appear on the public site. Click 🙈 Hide anytime to keep a section private until you click 🚀 Publish.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => bulkAction('release_all')}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition"
          >
            🚀 Publish All
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => bulkAction('hide_all')}
            className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-extrabold transition"
          >
            🙈 Hide All
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`rounded-2xl px-5 py-3.5 text-sm font-bold border ${
            statusMsg.isError
              ? 'bg-rose-950/60 border-rose-500/50 text-rose-200'
              : 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SECTIONS.map((sec) => {
          const isHidden = Boolean(hidden[sec.key]);
          const busy = savingKey === sec.key;
          const displayLabel = meta[sec.key]?.label || sec.label;
          const displayDesc = meta[sec.key]?.desc || sec.desc;
          const isEditing = editingKey === sec.key;

          return (
            <div
              key={sec.key}
              className={`rounded-2xl p-5 border space-y-4 transition ${
                isHidden
                  ? 'bg-rose-950/30 border-rose-500/40'
                  : 'bg-slate-900 border-slate-700'
              }`}
            >
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    placeholder="Section Name"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white text-sm font-bold"
                  />
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-slate-200 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => saveEdit(sec.key)}
                      className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold"
                    >
                      {busy ? 'Saving...' : '💾 Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKey(null)}
                      className="px-3 py-1.5 rounded-xl bg-slate-700 text-slate-200 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            isHidden
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {isHidden ? '🔴 Hidden' : '🟢 Published'}
                        </span>
                        <h3 className="text-sm font-extrabold text-white">{displayLabel}</h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{displayDesc}</p>
                    </div>

                    <Link
                      href={sec.adminHref}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-amber-300 shrink-0"
                    >
                      Open &rarr;
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleSection(sec.key, !isHidden, displayLabel)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                        isHidden
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {busy ? '...' : isHidden ? '🚀 Publish' : '🙈 Hide'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => startEdit(sec.key, displayLabel, displayDesc)}
                      className="px-3 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs font-bold"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteReset(sec.key, displayLabel)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 text-xs font-bold"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
