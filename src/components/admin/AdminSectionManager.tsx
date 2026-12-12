'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface SectionItem {
  key: string;
  title: string;
  desc: string;
  editHref: string;
  publicHref: string;
  canHide?: boolean;
}

const SECTIONS: SectionItem[] = [
  { key: 'home', title: 'Home', desc: 'Hero banner, New Songs, Bible chapters & Top artists', editHref: '/admin', publicHref: '/', canHide: false },
  { key: 'songs', title: 'Songs', desc: 'Tamil, English, Hindi, Telugu & Malayalam lyrics', editHref: '/admin/songs', publicHref: '/songs', canHide: true },
  { key: 'bible', title: 'Bible', desc: '66 Books Hub, 5-language Bible & Presenter mode', editHref: '/admin/bible-hub', publicHref: '/bible', canHide: true },
  { key: 'quiz', title: 'Quiz', desc: 'Children & Adult Bible quiz questions', editHref: '/admin/quiz', publicHref: '/quiz', canHide: true },
  { key: 'kids', title: 'Christ Kids', desc: 'Stories, Kids Songs, Memory Verses, Puzzles & Colouring', editHref: '/admin/kids', publicHref: '/kids', canHide: true },
  { key: 'praises', title: '1000 Praises', desc: 'Clean single-line praises with Publish / Hide / Edit / Delete', editHref: '/admin/praises', publicHref: '/praises', canHide: true },
  { key: 'daily_verses', title: 'Daily Manna (Verses)', desc: 'Daily verses & Excel/CSV bulk upload', editHref: '/admin/daily-manna', publicHref: '/daily-manna', canHide: true },
  { key: 'verse_images', title: 'Verse Images', desc: 'Day & Night Verse Image Maker (PNG download)', editHref: '/admin/verse-images', publicHref: '/verse-image', canHide: true },
  { key: 'devotion', title: 'Daily Devotion', desc: 'Devotion, கவிதை, சுருக்கமான கதை & விளக்கவுரைகள்', editHref: '/admin/devotion', publicHref: '/devotion', canHide: true },
  { key: 'artists', title: 'Top Artists', desc: 'Singers & Composers (letter badge pills)', editHref: '/admin/artists', publicHref: '/artists', canHide: true },
  { key: 'ppt', title: 'PPT Presenter', desc: 'Church song projection slides manager', editHref: '/admin/ppt-presenter', publicHref: '/ppt-presenter', canHide: true },
  { key: 'contact', title: 'Contact Us', desc: 'Prayer requests & contact messages', editHref: '/admin/contact', publicHref: '/contact', canHide: true },
];

export default function AdminSectionManager() {
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<string>('');

  useEffect(() => {
    fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.hidden && typeof d.hidden === 'object') {
          setHidden(d.hidden);
        }
      })
      .catch(() => {});
  }, []);

  const setVisibility = async (key: string, shouldHide: boolean, label: string) => {
    setSavingKey(key);
    setMsg('');
    const next = { ...hidden, [key]: shouldHide };
    setHidden(next);
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, section: key, hidden: shouldHide, isHidden: shouldHide }),
      });
      if (res.ok) {
        setMsg(shouldHide ? `🙈 "${label}" hidden from live site.` : `🟢 "${label}" published live!`);
      } else {
        setMsg(`Updated "${label}" locally (API returned ${res.status}).`);
      }
    } catch {
      setMsg(`Could not reach visibility API for "${label}".`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleDelete = async (item: SectionItem) => {
    if (!item.canHide) return;
    const ok = window.confirm(`Hide / remove "${item.title}" from the live Header menu? You can Publish it back anytime.`);
    if (!ok) return;
    await setVisibility(item.key, true, item.title);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          All Site Sections — Publish · Hide · Edit · Delete
        </h2>
        {msg && (
          <span className="rounded-full bg-[#171a21] border border-slate-700 px-3 py-1 text-xs font-semibold text-[#f5ad42]">
            {msg}
          </span>
        )}
      </div>

      <div className="rounded-2xl bg-[#171a21] border border-slate-800 overflow-hidden">
        <div className="divide-y divide-slate-800/80">
          {SECTIONS.map((item) => {
            const isHidden = Boolean(hidden[item.key]);
            const busy = savingKey === item.key;
            return (
              <div
                key={item.key}
                className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 hover:bg-[#1c2029] transition"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-sm sm:text-base font-extrabold text-white">{item.title}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isHidden
                          ? 'bg-slate-800 text-slate-400 border border-slate-700'
                          : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {isHidden ? '🙈 Hidden' : '🟢 Live'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">{item.desc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={item.editHref}
                    className="rounded-lg bg-sky-600/20 border border-sky-500/40 hover:bg-sky-600/30 px-3 py-1.5 text-xs font-bold text-sky-300 transition whitespace-nowrap"
                  >
                    ✏️ Edit
                  </Link>

                  <Link
                    href={item.publicHref}
                    className="rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-500 px-3 py-1.5 text-xs font-bold text-slate-200 transition whitespace-nowrap"
                  >
                    View
                  </Link>

                  {item.canHide && (
                    <>
                      <button
                        type="button"
                        disabled={busy || !isHidden}
                        onClick={() => setVisibility(item.key, false, item.title)}
                        className="rounded-lg bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-emerald-300 transition whitespace-nowrap"
                      >
                        🚀 Publish
                      </button>
                      <button
                        type="button"
                        disabled={busy || isHidden}
                        onClick={() => setVisibility(item.key, true, item.title)}
                        className="rounded-lg bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-amber-300 transition whitespace-nowrap"
                      >
                        🙈 Hide
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(item)}
                        className="rounded-lg bg-rose-600/20 border border-rose-500/40 hover:bg-rose-600/30 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-rose-300 transition whitespace-nowrap"
                      >
                        🗑️ Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
