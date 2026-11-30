'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [query, setQuery] = useState('');

  if (pathname?.startsWith('/admin')) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/songs?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/songs', label: 'Songs' },
    { href: '/praises', label: '1000 Praises' },
    { href: '/daily-manna', label: 'Daily Manna' },
    { href: '/contact', label: 'Contact Us' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#06295c] text-[#f8c146] flex items-center justify-center font-extrabold text-xl shadow-sm">
            ✝
          </div>
          <div>
            <span className="block text-xl font-extrabold text-[#06295c] leading-none">
              Christ Rhythm
            </span>
            <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
              Worship • Praise • Be Blessed
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`py-2 border-b-2 transition ${
                  active ? 'border-[#06295c] text-[#06295c]' : 'border-transparent hover:text-[#06295c]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="hidden sm:flex items-center bg-slate-100 rounded-full px-3.5 py-2 border border-slate-200">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search songs..."
              className="bg-transparent text-sm text-slate-700 focus:outline-none w-36 md:w-44"
            />
            <button type="submit" className="text-slate-500 hover:text-[#06295c] text-xs font-bold pl-1">
              Go
            </button>
          </form>

          {session?.user ? (
            <div className="flex items-center gap-2">
              {(session.user as any).role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="bg-[#f8c146] text-[#06295c] px-3.5 py-2 rounded-full text-xs font-bold hover:bg-amber-400 transition"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="bg-[#06295c] text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-blue-900 transition"
              >
                Profile
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="text-xs font-semibold text-slate-500 hover:text-red-600 px-2"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="bg-[#06295c] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold hover:bg-blue-900 transition shadow-sm whitespace-nowrap"
            >
              Login / Signup
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
