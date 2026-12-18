'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import BibleAudioBar from '@/components/bible/BibleAudioBar';
import BibleHeroShortcuts from '@/components/bible/BibleHeroShortcuts';
import ThemeToggle from '@/components/layout/ThemeToggle';

const LANGUAGES = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'];
const BIBLE_LANGUAGES = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'];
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2.5">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#f5ad42] text-[#0f1115] flex items-center justify-center font-extrabold text-lg shadow-sm shrink-0">
            ✝
          </div>
          <div>
            <span className="cr-brand-title block text-lg xl:text-xl font-extrabold text-white leading-none whitespace-nowrap">
              Christ Rhythm
            </span>
            <span className="block text-[10px] font-medium text-slate-400 mt-0.5 whitespace-nowrap">
              Worship • Praise • Be Blessed
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] font-semibold text-slate-200 whitespace-nowrap">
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
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  pathname?.startsWith('/songs') || pathname?.startsWith('/song')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Songs</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {songsOpen && (
                <div className="absolute left-0 top-full w-44 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/songs"
                    onClick={() => setSongsOpen(false)}
                    className="block px-4 py-2 text-sm font-bold text-[#f8c146] hover:bg-slate-800 transition"
                  >
                    All Songs
                  </Link>
                  {LANGUAGES.map((lang) => (
                    <Link
                      key={lang}
                      href={`/songs?language=${encodeURIComponent(lang)}`}
                      onClick={() => setSongsOpen(false)}
                      className="block px-4 py-2 text-sm hover:bg-slate-800 transition"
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
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  pathname?.startsWith('/bible')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Bible</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {bibleOpen && (
                <div className="absolute left-0 top-full w-52 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/bible"
                    onClick={() => setBibleOpen(false)}
                    className="block px-4 py-2 text-sm font-bold text-[#f8c146] hover:bg-slate-800 transition"
                  >
                    All Bibles
                  </Link>
                  {BIBLE_LANGUAGES.map((lang) => (
                    <Link
                      key={lang}
                      href={`/bible?lang=${encodeURIComponent(lang)}`}
                      onClick={() => setBibleOpen(false)}
                      className="block px-4 py-2 text-sm hover:bg-slate-800 transition"
                    >
                      {lang} Bible
                    </Link>
                  ))}
                  <div className="my-1 border-t border-slate-700" />
                  <Link
                    href="/bible-plan"
                    onClick={() => setBibleOpen(false)}
                    className="block px-4 py-2 text-xs font-bold text-amber-300 hover:bg-slate-800 transition"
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
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  pathname?.startsWith('/quiz')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Quiz</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {quizOpen && (
                <div className="absolute left-0 top-full w-56 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/quiz"
                    onClick={() => setQuizOpen(false)}
                    className="block px-4 py-2 text-sm font-bold text-[#f8c146] hover:bg-slate-800 transition"
                  >
                    All Bible Quiz
                  </Link>
                  {!hidden.quiz_children && (
                    <Link
                      href="/quiz?type=children"
                      onClick={() => setQuizOpen(false)}
                      className="block px-4 py-2 text-sm hover:bg-slate-800 transition"
                    >
                      🧒 Children&apos;s Bible Quiz
                    </Link>
                  )}
                  {!hidden.quiz_adult && (
                    <Link
                      href="/quiz?type=adult"
                      onClick={() => setQuizOpen(false)}
                      className="block px-4 py-2 text-sm hover:bg-slate-800 transition"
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
                className={`py-2 border-b-2 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  pathname?.startsWith('/kids')
                    ? 'border-[#f5ad42] text-[#f5ad42]'
                    : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                <span>Christ Kids</span>
                <span className="text-[10px]">▼</span>
              </Link>
              {kidsOpen && (
                <div className="absolute left-0 top-full w-56 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                  <Link
                    href="/kids"
                    onClick={() => setKidsOpen(false)}
                    className="block px-4 py-2 text-sm font-bold text-[#f8c146] hover:bg-slate-800 transition"
                  >
                    All Christ Kids
                  </Link>
                  {KIDS_MENU.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setKidsOpen(false)}
                      className="block px-4 py-2 text-sm hover:bg-slate-800 transition"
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

          <Link
            href="/chords"
            className={`py-2 border-b-2 transition whitespace-nowrap ${
              pathname === '/chords' ? 'border-[#f5ad42] text-[#f5ad42]' : 'border-transparent hover:text-[#f5ad42]'
            }`}
          >
            Chords
          </Link>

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
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <ThemeToggle />
          {!hidden.songs && (
            <form onSubmit={handleSearch} className="hidden xl:flex items-center bg-[#171a21] rounded-full px-3 py-1.5 border border-slate-700/80 shrink-0">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search songs..."
                className="bg-transparent text-xs text-slate-200 focus:outline-none w-28"
              />
              <button type="submit" className="text-slate-500 hover:text-[#f5ad42] text-xs font-bold pl-1">
                Go
              </button>
            </form>
          )}

          {session?.user ? (
            <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              {['ADMIN', 'EDITOR'].includes((session.user as any).role) && (
                <Link
                  href="/admin"
                  className="bg-[#f5ad42] text-[#0f1115] px-3 py-1.5 rounded-full text-xs font-bold hover:bg-amber-400 transition whitespace-nowrap shrink-0"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="bg-[#1e293b] text-white px-3 py-1.5 rounded-full border border-slate-700 text-xs font-bold hover:bg-slate-700 transition whitespace-nowrap shrink-0"
              >
                Profile
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="text-xs font-semibold hover:text-red-500 px-1.5 whitespace-nowrap shrink-0"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="bg-[#f5ad42] text-[#0f1115] px-4 py-2 rounded-full text-xs font-bold hover:bg-amber-400 transition shadow-sm whitespace-nowrap shrink-0"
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
