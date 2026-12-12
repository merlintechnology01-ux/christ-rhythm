'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { label: 'Home', href: '/', icon: '⌂' },
  { label: 'Bible', href: '/bible', icon: '📖' },
  { label: 'Praises', href: '/praises', icon: '🙏' },
  { label: 'Devotion', href: '/devotion', icon: '✨' },
  { label: 'Quiz', href: '/quiz', icon: '❓' },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#111214]/95 backdrop-blur border-t border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.45)]"
    >
      <div className="grid grid-cols-5 h-16">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${
                active ? 'text-[#f5ad42]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="text-base leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
