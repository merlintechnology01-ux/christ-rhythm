'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', key: '' },
  { label: 'Songs', href: '/admin/songs', key: 'songs' },
  { label: 'Upload Song', href: '/admin/songs/upload', key: 'upload_song' },
  { label: 'PPT Builder', href: '/admin/ppt-builder', key: 'ppt' },
  { label: 'Artists', href: '/admin/artists', key: 'artists' },
  { label: 'Categories', href: '/admin/categories', key: 'categories' },
  { label: '1000 Praises', href: '/admin/praises', key: 'praises' },
  { label: 'Daily Verses', href: '/admin/verses', key: 'daily_verses' },
  { label: 'Quotes Marquee', href: '/admin/quotes', key: 'quotes' },
  { label: 'Bible & Plans', href: '/admin/bible', key: 'bible' },
  { label: 'Bible Quiz', href: '/admin/quiz', key: 'quiz' },
  { label: 'Christ Kids', href: '/admin/kids', key: 'kids' },
  { label: 'All Publish / Hide', href: '/admin/visibility', key: '' },
  { label: 'Users', href: '/admin/users', key: '' },
  { label: 'Corrections', href: '/admin/corrections', key: '' },
  { label: 'Settings', href: '/admin/settings', key: '' },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadVisibility = () => {
    fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.hidden) setHidden(d.hidden);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadVisibility();
    setStatusMsg('');
    window.addEventListener('visibility-updated', loadVisibility);
    return () => window.removeEventListener('visibility-updated', loadVisibility);
  }, [pathname]);

  // Match the longest matching folder route first (so /admin/songs/upload matches before /admin/songs)
  const activeFolder = [...NAV_ITEMS]
    .filter((i) => i.key && pathname?.startsWith(i.href))
    .sort((a, b) => b.href.length - a.href.length)[0];

  const toggleActiveFolder = async (nextHidden: boolean) => {
    if (!activeFolder?.key) return;
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: activeFolder.key, isHidden: nextHidden }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data?.error || 'Error');
      } else if (data?.hidden) {
        setHidden(data.hidden);
        setStatusMsg(nextHidden ? 'Hidden' : 'Published');
        window.dispatchEvent(new Event('visibility-updated'));
      }
    } catch {
      setStatusMsg('Network error');
    } finally {
      setBusy(false);
    }
  };

  const activeIsHidden = activeFolder?.key ? Boolean(hidden[activeFolder.key]) : false;

  return (
    <aside className="w-full md:w-64 bg-[#06295c] text-white p-6 flex flex-col justify-between shadow-lg">
      <div>
        <div className="mb-6 text-center">
          <div className="text-2xl text-[#f8c146] font-bold">✝</div>
          <h1 className="text-xl font-extrabold tracking-tight mt-1">Christ Rhythm</h1>
          <p className="text-[11px] text-slate-300">Worship • Praise • Be Blessed</p>
        </div>

        {/* Built-in Publish / Hide control for whichever Admin folder is currently open */}
        {activeFolder && (
          <div
            className={`mb-5 rounded-2xl p-3.5 border space-y-2.5 ${
              activeIsHidden
                ? 'bg-rose-950/50 border-rose-400/50'
                : 'bg-emerald-950/40 border-emerald-400/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-slate-200 truncate">
                {activeFolder.label}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  activeIsHidden
                    ? 'bg-rose-500/30 text-rose-200'
                    : 'bg-emerald-500/30 text-emerald-200'
                }`}
              >
                {activeIsHidden ? '🔴 Hidden' : '🟢 Live'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={busy || !activeIsHidden}
                onClick={() => toggleActiveFolder(false)}
                className={`py-1.5 rounded-lg text-[11px] font-extrabold transition ${
                  !activeIsHidden
                    ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                }`}
              >
                🚀 Publish
              </button>
              <button
                type="button"
                disabled={busy || activeIsHidden}
                onClick={() => toggleActiveFolder(true)}
                className={`py-1.5 rounded-lg text-[11px] font-extrabold transition ${
                  activeIsHidden
                    ? 'bg-rose-500/30 text-rose-200 cursor-default'
                    : 'bg-rose-500/25 hover:bg-rose-500/40 text-rose-200 border border-rose-400/40'
                }`}
              >
                🙈 Hide
              </button>
            </div>
            {statusMsg && (
              <p className="text-[10px] font-bold text-amber-300 text-center">{statusMsg}</p>
            )}
          </div>
        )}

        <nav className="space-y-1.5 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const isHidden = item.key ? Boolean(hidden[item.key]) : false;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl transition ${
                  active ? 'bg-blue-600 text-white font-bold shadow-sm' : 'hover:bg-blue-900 text-slate-200'
                }`}
              >
                <span>{item.label}</span>
                {isHidden && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 font-bold">
                    Hidden
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="pt-6 border-t border-blue-900 space-y-2 mt-6">
        <Link href="/" className="block text-xs text-slate-300 hover:text-[#f8c146]">
          &larr; Public Website
        </Link>
        <button onClick={() => signOut({ callbackUrl: '/' })} className="text-xs text-slate-300 hover:text-red-300">
          Logout
        </button>
      </div>
    </aside>
  );
}
