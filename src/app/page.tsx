import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import TopAutoScroller from '@/components/home/TopAutoScroller';
import RomanizedBibleNote from '@/components/home/RomanizedBibleNote';

export const dynamic = 'force-dynamic';

const LANGUAGE_CARDS = [
  { name: 'Tamil', native: 'தமிழ்' },
  { name: 'English', native: 'English' },
  { name: 'Telugu', native: 'తెలుగు' },
  { name: 'Malayalam', native: 'മലയാളം' },
  { name: 'Hindi', native: 'हिन्दी' },
  { name: 'Kannada', native: 'ಕನ್ನಡ' },
  { name: 'Bengali', native: 'বাংলা' },
  { name: 'Marathi', native: 'मराठी' },
  { name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { name: 'Assamese', native: 'অসমীয়া' },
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
  'linear-gradient(135deg, #0b2444 0%, #3b1d6e 55%, #d98c1f 100%)',
  'linear-gradient(135deg, #1e1646 0%, #0d9488 100%)',
  'linear-gradient(135deg, #3b1d6e 0%, #f59e0b 100%)',
  'linear-gradient(135deg, #0c2748 0%, #6d28d9 100%)',
];

export default async function HomePage() {
  let totalSongs = 730;
  let langCounts: Record<string, number> = {};
  let marqueeSongs: any[] = [];
  let popularSongs: any[] = [];
  let trendingSongs: any[] = [];
  let recentSongs: any[] = [];
  let featuredArtists: any[] = [];
  let dailyVerse = {
    verse: 'The Lord is my strength and my song; He has become my salvation.',
    reference: 'Psalm 118:14',
  };

  try {
    const [verseRes, countRes, songsRes, groupRes, artistsRes] = await Promise.all([
      prisma.dailyVerse.findFirst({ where: { verseDate: { lte: new Date() } }, orderBy: { verseDate: 'desc' } }),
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
      prisma.song.groupBy({
        by: ['language'],
        where: { status: 'PUBLISHED' },
        _count: { id: true },
      }),
      prisma.artist.findMany({
        take: 8,
        orderBy: { songs: { _count: 'desc' } },
        select: {
          id: true,
          name: true,
          slug: true,
          image: true,
          _count: { select: { songs: true } },
        },
      }),
    ]);

    totalSongs = countRes || 0;
    for (const row of groupRes) {
      const k = (row.language || '').trim().toLowerCase();
      if (k) langCounts[k] = row._count.id;
    }

    if (verseRes?.verse) {
      dailyVerse = {
        verse: verseRes.verse,
        reference: verseRes.reference || 'Daily Manna',
      };
    }

    // STRICT: Only display songs explicitly selected by Admin (zero fake/fallback songs)
    const hasTag = (raw: string | null | undefined, target: string) =>
      (raw || '')
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .includes(target);

    marqueeSongs = songsRes.filter((s) => hasTag(s.tags, 'home_marquee'));
    popularSongs = songsRes.filter((s) => hasTag(s.tags, 'home_popular'));
    trendingSongs = songsRes.filter((s) => hasTag(s.tags, 'home_trending'));
    recentSongs = songsRes.filter((s) => hasTag(s.tags, 'home_recent'));
    featuredArtists = artistsRes || [];
  } catch (err) {
    console.error('HomePage DB warning:', err);
  }

  return (
    <div className="cr-page min-h-screen">
      {/* 1. HERO BANNER (NAVY + DEEP PURPLE + GOLD) */}
      <section className="cr-hero relative overflow-hidden" style={{ backgroundColor: '#071930', color: '#ffffff' }}>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.03]"
          style={{ backgroundImage: "url('/images/hero-christ-rhythm.webp')" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: 'linear-gradient(125deg, rgba(7,25,48,0.45) 0%, rgba(42,24,74,0.42) 55%, rgba(7,25,48,0.58) 100%)' }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 sm:pb-28">
          <div className="hidden lg:block absolute left-6 xl:left-10 top-8 z-20">
            <RomanizedBibleNote />
          </div>

          <div className="max-w-3xl mx-auto lg:pl-52 xl:pl-44 text-center">
            <h1
              className="text-5xl sm:text-6xl lg:text-[70px] font-black tracking-tight leading-none drop-shadow-md"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              <span className="cr-keep-white" style={{ color: '#ffffff' }}>Christ</span>{' '}
              <span style={{ color: '#f5ad42' }}>Rhythm</span>
            </h1>
            <p className="mt-3 text-base sm:text-lg font-medium max-w-2xl mx-auto" style={{ color: '#f1f5f9' }}>
              Multilingual Christian Song Lyrics, Bible &amp; Worship Resources
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-semibold" style={{ color: '#fef3c7' }}>
              <span><span className="font-black mr-1" style={{ color: '#f5ad42' }}>✓</span>1000 Praises</span>
              <span><span className="font-black mr-1" style={{ color: '#f5ad42' }}>✓</span>Daily Manna</span>
              <span><span className="font-black mr-1" style={{ color: '#f5ad42' }}>✓</span>Kids</span>
              <span><span className="font-black mr-1" style={{ color: '#f5ad42' }}>✓</span>Bible</span>
            </div>
            <div className="mt-2.5 text-[11px] sm:text-xs font-medium tracking-wide max-w-2xl mx-auto" style={{ color: '#e2e8f0' }}>
              <p className="font-bold mb-0.5" style={{ color: '#f5ad42' }}>10 Languages (Songs &amp; Bible)</p>
              <p>Tamil · English · Telugu · Malayalam · Hindi · Kannada · Bengali · Marathi · Odia · Assamese</p>
            </div>

            {/* 2. SEARCH SONGS SECTION */}
            <form
              action="/songs"
              method="GET"
              className="mt-7 max-w-2xl mx-auto rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-2xl"
              style={{ backgroundColor: '#ffffff' }}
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
                placeholder="Search songs, lyrics or artist..."
                className="flex-1 bg-transparent text-sm sm:text-base placeholder:text-slate-400 focus:outline-none py-2 min-w-0"
                style={{ color: '#0f172a' }}
              />
              <button
                type="submit"
                className="hover:brightness-105 font-extrabold text-sm px-6 sm:px-8 py-2.5 rounded-full transition shrink-0"
                style={{ background: 'linear-gradient(90deg, #fbbf24 0%, #f5ad42 100%)', color: '#071930' }}
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex justify-center lg:hidden">
              <RomanizedBibleNote />
            </div>
          </div>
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
              sub: 'Read • Audio • Romanized',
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
                style={{ backgroundColor: '#fef3c7', color: '#92400e' }}
              >
                {item.svg}
              </div>
              <div className="min-w-0">
                <p className="cr-heading text-sm font-extrabold leading-tight truncate">
                  {item.title}
                </p>
                <p className="cr-subtext text-xs truncate mt-0.5">
                  {item.sub}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* 3. 10 LANGUAGE SELECTION CARDS (NATIVE SCRIPTS + LIVE DB COUNTS) */}
        <section className="pt-10 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2 className="cr-heading text-xl sm:text-2xl font-extrabold">
                Browse in 10 Languages (Songs &amp; Bible)
              </h2>
              <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                Choose your heart language across India — powered by our live song library
              </p>
            </div>
            <Link href="/songs" className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap">
              View All {totalSongs}+ Songs →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {LANGUAGE_CARDS.map((lang) => {
              const cnt = langCounts[lang.name.toLowerCase()] || 0;
              return (
                <Link
                  key={lang.name}
                  href={`/songs?language=${encodeURIComponent(lang.name)}`}
                  className="cr-card group rounded-2xl p-3.5 border text-center shadow-sm hover:shadow-md hover:-translate-y-0.5 transition"
                >
                  <p className="cr-heading text-base font-black leading-tight group-hover:text-amber-500">
                    {lang.native}
                  </p>
                  <p className="cr-subtext text-xs font-semibold mt-0.5">{lang.name}</p>
                  {cnt > 0 ? (
                    <span
                      className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                      style={{ backgroundColor: 'rgba(245, 173, 66, 0.16)', color: '#b45309' }}
                    >
                      {cnt} {cnt === 1 ? 'song' : 'songs'}
                    </span>
                  ) : (
                    <span
                      className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                      style={{ backgroundColor: 'rgba(148, 163, 184, 0.16)', color: '#64748b' }}
                    >
                      Coming Soon
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>

        {/* ADMIN-SELECTED AUTO SCROLLER */}
        <TopAutoScroller serverSongs={marqueeSongs} />

        {/* 4 & 5. POPULAR & TRENDING WORSHIP SONGS */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="cr-card border rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="cr-heading text-xl font-extrabold flex items-center gap-2">
                  <span>Popular Songs</span>
                </h2>
                <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                  Admin-curated worship favourites
                </p>
              </div>
              <Link href="/songs" className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap">
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {popularSongs.length === 0 ? (
                <p className="cr-subtext text-sm py-6 text-center">No Popular songs selected yet in Admin.</p>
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
                        className="w-14 h-12 rounded-lg flex items-center justify-center text-white text-base shrink-0 shadow-sm"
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
                      <span className="cr-open-btn px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          <div className="cr-card border rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="cr-heading text-xl font-extrabold flex items-center gap-2">
                  <span>Trending Worship Songs</span>
                </h2>
                <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                  Worship songs highlighted by Admin
                </p>
              </div>
              <Link href="/songs" className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap">
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {trendingSongs.length === 0 ? (
                <p className="cr-subtext text-sm py-6 text-center">No Trending songs selected yet in Admin.</p>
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
                        className="w-14 h-12 rounded-lg flex items-center justify-center text-white text-base shrink-0 shadow-sm"
                      >
                        ♫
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
                      <span className="cr-open-btn px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* 6. RECENTLY ADDED SONGS */}
        {recentSongs.length > 0 && (
          <section className="mb-8">
            <div className="cr-card border rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="cr-heading text-xl font-extrabold">Recently Added Songs</h2>
                  <p className="cr-subtext text-xs sm:text-sm mt-0.5">Latest curated releases selected in Admin</p>
                </div>
                <Link href="/songs" className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap">
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {recentSongs.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls = LANG_BADGE_COLORS[langKey] || 'bg-slate-100 text-slate-700';
                  return (
                    <Link
                      key={song.id}
                      href={`/song/${song.slug}`}
                      className="cr-song-row group flex items-center gap-3 p-3 rounded-xl border transition"
                    >
                      <div
                        style={{ background: THUMB_GRADIENTS[(idx + 2) % THUMB_GRADIENTS.length] }}
                        className="w-12 h-11 rounded-lg flex items-center justify-center text-white text-sm shrink-0 shadow-sm"
                      >
                        ✦
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="cr-heading text-sm font-extrabold group-hover:text-amber-500 truncate">
                          {song.title}
                        </h3>
                        <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeCls}`}>
                          {song.language || 'Tamil'}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 7. DAILY MANNA + 8. CHURCH WORSHIP MODE */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="cr-manna-card rounded-3xl p-6 sm:p-7 border shadow-sm flex flex-col justify-between">
            <div>
              <p className="cr-manna-kicker text-xs font-black uppercase tracking-wider mb-1">
                Daily Manna · Today&apos;s Verse
              </p>
              <blockquote className="cr-manna-verse text-lg sm:text-xl font-bold leading-relaxed mt-2" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                &ldquo;{dailyVerse.verse}&rdquo;
              </blockquote>
              <p className="cr-manna-kicker text-sm font-extrabold mt-3">— {dailyVerse.reference}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/daily-manna"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-extrabold shadow-sm hover:brightness-95 transition"
                style={{ backgroundColor: '#0b2444', color: '#f5ad42' }}
              >
                Read Today&apos;s Manna →
              </Link>
              <Link
                href="/praises"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold border transition"
                style={{ borderColor: '#b45309', color: '#92400e' }}
              >
                1000 Praises
              </Link>
              <Link
                href="/verse-image"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-extrabold shadow-sm hover:brightness-95 transition"
                style={{ backgroundColor: '#f5ad42', color: '#071930' }}
              >
                Make a Verse Image
              </Link>
            </div>
          </div>

          <div
            className="rounded-3xl p-6 sm:p-7 border shadow-md flex flex-col justify-between"
            style={{ background: 'linear-gradient(135deg, #0b2444 0%, #2a184a 60%, #071930 100%)', borderColor: 'rgba(245, 173, 66, 0.35)', color: '#ffffff' }}
          >
            <div>
              <span
                className="inline-block px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-2"
                style={{ backgroundColor: '#f5ad42', color: '#071930' }}
              >
                Church Worship Mode
              </span>
              <h2 className="text-2xl font-black cr-keep-white" style={{ color: '#ffffff', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                Ready for Sunday Service
              </h2>
              <p className="text-sm mt-1.5 leading-relaxed" style={{ color: '#cbd5e1' }}>
                Everything worship leaders, choirs, and media teams need — fast song search, chords, and church PPT slide requests.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { href: '/worship-mode', label: 'Worship Mode' },
                { href: '/youtube-player', label: 'YT Player' },
                { href: '/chords', label: 'Chords' },
                { href: '/ppt-request', label: 'Bulk PPT' },
              ].map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="text-center py-2.5 px-3 rounded-xl text-xs font-extrabold border transition hover:brightness-110"
                  style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(245,173,66,0.3)', color: '#fef3c7' }}
                >
                  {tool.label} →
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 9. CHRIST KIDS SECTION */}
        <section className="mb-8">
          <div className="cr-card border rounded-3xl p-6 sm:p-7 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div>
                <span
                  className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1.5"
                  style={{ backgroundColor: '#ede9fe', color: '#5b21b6' }}
                >
                  Christ Kids Zone
                </span>
                <h2 className="cr-heading text-xl sm:text-2xl font-extrabold">
                  Faith &amp; Fun for Young Hearts
                </h2>
                <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                  Interactive Bible stories, kids songs, memory verses, puzzles &amp; colouring pages
                </p>
              </div>
              <Link href="/kids/activities" className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap">
                Open Activities →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { href: '/kids?tab=stories', label: 'Bible Stories', desc: 'Read & learn' },
                { href: '/kids?tab=songs', label: 'Kids Songs', desc: 'Sing along' },
                { href: '/kids?tab=verses', label: 'Memory Verses', desc: 'Easy verses' },
                { href: '/kids?tab=puzzles', label: 'Puzzle Games', desc: 'Play & grow' },
                { href: '/kids?tab=colour', label: 'Colouring Pages', desc: 'Creative fun' },
              ].map((k) => (
                <Link
                  key={k.href}
                  href={k.href}
                  className="cr-tool-tile rounded-2xl p-4 border text-center hover:-translate-y-0.5 transition"
                >
                  <p className="cr-heading text-sm font-extrabold">{k.label}</p>
                  <p className="cr-subtext text-xs mt-0.5">{k.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 10. FEATURED ARTISTS (REAL DB DATA) */}
        {featuredArtists.filter((a) => (a._count?.songs || 0) > 0).length > 0 && (
          <section className="mb-8">
            <div className="cr-card border rounded-3xl p-6 sm:p-7 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <h2 className="cr-heading text-xl sm:text-2xl font-extrabold">Featured Artists</h2>
                  <p className="cr-subtext text-xs sm:text-sm mt-0.5">
                    Worship leaders &amp; songwriters from our live catalogue
                  </p>
                </div>
                <Link href="/artists" className="cr-heading text-sm font-bold hover:text-amber-500 whitespace-nowrap">
                  All Artists →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {featuredArtists
                  .filter((artist) => (artist._count?.songs || 0) > 0)
                  .map((artist) => (
                  <Link
                    key={artist.id}
                    href={artist.slug ? `/artists/${artist.slug}` : `/songs?q=${encodeURIComponent(artist.name)}`}
                    className="cr-song-row flex items-center gap-3 p-3 rounded-2xl border transition hover:-translate-y-0.5"
                  >
                    {artist.image ? (
                      <img
                        src={artist.image}
                        alt={artist.name}
                        className="w-11 h-11 rounded-full object-cover shrink-0 border"
                        style={{ borderColor: '#f5ad42' }}
                      />
                    ) : (
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center font-black text-sm shrink-0"
                        style={{ background: 'linear-gradient(135deg, #0b2444 0%, #3b1d6e 100%)', color: '#f5ad42' }}
                      >
                        {artist.name?.slice(0, 1).toUpperCase() || 'A'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="cr-heading text-sm font-extrabold truncate">{artist.name}</p>
                      <p className="cr-subtext text-xs">{artist._count?.songs || 0} songs</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 11. PRAYER REQUEST SECTION */}
        <section className="mb-12">
          <div
            className="rounded-3xl p-6 sm:p-8 border shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
            style={{ background: 'linear-gradient(135deg, #2a184a 0%, #0b2444 100%)', borderColor: 'rgba(245, 173, 66, 0.35)', color: '#ffffff' }}
          >
            <div className="max-w-2xl">
              <span
                className="inline-block px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-2"
                style={{ backgroundColor: 'rgba(245,173,66,0.2)', color: '#fde68a' }}
              >
                We Pray With You
              </span>
              <h2 className="text-2xl sm:text-3xl font-black cr-keep-white" style={{ color: '#ffffff', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                Need Prayer or a Song Request?
              </h2>
              <p className="text-sm mt-1.5 leading-relaxed" style={{ color: '#cbd5e1' }}>
                Share your prayer request, request a song in any of our 10 languages, or reach out for church worship support.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/prayer-request"
                className="px-6 py-3 rounded-full text-sm font-extrabold shadow-md hover:brightness-105 transition"
                style={{ background: 'linear-gradient(90deg, #fbbf24 0%, #f5ad42 100%)', color: '#071930' }}
              >
                Send Prayer Request →
              </Link>
              <Link
                href="/ppt-request"
                className="px-5 py-3 rounded-full text-sm font-bold border transition hover:brightness-110"
                style={{ borderColor: 'rgba(255,255,255,0.35)', color: '#ffffff' }}
              >
                PPT Request
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
