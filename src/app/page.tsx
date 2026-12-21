import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const revalidate = 60;

const LANGUAGES = [
  'Tamil',
  'English',
  'Telugu',
  'Malayalam',
  'Hindi',
  'Kannada',
  'Bengali',
  'Marathi',
  'Odia',
  'Assamese',
];

const LANG_BADGE_COLORS: Record<string, string> = {
  tamil: 'bg-violet-100 text-violet-800',
  hindi: 'bg-orange-100 text-orange-800',
  telugu: 'bg-emerald-100 text-emerald-800',
  malayalam: 'bg-sky-100 text-sky-800',
  english: 'bg-blue-100 text-blue-800',
  kannada: 'bg-amber-100 text-amber-800',
  bengali: 'bg-rose-100 text-rose-800',
  marathi: 'bg-teal-100 text-teal-800',
  odia: 'bg-indigo-100 text-indigo-800',
  assamese: 'bg-cyan-100 text-cyan-800',
};

const THUMB_GRADIENTS = [
  'linear-gradient(135deg, #0c2748 0%, #d98c1f 100%)',
  'linear-gradient(135deg, #0f4c5c 0%, #0d9488 100%)',
  'linear-gradient(135deg, #92400e 0%, #f59e0b 100%)',
  'linear-gradient(135deg, #1e293b 0%, #3b82f6 100%)',
];

export default async function HomePage() {
  let totalSongs = 233;
  let marqueeSongs: any[] = [];
  let popularSongs: any[] = [];
  let trendingSongs: any[] = [];
  let recentSongs: any[] = [];
  let dailyVerse = {
    verse: 'The Lord is my strength and my song; He has become my salvation.',
    reference: 'Psalm 118:14',
  };

  try {
    const [verseRes, countRes, songsRes] = await Promise.all([
      prisma.dailyVerse.findFirst({ orderBy: { verseDate: 'desc' } }),
      prisma.song.count({ where: { status: 'PUBLISHED' } }),
      prisma.song.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          tamilTitle: true,
          slug: true,
          language: true,
          tags: true,
          artist: { select: { name: true } },
        },
      }),
    ]);

    totalSongs = countRes || 0;
    if (verseRes?.verse) {
      dailyVerse = {
        verse: verseRes.verse,
        reference: verseRes.reference || 'Daily Manna',
      };
    }

    // STRICT: Only display songs explicitly chosen by Admin (no auto-fallback)
    const hasTag = (raw: string | null | undefined, target: string) =>
      (raw || '')
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .includes(target);

    marqueeSongs = songsRes.filter((s) => hasTag(s.tags, 'home_marquee'));
    popularSongs = songsRes.filter((s) => hasTag(s.tags, 'home_popular'));
    trendingSongs = songsRes.filter((s) => hasTag(s.tags, 'home_trending'));
    recentSongs = songsRes.filter((s) => hasTag(s.tags, 'home_recent'));
  } catch (err) {
    console.error('HomePage DB warning:', err);
  }

  return (
    <div className="cr-page min-h-screen">
      {/* ADMIN-SELECTED TOP SCROLLING BAR */}
      {marqueeSongs.length > 0 && (
        <div
          className="overflow-hidden border-b border-amber-400/30 py-2"
          style={{ backgroundColor: '#071930', color: '#fef3c7' }}
        >
          <style>{`
            @keyframes crMarqueeScroll {
              0% { transform: translateX(0); }
              100% { transform: translateX(-50%); }
            }
            .cr-marquee-track {
              display: flex;
              width: max-content;
              animation: crMarqueeScroll 28s linear infinite;
            }
            .cr-marquee-track:hover {
              animation-play-state: paused;
            }
          `}</style>
          <div className="cr-marquee-track gap-4 px-4">
            {[...marqueeSongs, ...marqueeSongs].map((song, idx) => (
              <Link
                key={`${song.id}-${idx}`}
                href={`/song/${song.slug}`}
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition hover:brightness-110"
                style={{
                  backgroundColor: 'rgba(245, 173, 66, 0.16)',
                  border: '1px solid rgba(245, 173, 66, 0.45)',
                  color: '#fef3c7',
                }}
              >
                <span style={{ color: '#f5ad42' }}>★</span>
                <span>{song.title}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* FULL-BLEED WORSHIP HERO */}
      <section className="cr-hero relative overflow-hidden" style={{ backgroundColor: "#0b2444", color: "#ffffff" }}>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.03]"
          style={{ backgroundImage: "url('/images/hero-christ-rhythm.png')" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#071930]/65 via-[#0c2748]/45 to-[#071930]/80"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-20 sm:pt-18 sm:pb-24 text-center">
          <h1
            className="text-4xl sm:text-6xl font-black tracking-tight drop-shadow-md"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            <span className="cr-keep-white" style={{ color: "#ffffff" }}>Christ</span> <span style={{ color: "#f5ad42" }}>Rhythm</span>
          </h1>
          <p className="mt-3 text-base sm:text-lg font-medium max-w-2xl mx-auto" style={{ color: "#f1f5f9" }}>
            Multilingual Christian Song Lyrics, Chords &amp; Ministry Resources
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-semibold" style={{ color: "#fef3c7" }}>
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>10 Languages</span>
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>Chords &amp; Transposer</span>
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>Daily Manna</span>
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>Bulk PPT Packs</span>
          </div>

          <form
            action="/songs"
            method="GET"
            className="mt-7 max-w-2xl mx-auto rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-2xl" style={{ backgroundColor: "#ffffff" }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 text-slate-400 shrink-0"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              name="q"
              placeholder="Search songs, lyrics, artist or chords..."
              className="flex-1 bg-transparent text-sm sm:text-base placeholder:text-slate-400 focus:outline-none py-2 min-w-0" style={{ color: "#0f172a" }}
            />
            <button
              type="submit"
              className="hover:brightness-105 font-extrabold text-sm px-6 sm:px-8 py-2.5 rounded-full transition shrink-0" style={{ background: "linear-gradient(90deg, #fbbf24 0%, #f5ad42 100%)", color: "#071930" }}
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 6 FLOATING QUICK-ACTION CARDS */}
        <div className="-mt-10 relative z-20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              href: '/songs',
              title: 'All Songs',
              sub: `${totalSongs}+ Songs`,
              svg: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              ),
            },
            {
              href: '/bible',
              title: 'Bible',
              sub: 'Read & Audio',
              svg: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                  <path d="M12 6v7" />
                  <path d="M9 9h6" />
                </svg>
              ),
            },
            {
              href: '/kids',
              title: 'All Kids',
              sub: 'Stories & Games',
              svg: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                  <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" />
                  <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" />
                </svg>
              ),
            },
            {
              href: '/daily-manna',
              title: 'Daily Manna',
              sub: "Today's Verse",
              svg: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <path d="M2 5a2 2 0 0 1 2-2h5a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4a2 2 0 0 1-2-2V5Z" />
                  <path d="M22 5a2 2 0 0 0-2-2h-5a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h6a2 2 0 0 0 2-2V5Z" />
                </svg>
              ),
            },
            {
              href: '/praises',
              title: '1000 Praises',
              sub: 'Devotional',
              svg: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <path d="M12 3v18" />
                  <path d="M6 9h12" />
                </svg>
              ),
            },
            {
              href: '/quiz',
              title: 'Bible Quiz',
              sub: 'Test Knowledge',
              svg: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" />
                </svg>
              ),
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="cr-quick-card group rounded-2xl p-3.5 flex items-center gap-3 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition border"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#fef3c7', color: '#b45309' }}
              >
                {item.svg}
              </div>
              <div className="min-w-0">
                <p
                  className="cr-heading text-sm font-extrabold leading-tight truncate"
                >
                  {item.title}
                </p>
                <p className="cr-subtext text-xs truncate mt-0.5">
                  {item.sub}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* BROWSE SONGS BY LANGUAGE */}
        <section className="pt-10 pb-8 text-center">
          <h2 className="cr-heading text-xl sm:text-2xl font-extrabold mb-4">
            🌐 Browse Songs by Language
          </h2>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href="/songs"
              className="px-5 py-2 rounded-full bg-[#f5ad42] border border-[#d98c1f] text-[#071930] text-sm font-extrabold shadow-sm hover:brightness-95 transition"
            >
              All
            </Link>
            {LANGUAGES.map((lang) => (
              <Link
                key={lang}
                href={`/songs?language=${encodeURIComponent(lang)}`}
                className="cr-lang-pill px-4 py-2 rounded-full border text-sm font-bold shadow-sm transition"
              >
                {lang}
              </Link>
            ))}
          </div>
        </section>

        {/* POPULAR & TRENDING SIDE-BY-SIDE (ZERO DUPLICATES) */}
                <section className="mb-8">
            <div className="cr-card border rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="cr-heading text-xl font-extrabold flex items-center gap-2">
                    <span>🏆</span> Top List
                  </h2>
                  <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                    Handpicked top worship songs
                  </p>
                </div>
                <Link
                  href="/songs"
                  className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap"
                >
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {topListSongs.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls = LANG_BADGE_COLORS[langKey] || 'bg-slate-100 text-slate-700';
                  return (
                    <Link
                      key={song.id}
                      href={`/song/${song.slug}`}
                      className="cr-song-row group flex items-center gap-3 p-2.5 rounded-xl border transition"
                    >
                      <div
                        style={{ background: THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length] }}
                        className="w-12 h-11 rounded-lg flex items-center justify-center text-white text-sm font-black shrink-0 shadow-sm"
                      >
                        #{idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="cr-heading text-sm font-extrabold group-hover:text-amber-500 truncate leading-snug">
                          {song.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="cr-subtext text-xs truncate">
                            {song.artist?.name || 'Christ Rhythm'}
                          </span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeCls}`}>
                            {song.language || 'Tamil'}
                          </span>
                        </div>
                      </div>
                      <span className="cr-open-btn px-2.5 py-1 rounded-lg text-xs font-bold transition shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

<section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Popular Songs */}
          <div className="cr-card border rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="cr-heading text-xl font-extrabold flex items-center gap-2">
                  <span>👑</span> Popular Songs
                </h2>
                <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                  Most loved and frequently viewed songs
                </p>
              </div>
              <Link
                href="/songs"
                className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap"
              >
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {popularSongs.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No Popular songs selected yet in Admin.</p>
              ) : (
                popularSongs.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls = LANG_BADGE_COLORS[langKey] || 'bg-slate-100 text-slate-700';
                  return (
                    <Link
                      key={song.id}
                      href={`/song/${song.slug}`}
                      className="cr-song-row group flex items-center gap-3.5 p-2.5 rounded-xl border transition"
                    >
                      <div
                        style={{ background: THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length] }}
                        className="w-16 h-12 rounded-lg flex items-center justify-center text-white text-lg shrink-0 shadow-sm"
                      >
                        ✝
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="cr-heading text-[15px] font-extrabold group-hover:text-amber-500 truncate leading-snug">
                          {song.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="cr-subtext text-xs font-medium truncate">
                            {song.artist?.name || 'Christ Rhythm'}
                          </span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeCls}`}>
                            {song.language || 'Tamil'}
                          </span>
                        </div>
                      </div>
                      <span className="cr-open-btn px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Trending Songs */}
          <div className="cr-card border rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="cr-heading text-xl font-extrabold flex items-center gap-2">
                  <span>🔥</span> Trending Songs
                </h2>
                <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                  Recently added worship songs
                </p>
              </div>
              <Link
                href="/songs"
                className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap"
              >
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {trendingSongs.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No Trending songs selected yet in Admin.</p>
              ) : (
                trendingSongs.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls = LANG_BADGE_COLORS[langKey] || 'bg-slate-100 text-slate-700';
                  return (
                    <Link
                      key={song.id}
                      href={`/song/${song.slug}`}
                      className="cr-song-row group flex items-center gap-3.5 p-2.5 rounded-xl border transition"
                    >
                      <div
                        style={{ background: THUMB_GRADIENTS[(idx + 1) % THUMB_GRADIENTS.length] }}
                        className="w-16 h-12 rounded-lg flex items-center justify-center text-white text-lg shrink-0 shadow-sm"
                      >
                        🎵
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="cr-heading text-[15px] font-extrabold group-hover:text-amber-500 truncate leading-snug">
                          {song.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="cr-subtext text-xs font-medium truncate">
                            {song.artist?.name || 'Christ Rhythm'}
                          </span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeCls}`}>
                            {song.language || 'Tamil'}
                          </span>
                        </div>
                      </div>
                      <span className="cr-open-btn px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* ADMIN-SELECTED RECENT SONGS */}
        {recentSongs.length > 0 && (
          <section className="mb-8">
            <div className="cr-card border rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="cr-heading text-xl font-extrabold flex items-center gap-2">
                    <span>🆕</span> Recent Songs
                  </h2>
                  <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                    Selected recent songs from Admin
                  </p>
                </div>
                <Link
                  href="/songs"
                  className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap"
                >
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {recentSongs.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls = LANG_BADGE_COLORS[langKey] || 'bg-slate-100 text-slate-700';
                  return (
                    <Link
                      key={song.id}
                      href={`/song/${song.slug}`}
                      className="cr-song-row group flex items-center gap-3 p-2.5 rounded-xl border transition"
                    >
                      <div
                        style={{ background: THUMB_GRADIENTS[(idx + 2) % THUMB_GRADIENTS.length] }}
                        className="w-12 h-11 rounded-lg flex items-center justify-center text-white text-sm font-black shrink-0 shadow-sm"
                      >
                        🎵
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="cr-heading text-sm font-extrabold group-hover:text-amber-500 truncate leading-snug">
                          {song.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="cr-subtext text-xs truncate">
                            {song.artist?.name || 'Christ Rhythm'}
                          </span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeCls}`}>
                            {song.language || 'Tamil'}
                          </span>
                        </div>
                      </div>
                      <span className="cr-open-btn px-2.5 py-1 rounded-lg text-xs font-bold transition shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* DAILY MANNA & WORSHIP TOOLS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
          {/* Warm Cream Daily Manna Card */}
          <div className="cr-manna-card lg:col-span-5 border rounded-2xl p-6 flex flex-col justify-between shadow-sm">
            <div>
              <h2 className="cr-heading text-2xl font-black">Daily Manna</h2>
              <p className="cr-manna-kicker text-xs font-bold uppercase tracking-wider mt-1">
                Today&apos;s Bible Verse
              </p>
              <p className="cr-manna-verse mt-4 text-base sm:text-lg italic font-semibold leading-relaxed">
                &ldquo;{dailyVerse.verse}&rdquo;
              </p>
              <p className="cr-heading mt-2.5 text-sm font-extrabold">
                — {dailyVerse.reference}
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <Link
                href="/daily-manna"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f5ad42] text-[#071930] text-sm font-extrabold shadow-sm hover:brightness-105 transition"
              >
                Read Today&apos;s Manna →
              </Link>
            </div>
          </div>

          {/* Worship Tools Grid */}
          <div className="cr-card lg:col-span-7 border rounded-2xl p-6 shadow-sm">
            <h2 className="cr-heading text-xl font-extrabold flex items-center gap-2">
              <span className="inline-flex w-7 h-7 rounded-lg items-center justify-center" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
              </span>
              Worship Tools
            </h2>
            <p className="cr-subtext text-xs sm:text-sm mt-0.5 mb-4">
              Built for churches, worship teams &amp; personal devotion
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                {
                  href: '/songs',
                  label: 'Song Lyrics',
                  svg: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2v6h6" />
                      <path d="M8 13h8" />
                      <path d="M8 17h6" />
                    </svg>
                  ),
                },
                {
                  href: '/chords',
                  label: 'Chords',
                  svg: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                      <path d="M12 3v12" />
                      <path d="M8 7h8" />
                      <circle cx="12" cy="17" r="4" />
                    </svg>
                  ),
                },
                {
                  href: '/bible',
                  label: 'Holy Bible',
                  svg: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                    </svg>
                  ),
                },
                {
                  href: '/ppt-request',
                  label: 'Bulk PPT',
                  svg: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                      <rect x="3" y="4" width="18" height="12" rx="2" />
                      <path d="M8 20h8" />
                      <path d="M12 16v4" />
                    </svg>
                  ),
                },
                {
                  href: '/praises',
                  label: '1000 Praises',
                  svg: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                      <path d="M12 3v18" />
                      <path d="M6 9h12" />
                    </svg>
                  ),
                },
                {
                  href: '/kids',
                  label: 'Kids',
                  svg: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                      <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" />
                      <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" />
                    </svg>
                  ),
                },
              ].map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="cr-tool-tile flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition text-center"
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: '#fef3c7', color: '#b45309' }}
                  >
                    {tool.svg}
                  </span>
                  <span className="cr-heading text-sm font-bold">{tool.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
