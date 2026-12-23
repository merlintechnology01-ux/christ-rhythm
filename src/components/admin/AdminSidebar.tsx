'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import AdminRowVisibilityEnhancer from '@/components/admin/AdminRowVisibilityEnhancer';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin' },
  { label: 'Songs', href: '/admin/songs' },
  { label: 'Upload Song', href: '/admin/songs/upload' },
  { label: 'PPT Builder', href: '/admin/ppt-builder' },
  { label: 'Artists', href: '/admin/artists' },
  { label: 'Categories', href: '/admin/categories' },
  { label: '1000 Praises', href: '/admin/praises' },
  { label: 'Daily Manna', href: '/admin/daily-manna' },
  { label: 'Daily Verses', href: '/admin/verses' },
  { label: 'Quotes Marquee', href: '/admin/quotes' },
  { label: 'Bible & Plans', href: '/admin/bible' },
  { label: 'Bible Quiz', href: '/admin/quiz' },
  { label: 'Christ Kids', href: '/admin/kids' },
  { label: 'Users', href: '/admin/users' },
  { label: 'Homepage Manager', href: '/admin/homepage-manager' },
  { label: 'YouTube Manager', href: '/admin/youtube-manager' },
  { label: 'Worship Mode', href: '/admin/worship-mode' },
  { label: 'Prayer Requests', href: '/admin/prayer-requests' },
  { label: 'Artist Submissions', href: '/admin/artist-submissions' },
  { label: 'Correction Forms', href: '/admin/corrections' },
  { label: 'Settings', href: '/admin/settings' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="w-full md:w-64 p-6 flex flex-col justify-between shadow-lg"
      style={{ backgroundColor: '#06295c', color: '#ffffff' }}
    >
      <div>
        <div className="mb-8 text-center">
          <div className="text-2xl font-bold" style={{ color: '#f8c146' }}>✝</div>
          <h1 className="text-xl font-extrabold tracking-tight mt-1" style={{ color: '#ffffff' }}>
            Christ Rhythm
          </h1>
          <p className="text-[11px]" style={{ color: '#cbd5e1' }}>
            Worship • Praise • Be Blessed
          </p>
        </div>

        <nav className="space-y-1.5 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === '/admin/corrections' && pathname === '/admin/correction-forms');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl transition ${
                  active ? 'bg-blue-600 font-bold shadow-sm' : 'hover:bg-blue-900'
                }`}
                style={{ color: active ? '#ffffff' : '#e2e8f0' }}
              >
                <span style={{ color: active ? '#ffffff' : '#e2e8f0' }}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="pt-6 border-t border-blue-900 space-y-2 mt-6">
        <Link
          href="/"
          className="block text-xs hover:underline"
          style={{ color: '#cbd5e1' }}
        >
          &larr; Public Website
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="text-xs hover:underline"
          style={{ color: '#fca5a5' }}
        >
          Logout
        </button>
      </div>
      <AdminRowVisibilityEnhancer />
    </aside>
  );
}
