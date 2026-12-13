'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import BibleAudioBar from '@/components/bible/BibleAudioBar';
import BibleHeroShortcuts from '@/components/bible/BibleHeroShortcuts';
import ThemeToggle from '@/components/layout/ThemeToggle';

const LANGUAGES = ['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam'];
const BIBLE_LANGUAGES = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'];
const KIDS_MENU = [
  { label: '📖 Bible Stories', href: '/kids?tab=stories' },
  { label: '🎵 Kids Songs', href: '/kids?tab=songs' },
  { label: '⭐ Memory Verses', href: '/kids?tab=verses' },
  { label: '🧩 Puzzle Games', href: '/kids?tab=puzzles' },
  { label: '🎨 Colouring Pages', href: '/kids?tab=colour' },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [query, setQuery] = useState('');
  const [songsOpen, setSongsOpen] = useState(false);
  const [bibleOpen, setBibleOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [kidsOpen, setKidsOpen] = useState(false);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const loadVis = () => {
      fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.hidden) setHidden(d.hidden);
        })
        .catch(() => {});
    };
    loadVis();
    window.addEventListener('focus', loadVis);
    return () => window.removeEventListener('focus', loadVis);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/songs?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <>
    <header className="sticky top-0 z-50 bg-[#0f1115]/95 backdrop-blur border-b border-slate-800/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#f5ad42] text-[#0f1115] flex items-center justify-center font-extrabold text-xl shadow-sm">
            ✝
          </div>
          <div>
            <span className="block text-xl font-extrabold text-white leading-none">
              Christ Rhythm
            </span>
            <span className="block text-[11px] font-medium text-slate-400 mt-0.5">
              Worship • Praise • Be Blessed
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-200">
          <Link
            href="/"
            className={`py-2 border-b-2 transition ${
              pathname === '/' ? 'border-[#f5ad42] text-[#f5ad42]' : 'border-transparent hover:text-[#f5ad42]'
            }`}
          >
            Home
          </Link>

          {!hidden.songs && (
            <div
              className="relative"
              onMouseEnter={() => setSongsOpen(true)}
              onMouseLeave={() => setSongsOpen(false)}
            >
              <Link
                href="/songs"
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 ${
                  pathname?.startsWith('/songs') || pathname?.startsWith('/song')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Songs</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {songsOpen && (
                <div data-keep-dark="true" style={{ backgroundColor: "#0f1d2b", color: "#f8fafc", borderColor: "#334155" }} className="absolute left-0 top-full w-44 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/songs"
                    onClick={() => setSongsOpen(false)}
                    style={{ color: "#f8c146" }} className="block px-4 py-2 text-sm font-bold hover:bg-slate-800 transition"
                  >
                    All Songs
                  </Link>
                  {LANGUAGES.map((lang) => (
                    <Link
                      key={lang}
                      href={`/songs?language=${encodeURIComponent(lang)}`}
                      onClick={() => setSongsOpen(false)}
                      style={{ color: "#f1f5f9" }} className="block px-4 py-2 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                    >
                      {lang}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {!hidden.bible && (
            <div
              className="relative"
              onMouseEnter={() => setBibleOpen(true)}
              onMouseLeave={() => setBibleOpen(false)}
            >
              <Link
                href="/bible"
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 ${
                  pathname?.startsWith('/bible')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Bible</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {bibleOpen && (
                <div data-keep-dark="true" style={{ backgroundColor: "#0f1d2b", color: "#f8fafc", borderColor: "#334155" }} className="absolute left-0 top-full w-52 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/bible"
                    onClick={() => setBibleOpen(false)}
                    style={{ color: "#f8c146" }} className="block px-4 py-2 text-sm font-bold hover:bg-slate-800 transition"
                  >
                    All Bibles
                  </Link>
                  {BIBLE_LANGUAGES.map((lang) => (
                    <Link
                      key={lang}
                      href={`/bible?lang=${encodeURIComponent(lang)}`}
                      onClick={() => setBibleOpen(false)}
                      style={{ color: "#f1f5f9" }} className="block px-4 py-2 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                    >
                      {lang} Bible
                    </Link>
                  ))}
                  <div className="my-1 border-t border-slate-700" />
                  <Link
                    href="/bible-plan"
                    onClick={() => setBibleOpen(false)}
                    style={{ color: "#fcd34d" }} className="block px-4 py-2 text-xs font-bold hover:bg-slate-800 transition"
                  >
                    365 &amp; 90-Day Study Plans
                  </Link>
                </div>
              )}
            </div>
          )}

          {!hidden.quiz && (
            <div
              className="relative"
              onMouseEnter={() => setQuizOpen(true)}
              onMouseLeave={() => setQuizOpen(false)}
            >
              <Link
                href="/quiz"
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 ${
                  pathname?.startsWith('/quiz')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Quiz</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {quizOpen && (
                <div data-keep-dark="true" style={{ backgroundColor: "#0f1d2b", color: "#f8fafc", borderColor: "#334155" }} className="absolute left-0 top-full w-56 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/quiz"
                    onClick={() => setQuizOpen(false)}
                    style={{ color: "#f8c146" }} className="block px-4 py-2 text-sm font-bold hover:bg-slate-800 transition"
                  >
                    All Bible Quiz
                  </Link>
                  {!hidden.quiz_children && (
                    <Link
                      href="/quiz?type=children"
                      onClick={() => setQuizOpen(false)}
                      style={{ color: "#f1f5f9" }} className="block px-4 py-2 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                    >
                      🧒 Children&apos;s Bible Quiz
                    </Link>
                  )}
                  {!hidden.quiz_adult && (
                    <Link
                      href="/quiz?type=adult"
                      onClick={() => setQuizOpen(false)}
                      style={{ color: "#f1f5f9" }} className="block px-4 py-2 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                    >
                      🧑 Adult Bible Quiz
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {!hidden.kids && (
            <div
              className="relative"
              onMouseEnter={() => setKidsOpen(true)}
              onMouseLeave={() => setKidsOpen(false)}
            >
              <Link
                href="/kids"
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 ${
                  pathname?.startsWith('/kids')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Christ Kids</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {kidsOpen && (
                <div data-keep-dark="true" style={{ backgroundColor: "#0f1d2b", color: "#f8fafc", borderColor: "#334155" }} className="absolute left-0 top-full w-56 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/kids"
                    onClick={() => setKidsOpen(false)}
                    style={{ color: "#f8c146" }} className="block px-4 py-2 text-sm font-bold hover:bg-slate-800 transition"
                  >
                    All Christ Kids
                  </Link>
                  {KIDS_MENU.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setKidsOpen(false)}
                      style={{ color: "#f1f5f9" }} className="block px-4 py-2 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {!hidden.praises && (
            <Link
              href="/praises"
              className={`py-2 border-b-2 transition whitespace-nowrap ${
                pathname === '/praises' ? 'border-[#f5ad42] text-[#f5ad42]' : 'border-transparent hover:text-[#f5ad42]'
              }`}
            >
              1000 Praises
            </Link>
          )}

          {!hidden.daily_verses && (
            <Link
              href="/daily-manna"
              className={`py-2 border-b-2 transition whitespace-nowrap ${
                pathname === '/daily-manna' ? 'border-[#f5ad42] text-[#f5ad42]' : 'border-transparent hover:text-[#f5ad42]'
              }`}
            >
              Daily Manna
            </Link>
          )}

          <Link
            href="/contact"
            className={`py-2 border-b-2 transition whitespace-nowrap ${
              pathname === '/contact' ? 'border-[#f5ad42] text-[#f5ad42]' : 'border-transparent hover:text-[#f5ad42]'
            }`}
          >
            Contact Us
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {!hidden.songs && (
            <form onSubmit={handleSearch} data-keep-dark="true" style={{ backgroundColor: "#ffffff", borderColor: "#cbd5e1" }} className="hidden sm:flex items-center rounded-full px-3.5 py-2 border">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search songs..."
                style={{ color: "#0f172a", backgroundColor: "transparent" }} className="text-sm focus:outline-none w-32 md:w-40 placeholder:text-slate-400"
              />
              <button type="submit" style={{ color: "#06295c" }} className="hover:text-amber-600 text-xs font-bold pl-1">
                Go
              </button>
            </form>
          )}

          {session?.user ? (
            <div className="flex items-center gap-2">
              {['ADMIN', 'EDITOR'].includes((session.user as any).role) && (
                <Link
                  href="/admin"
                  className="bg-[#f8c146] text-[#06295c] px-3.5 py-2 rounded-full text-xs font-bold hover:bg-amber-400 transition"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="bg-[#1e293b] text-white px-4 py-2 rounded-full border border-slate-700 text-xs font-bold hover:bg-amber-400 transition"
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
              className="bg-[#f5ad42] text-[#0f1115] px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold hover:bg-amber-400 transition shadow-sm whitespace-nowrap"
            >
              Login / Signup
            </Link>
          )}
        </div>
      </div>
    </header>
    <BibleHeroShortcuts />
    <BibleAudioBar />
    </>
  );
}
