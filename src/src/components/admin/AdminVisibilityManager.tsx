'use client';

import { useEffect, useState } from 'react';

const SECTIONS = [
  { key: 'songs', label: 'Songs', desc: 'All song lyrics pages & Songs dropdown in Header' },
  { key: 'upload_song', label: 'Upload Song', desc: 'Song Upload feature visibility' },
  { key: 'ppt', label: 'PPT Builder', desc: 'PowerPoint Builder tool' },
  { key: 'artists', label: 'Artists', desc: 'Featured Artists grid on Home & Artists pages' },
  { key: 'categories', label: 'Categories', desc: 'Collections / Categories grid on Home Page' },
  { key: 'praises', label: '1000 Praises', desc: '1000 Praises menu link & page' },
  { key: 'daily_verses', label: 'Daily Verses (Daily Manna)', desc: 'Daily Manna menu link & verses' },
  { key: 'quotes', label: 'Quotes Marquee', desc: 'Scrolling Bible quotes marquee on Home Page' },
  { key: 'bible', label: 'Bible & Daily Bible Plans', desc: 'Bible dropdown, 66 books & 365/90-day study plans' },
  { key: 'quiz', label: 'Bible Quiz (Overall)', desc: 'Quiz dropdown in Header & /quiz page' },
  { key: 'quiz_children', label: "Children's Bible Quiz", desc: 'Children’s Bible Quiz section' },
  { key: 'quiz_adult', label: 'Adult Bible Quiz', desc: 'Adult Bible Quiz section' },
  { key: 'kids', label: 'Christ Kids', desc: 'Christ Kids dropdown in Header & /kids zone' },
] as const;

export default function AdminVisibilityManager() {
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/visibility', { cache: 'no-store' });
      const data = await res.json();
      if (data?.hidden) setHidden(data.hidden);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleSection = async (key: string, nextHidden: boolean) => {
    setSavingKey(key);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, isHidden: nextHidden }),
      });
      const data = await res.json();
      if (data?.hidden) setHidden(data.hidden);
    } finally {
      setSavingKey(null);
    }
  };

  const bulkAction = async (action: 'hide_all' | 'release_all') => {
    setSavingKey(action);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data?.hidden) setHidden(data.hidden);
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 text-slate-300 text-sm">
        Loading section visibility controls...
      </div>
    );
  }

  return (
    <div className="space-y-6 text-white">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-white">
            Hide / Release Individual Sections
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Hide any section when you don&apos;t want visitors to see it, and click Release anytime to make it live again.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => bulkAction('release_all')}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition"
          >
            👁️ Release All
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SECTIONS.map((sec) => {
          const isHidden = Boolean(hidden[sec.key]);
          const busy = savingKey === sec.key;
          return (
            <div
              key={sec.key}
              className={`rounded-2xl p-5 border flex items-center justify-between gap-4 transition ${
                isHidden
                  ? 'bg-rose-950/30 border-rose-500/40'
                  : 'bg-slate-900 border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      isHidden
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {isHidden ? '🔴 Hidden' : '🟢 Released'}
                  </span>
                  <h3 className="text-sm font-extrabold text-white">{sec.label}</h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">{sec.desc}</p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => toggleSection(sec.key, !isHidden)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition shrink-0 ${
                  isHidden
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                }`}
              >
                {busy ? '...' : isHidden ? '👁️ Release' : '🙈 Hide'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
