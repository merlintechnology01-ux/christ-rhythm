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
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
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

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileOpen(false);
    setSongsOpen(false);
    setBibleOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setMobileOpen(false);
      router.push(`/songs?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const isMoreActive =
    pathname?.startsWith('/praises') ||
    pathname?.startsWith('/daily-manna') ||
    pathname?.startsWith('/quiz') ||
    pathname?.startsWith('/kids') ||
    pathname?.startsWith('/ppt-request');

  const hasMoreItems = !hidden.praises || !hidden.daily_verses || !hidden.quiz || !hidden.kids;

  return (
    <>
      <header className="sticky top-0 z-50 backdrop-blur border-b border-slate-800/80 shadow-sm" style={{ background: "linear-gradient(90deg, rgba(7, 25, 48, 0.97) 0%, rgba(28, 22, 66, 0.97) 55%, rgba(11, 36, 68, 0.97) 100%)", color: "#ffffff" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/images/christ-rhythm-logo.png"
              alt="Christ Rhythm"
              className="w-14 h-11 object-contain shrink-0 drop-shadow-md"
            />
            <div>
              <span className="cr-brand-title cr-keep-white block text-lg xl:text-xl font-extrabold leading-none whitespace-nowrap" style={{ color: "#ffffff" }}>
                Christ <span style={{ color: "#f5ad42" }}>Rhythm</span>
              </span>
              <span className="block text-[10px] font-medium mt-0.5 whitespace-nowrap" style={{ color: "#cbd5e1" }}>
                Worship • Praise • Be Blessed
              </span>
            </div>
          </Link>

          {/* Clean Desktop Navigation (6 concise items) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-semibold whitespace-nowrap" style={{ color: "#e2e8f0" }}>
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
                  <div className="absolute left-0 top-full w-48 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
                    <Link
                      href="/songs"
                      onClick={() => setSongsOpen(false)}
                      className="block px-4 py-2 text-sm font-bold text-[#f8c146] hover:bg-slate-800 transition"
                    >
                      All Songs
                    </Link>
                    <Link
                      href="/chords"
                      onClick={() => setSongsOpen(false)}
                      className="block px-4 py-1.5 text-sm font-semibold text-amber-200 hover:bg-slate-800 transition border-b border-slate-800 mb-1"
                    >
                      Chords
                    </Link>
                    {LANGUAGES.map((lang) => (
                      <Link
                        key={lang}
                        href={`/songs?language=${encodeURIComponent(lang)}`}
                        onClick={() => setSongsOpen(false)}
                        className="block px-4 py-1.5 text-sm hover:bg-slate-800 transition"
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
                  className={`relative py-2 border-b-2 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    pathname?.startsWith('/bible')
                      ? 'border-[#f5ad42] text-[#f5ad42]'
                      : 'border-transparent hover:text-[#f5ad42]'
                  }`}
                >
                  <span
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full text-[9px] font-black tracking-wide leading-tight shadow-sm pointer-events-none"
                    style={{ backgroundColor: '#f5ad42', color: '#071930' }}
                  >
                    NEW
                  </span>
                  <span>Bible</span>
                  <span className="text-[10px]">▼</span>
                </Link>
                {bibleOpen && (
                  <div className="absolute left-0 top-full w-56 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-1.5 z-50">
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
                        className="block px-4 py-1.5 text-sm hover:bg-slate-800 transition"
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

            {!hidden.kids && (
              <Link
                href="/kids"
                className={`py-2 border-b-2 transition whitespace-nowrap ${
                  pathname?.startsWith('/kids') ? 'border-[#f5ad42] text-[#f5ad42]' : 'border-transparent hover:text-[#f5ad42]'
                }`}
              >
                Kids
              </Link>
            )}

            {hasMoreItems && (
              <div
                className="relative"
                onMouseEnter={() => setMoreOpen(true)}
                onMouseLeave={() => setMoreOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  className={`py-2 border-b-2 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    isMoreActive ? 'border-[#f5ad42] text-[#f5ad42]' : 'border-transparent hover:text-[#f5ad42]'
                  }`}
                >
                  <span>Explore</span>
                  <span className="text-[10px]">▼</span>
                </button>
                {moreOpen && (
                  <div className="absolute left-0 top-full w-64 bg-slate-900 text-white rounded-xl shadow-xl border border-slate-700 py-2 z-50">
                    <div className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Worship
                    </div>
                    <Link href="/youtube-player" onClick={() => setMoreOpen(false)} className="block px-4 py-1.5 text-sm font-semibold text-amber-200 hover:bg-slate-800 transition">
                      YouTube Player
                    </Link>
                    <Link href="/worship-mode" onClick={() => setMoreOpen(false)} className="block px-4 py-1.5 text-sm font-semibold text-amber-200 hover:bg-slate-800 transition">
                      Worship Mode
                    </Link>

                    <div className="my-1.5 border-t border-slate-700/80" />
                    <div className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Daily &amp; Prayer
                    </div>
                    {!hidden.daily_verses && (
                      <Link
                        href="/daily-manna"
                        onClick={() => setMoreOpen(false)}
                        className="block px-4 py-1.5 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                      >
                        Daily Manna
                      </Link>
                    )}
                    {!hidden.praises && (
                      <Link
                        href="/praises"
                        onClick={() => setMoreOpen(false)}
                        className="block px-4 py-1.5 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                      >
                        1000 Praises
                      </Link>
                    )}
                    <Link href="/prayer-request" onClick={() => setMoreOpen(false)} className="block px-4 py-1.5 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition">
                      Prayer Request
                    </Link>

                    <div className="my-1.5 border-t border-slate-700/80" />
                    <div className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Tools &amp; Fun
                    </div>
                    <Link
                      href="/ppt-request"
                      onClick={() => setMoreOpen(false)}
                      className="block px-4 py-1.5 text-sm font-medium hover:bg-slate-800 hover:text-[#f5ad42] transition"
                    >
                      Bulk PPT Request
                    </Link>

                    {!hidden.quiz && (
                      <>
                        <div className="my-1.5 border-t border-slate-700/80" />
                        <div className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Bible Quiz
                        </div>
                        <Link
                          href="/quiz"
                          onClick={() => setMoreOpen(false)}
                          className="block px-4 py-1.5 text-sm font-semibold text-[#f8c146] hover:bg-slate-800 transition"
                        >
                          All Bible Quiz
                        </Link>
                        {!hidden.quiz_children && (
                          <Link
                            href="/quiz?type=children"
                            onClick={() => setMoreOpen(false)}
                            className="block px-4 py-1.5 text-sm hover:bg-slate-800 transition"
                          >
                            🧒 Children&apos;s Bible Quiz
                          </Link>
                        )}
                        {!hidden.quiz_adult && (
                          <Link
                            href="/quiz?type=adult"
                            onClick={() => setMoreOpen(false)}
                            className="block px-4 py-1.5 text-sm hover:bg-slate-800 transition"
                          >
                            🧑 Adult Bible Quiz
                          </Link>
                        )}
                      </>
                    )}

                    {!hidden.kids && (
                      <>
                        <div className="my-1.5 border-t border-slate-700/80" />
                        <div className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Christ Kids
                        </div>
                        <Link
                          href="/kids"
                          onClick={() => setMoreOpen(false)}
                          className="block px-4 py-1.5 text-sm font-semibold text-[#f8c146] hover:bg-slate-800 transition"
                        >
                          Kids
                        </Link>
                        {KIDS_MENU.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMoreOpen(false)}
                            className="block px-4 py-1.5 text-sm hover:bg-slate-800 transition"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>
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

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            <ThemeToggle />

            {!hidden.songs && (
              <form
                onSubmit={handleSearch}
                className="hidden xl:flex items-center bg-[#171a21] rounded-full px-3 py-1.5 border border-slate-700/80 shrink-0"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search songs..."
                  className="bg-transparent text-xs text-slate-200 focus:outline-none w-32"
                />
                <button type="submit" className="text-slate-400 hover:text-[#f5ad42] text-xs font-bold pl-1">
                  Go
                </button>
              </form>
            )}

            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              {session?.user ? (
                <>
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
                    className="text-xs font-semibold text-slate-300 hover:text-red-400 px-1.5 whitespace-nowrap shrink-0"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/auth/login"
                  className="bg-[#f5ad42] text-[#0f1115] px-4 py-2 rounded-full text-xs font-bold hover:bg-amber-400 transition shadow-sm whitespace-nowrap shrink-0"
                >
                  Login / Signup
                </Link>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-700 bg-slate-800/80 text-white hover:border-[#f5ad42] transition"
            >
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#0f1115] max-h-[80vh] overflow-y-auto px-4 py-4 space-y-3">
            {!hidden.songs && (
              <form
                onSubmit={handleSearch}
                className="flex items-center bg-[#171a21] rounded-full px-3 py-2 border border-slate-700"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search songs, lyrics..."
                  className="bg-transparent text-sm text-slate-200 focus:outline-none flex-1"
                />
                <button type="submit" className="text-[#f5ad42] text-sm font-bold pl-2">
                  Go
                </button>
              </form>
            )}

            <div className="grid grid-cols-2 gap-2 text-sm font-semibold text-slate-100">
              <Link href="/" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                Home
              </Link>
              {!hidden.songs && (
                <Link href="/songs" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                  Songs
                </Link>
              )}
              {!hidden.bible && (
                <Link href="/bible" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                  Bible
                </Link>
              )}
              <Link href="/chords" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                Chords
              </Link>
              {!hidden.praises && (
                <Link href="/praises" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                  1000 Praises
                </Link>
              )}
              {!hidden.daily_verses && (
                <Link href="/daily-manna" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                  Daily Manna
                </Link>
              )}
              {!hidden.quiz && (
                <Link href="/quiz" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                  Bible Quiz
                </Link>
              )}
              {!hidden.kids && (
                <Link href="/kids" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                  Christ Kids
                </Link>
              )}
              <Link href="/ppt-request" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                PPT Request
              </Link>
              <Link href="/contact" className="px-3 py-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800">
                Contact
              </Link>
            </div>

            {!hidden.songs && (
              <div className="pt-2 border-t border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Song Languages
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGES.map((lang) => (
                    <Link
                      key={lang}
                      href={`/songs?language=${encodeURIComponent(lang)}`}
                      className="px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-slate-200 hover:bg-[#f5ad42] hover:text-[#0f1115]"
                    >
                      {lang}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex flex-wrap gap-2">
              {session?.user ? (
                <>
                  {['ADMIN', 'EDITOR'].includes((session.user as any).role) && (
                    <Link
                      href="/admin"
                      className="flex-1 text-center bg-[#f5ad42] text-[#0f1115] px-4 py-2 rounded-full text-sm font-bold"
                    >
                      Admin
                    </Link>
                  )}
                  <Link
                    href="/profile"
                    className="flex-1 text-center bg-[#1e293b] text-white px-4 py-2 rounded-full border border-slate-700 text-sm font-bold"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="px-4 py-2 rounded-full border border-red-500/40 text-red-400 text-sm font-semibold"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/auth/login"
                  className="w-full text-center bg-[#f5ad42] text-[#0f1115] px-4 py-2.5 rounded-full text-sm font-bold"
                >
                  Login / Signup
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
      <BibleHeroShortcuts />
      <BibleAudioBar />
    </>
  );
}
