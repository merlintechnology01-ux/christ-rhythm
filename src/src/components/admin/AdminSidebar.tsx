'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import AdminRowVisibilityEnhancer from '@/components/admin/AdminRowVisibilityEnhancer';
import AdminPraisesActions from '@/components/praises/AdminPraisesActions';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin' },
  { label: 'Songs', href: '/admin/songs' },
  { label: 'Upload Song', href: '/admin/songs/upload' },
  { label: 'PPT Builder', href: '/admin/ppt-builder' },
  { label: 'Artists', href: '/admin/artists' },
  { label: 'Categories', href: '/admin/categories' },
  { label: '1000 Praises', href: '/admin/praises' },
  { label: 'Daily Verses', href: '/admin/verses' },
  { label: 'Quotes Marquee', href: '/admin/quotes' },
  { label: 'Bible & Plans', href: '/admin/bible' },
  { label: 'Bible Quiz', href: '/admin/quiz' },
  { label: 'Christ Kids', href: '/admin/kids' },
  { label: 'Users', href: '/admin/users' },
  { label: 'Corrections', href: '/admin/corrections' },
  { label: 'Settings', href: '/admin/settings' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full md:w-64 bg-[#06295c] text-white p-6 flex flex-col justify-between shadow-lg">
      <div>
        <div className="mb-8 text-center">
          <div className="text-2xl text-[#f8c146] font-bold">✝</div>
          <h1 className="text-xl font-extrabold tracking-tight mt-1">Christ Rhythm</h1>
          <p className="text-[11px] text-slate-300">Worship • Praise • Be Blessed</p>
        </div>

        <nav className="space-y-1.5 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl transition ${
                  active ? 'bg-blue-600 text-white font-bold shadow-sm' : 'hover:bg-blue-900 text-slate-200'
                }`}
              >
                <span>{item.label}</span>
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
      <AdminPraisesActions />
    </aside>
  );
}
