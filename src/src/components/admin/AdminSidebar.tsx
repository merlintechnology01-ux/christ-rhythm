'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/admin/visibility', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.hidden) setHidden(d.hidden);
      })
      .catch(() => {});
  }, [pathname]);

  const navItems = [
    { label: 'Dashboard', href: '/admin', key: '' },
    { label: 'Hide / Release', href: '/admin/visibility', key: '' },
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
    { label: 'Users', href: '/admin/users', key: '' },
    { label: 'Corrections', href: '/admin/corrections', key: '' },
    { label: 'Settings', href: '/admin/settings', key: '' },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#06295c] text-white p-6 flex flex-col justify-between shadow-lg">
      <div>
        <div className="mb-8 text-center">
          <div className="text-2xl text-[#f8c146] font-bold">✝</div>
          <h1 className="text-xl font-extrabold tracking-tight mt-1">Christ Rhythm</h1>
          <p className="text-[11px] text-slate-300">Worship • Praise • Be Blessed</p>
        </div>
        <nav className="space-y-1.5 text-sm font-medium">
          {navItems.map((item) => {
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
      <div className="pt-6 border-t border-blue-900 space-y-2">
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
