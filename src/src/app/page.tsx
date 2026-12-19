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
  let popularSongs: any[] = [];
  let trendingSongs: any[] = [];
  let dailyVerse = {
    verse: 'The Lord is my strength and my song; He has become my salvation.',
    reference: 'Psalm 118:14',
  };

  try {
    const [verseRes, countRes, popularRes] = await Promise.all([
      prisma.dailyVerse.findFirst({ orderBy: { verseDate: 'desc' } }),
      prisma.song.count({ where: { status: 'PUBLISHED' } }),
      prisma.song.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: [{ views: 'desc' }, { createdAt: 'desc' }],
        take: 12,
        select: {
          id: true,
          title: true,
          tamilTitle: true,
          slug: true,
          language: true,
          views: true,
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

    // Deduplicate Popular by normalized title (top 4)
    const seenPopular = new Set<string>();
    const popularIds: string[] = [];
    for (const s of popularRes) {
      const key = (s.title || '').trim().toLowerCase();
      if (!key || seenPopular.has(key)) continue;
      seenPopular.add(key);
      popularSongs.push(s);
      popularIds.push(s.id);
      if (popularSongs.length === 4) break;
    }

    // Fetch Trending excluding Popular IDs so Popular & Trending never repeat songs
    const trendingRes = await prisma.song.findMany({
      where: {
        status: 'PUBLISHED',
        ...(popularIds.length > 0 ? { id: { notIn: popularIds } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 12,
      select: {
        id: true,
        title: true,
        tamilTitle: true,
        slug: true,
        language: true,
        views: true,
        artist: { select: { name: true } },
      },
    });

    const seenTrending = new Set<string>(seenPopular);
    for (const s of trendingRes) {
      const key = (s.title || '').trim().toLowerCase();
      if (!key || seenTrending.has(key)) continue;
      seenTrending.add(key);
      trendingSongs.push(s);
      if (trendingSongs.length === 4) break;
    }
  } catch (err) {
    console.error('HomePage DB warning:', err);
  }

  return (
    <div className="bg-[#f4f7fb] text-[#10243d] min-h-screen">
      {/* FULL-BLEED WORSHIP HERO */}
      <section className="relative overflow-hidden bg-[#0b2444] text-white">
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
            Christ <span className="text-[#f5ad42]">Rhythm</span>
          </h1>
          <p className="mt-3 text-base sm:text-lg font-medium text-slate-100 max-w-2xl mx-auto">
            Multilingual Christian Song Lyrics, Chords &amp; Ministry Resources
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-semibold text-amber-100">
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>10 Languages</span>
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>Chords &amp; Transposer</span>
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>Daily Manna</span>
            <span><span className="text-[#f5ad42] font-black mr-1">✓</span>Bulk PPT Packs</span>
          </div>

          <form
            action="/songs"
            method="GET"
            className="mt-7 max-w-2xl mx-auto bg-white rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-2xl"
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
              className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none py-2 min-w-0"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-[#fbbf24] to-[#f5ad42] hover:brightness-105 text-[#071930] font-extrabold text-sm px-6 sm:px-8 py-2.5 rounded-full transition shrink-0"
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
            { href: '/songs', icon: '🎵', title: 'All Songs', sub: `${totalSongs}+ Songs` },
            { href: '/chords', icon: '🎸', title: 'Chords', sub: 'Chord Library' },
            { href: '/ppt-request', icon: '📊', title: 'PPT Request', sub: 'Bulk Song PPT' },
            { href: '/daily-manna', icon: '📖', title: 'Daily Manna', sub: "Today's Verse" },
            { href: '/praises', icon: '🙏', title: '1000 Praises', sub: 'Devotional' },
            { href: '/artists', icon: '👥', title: 'Artists', sub: 'Worship Leaders' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group bg-white border border-slate-200 hover:border-[#f5ad42] rounded-2xl p-3.5 flex items-center gap-3 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0c2748] group-hover:text-amber-700 leading-tight truncate">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{item.sub}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* BROWSE SONGS BY LANGUAGE */}
        <section className="pt-10 pb-8 text-center">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0c2748] mb-4">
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
                className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-[#0c2748] text-[#10243d] text-sm font-bold shadow-sm transition"
              >
                {lang}
              </Link>
            ))}
          </div>
        </section>

        {/* POPULAR & TRENDING SIDE-BY-SIDE (ZERO DUPLICATES) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Popular Songs */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#0c2748] flex items-center gap-2">
                  <span>👑</span> Popular Songs
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Most loved and frequently viewed songs
                </p>
              </div>
              <Link
                href="/songs"
                className="text-sm font-bold text-[#0c2748] hover:text-amber-600 whitespace-nowrap"
              >
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {popularSongs.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No published songs yet.</p>
              ) : (
                popularSongs.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls = LANG_BADGE_COLORS[langKey] || 'bg-slate-100 text-slate-700';
                  return (
                    <Link
                      key={song.id}
                      href={`/song/${song.slug}`}
                      className="group flex items-center gap-3.5 p-2.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-amber-50/60 hover:border-[#f5ad42] transition"
                    >
                      <div
                        style={{ background: THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length] }}
                        className="w-16 h-12 rounded-lg flex items-center justify-center text-white text-lg shrink-0 shadow-sm"
                      >
                        ✝
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[15px] font-extrabold text-[#0c2748] group-hover:text-amber-700 truncate leading-snug">
                          {song.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-medium text-slate-500 truncate">
                            {song.artist?.name || 'Christ Rhythm'}
                          </span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeCls}`}>
                            {song.language || 'Tamil'}
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-lg bg-[#0c2748] text-white text-xs font-bold group-hover:bg-[#f5ad42] group-hover:text-[#071930] transition shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Trending Songs */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#0c2748] flex items-center gap-2">
                  <span>🔥</span> Trending Songs
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Recently added worship songs
                </p>
              </div>
              <Link
                href="/songs"
                className="text-sm font-bold text-[#0c2748] hover:text-amber-600 whitespace-nowrap"
              >
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {trendingSongs.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No additional songs yet.</p>
              ) : (
                trendingSongs.map((song, idx) => {
                  const langKey = (song.language || 'Tamil').trim().toLowerCase();
                  const badgeCls = LANG_BADGE_COLORS[langKey] || 'bg-slate-100 text-slate-700';
                  return (
                    <Link
                      key={song.id}
                      href={`/song/${song.slug}`}
                      className="group flex items-center gap-3.5 p-2.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-amber-50/60 hover:border-[#f5ad42] transition"
                    >
                      <div
                        style={{ background: THUMB_GRADIENTS[(idx + 1) % THUMB_GRADIENTS.length] }}
                        className="w-16 h-12 rounded-lg flex items-center justify-center text-white text-lg shrink-0 shadow-sm"
                      >
                        🎵
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[15px] font-extrabold text-[#0c2748] group-hover:text-amber-700 truncate leading-snug">
                          {song.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-medium text-slate-500 truncate">
                            {song.artist?.name || 'Christ Rhythm'}
                          </span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeCls}`}>
                            {song.language || 'Tamil'}
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-lg bg-[#0c2748] text-white text-xs font-bold group-hover:bg-[#f5ad42] group-hover:text-[#071930] transition shrink-0">
                        Open
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* DAILY MANNA & WORSHIP TOOLS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
          {/* Warm Cream Daily Manna Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#fdf3dc] to-[#f8e3b3] border border-[#efd08a] rounded-2xl p-6 flex flex-col justify-between shadow-sm">
            <div>
              <h2 className="text-2xl font-black text-[#0c2748]">Daily Manna</h2>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mt-1">
                Today&apos;s Bible Verse
              </p>
              <p className="mt-4 text-base sm:text-lg italic font-semibold text-slate-800 leading-relaxed">
                &ldquo;{dailyVerse.verse}&rdquo;
              </p>
              <p className="mt-2.5 text-sm font-extrabold text-[#0c2748]">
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
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#0c2748]">🛠 Worship Tools</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 mb-4">
              Built for churches, worship teams &amp; personal devotion
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { href: '/songs', icon: '📄', label: 'Song Lyrics' },
                { href: '/chords', icon: '🎸', label: 'Chords' },
                { href: '/bible', icon: '📖', label: 'Holy Bible' },
                { href: '/ppt-request', icon: '📊', label: 'Bulk PPT' },
                { href: '/praises', icon: '🙏', label: '1000 Praises' },
                { href: '/kids', icon: '🎨', label: 'Christ Kids' },
              ].map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#f5ad42] hover:bg-amber-50/50 transition text-center"
                >
                  <span className="text-2xl">{tool.icon}</span>
                  <span className="text-sm font-bold text-[#0c2748]">{tool.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
