'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/admin/youtube-manager', label: 'YouTube Manager' },
  { href: '/admin/worship-mode', label: 'Worship Mode' },
  { href: '/admin/prayer-requests', label: 'Prayer Requests' },
  { href: '/admin/artist-submissions', label: 'Artist Submissions' },
];

export default function AdminSubNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
      <Link
        href="/admin"
        className="mr-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
      >
        ← Admin
      </Link>
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              'rounded-lg px-3.5 py-2 text-xs font-semibold transition ' +
              (active
                ? 'bg-[#f5ad42] text-[#071930]'
                : 'border border-white/15 bg-[#0d2240] text-slate-200 hover:bg-white/10')
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
