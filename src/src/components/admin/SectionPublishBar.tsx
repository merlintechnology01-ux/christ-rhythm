'use client';

import { useEffect, useState } from 'react';

export default function SectionPublishBar({
  sectionKey,
  title,
}: {
  sectionKey: string;
  title: string;
}) {
  const [isHidden, setIsHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const load = () => {
      fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.hidden && typeof d.hidden[sectionKey] === 'boolean') {
            setIsHidden(Boolean(d.hidden[sectionKey]));
          }
        })
        .catch(() => {});
    };
    load();
    window.addEventListener('visibility-updated', load);
    return () => window.removeEventListener('visibility-updated', load);
  }, [sectionKey]);

  const toggle = async (nextHidden: boolean) => {
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: sectionKey, isHidden: nextHidden }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data?.error || 'Failed to update status');
      } else if (data?.hidden) {
        const updated = Boolean(data.hidden[sectionKey]);
        setIsHidden(updated);
        setStatusMsg(updated ? `${title} is now Hidden from public.` : `${title} is now Published live!`);
        window.dispatchEvent(new Event('visibility-updated'));
      }
    } catch {
      setStatusMsg('Network error updating status');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
        isHidden ? 'bg-rose-950/30 border-rose-500/40' : 'bg-emerald-950/20 border-emerald-500/30'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase ${
            isHidden ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
          }`}
        >
          {isHidden ? '🔴 Hidden (Draft)' : '🟢 Published (Live)'}
        </span>
        <span className="text-sm font-extrabold text-white">{title}</span>
        {statusMsg && <span className="text-xs font-bold text-amber-300">{statusMsg}</span>}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={busy || !isHidden}
          onClick={() => toggle(false)}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
            !isHidden
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
          }`}
        >
          {busy ? '...' : '🚀 Publish'}
        </button>
        <button
          type="button"
          disabled={busy || isHidden}
          onClick={() => toggle(true)}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
            isHidden
              ? 'bg-rose-500/30 text-rose-200 border border-rose-500/50 cursor-default'
              : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
          }`}
        >
          {busy ? '...' : '🙈 Hide'}
        </button>
      </div>
    </div>
  );
}
