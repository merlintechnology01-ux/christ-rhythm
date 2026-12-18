import Link from 'next/link';
import BulkPptRequestBar from '@/components/ppt/BulkPptRequestBar';
import CopyLyricsButton from '@/components/songs/CopyLyricsButton';
import { prisma } from '@/lib/prisma';
import SongCard from '@/components/songs/SongCard';

export const dynamic = 'force-dynamic';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LANGUAGES = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'];

const CARD_GRADIENTS = [
  'linear-gradient(135deg, #d97706 0%, #f59e0b 55%, #b45309 100%)',
  'linear-gradient(135deg, #be123c 0%, #e11d48 55%, #881337 100%)',
  'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #1e3a8a 100%)',
  'linear-gradient(135deg, #047857 0%, #059669 55%, #065f46 100%)',
  'linear-gradient(135deg, #6d28d9 0%, #7c3aed 55%, #4c1d95 100%)',
  'linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #115e59 100%)',
];

function getPreviewLines(text: string, maxLines = 3): string {
  return (text || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join('\n');
}

export default async function SongsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; language?: string; section?: string; letter?: string }>;
}) {
  const { q, category, language, section, letter } = await searchParams;
  const query = q?.trim() || '';
  const cat = category?.trim() || '';
  const sec = section?.trim() || '';
  const langFilter = language?.trim() || '';
  const activeLetter = letter?.trim().toUpperCase().slice(0, 1) || '';
  const validLetter = ALPHABET.includes(activeLetter) ? activeLetter : '';

  const hasFilter = Boolean(query || cat || sec || langFilter || validLetter);

  const allSongs = await prisma.song.findMany({
    where: {
      status: 'PUBLISHED',
      ...(cat
        ? {
            OR: [
              { category: { slug: { equals: cat, mode: 'insensitive' } } },
              { category: { name: { contains: cat, mode: 'insensitive' } } },
              { section: { contains: cat, mode: 'insensitive' } },
              { tags: { contains: cat, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(sec
        ? {
            OR: [
              { section: { contains: sec, mode: 'insensitive' } },
              { category: { name: { contains: sec, mode: 'insensitive' } } },
              { tags: { contains: sec, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(langFilter ? { language: { equals: langFilter, mode: 'insensitive' } } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { tamilTitle: { contains: query, mode: 'insensitive' } },
              { lyrics: { contains: query, mode: 'insensitive' } },
              { tamilLyrics: { contains: query, mode: 'insensitive' } },
              { tanglishLyrics: { contains: query, mode: 'insensitive' } },
              { englishLyrics: { contains: query, mode: 'insensitive' } },
              { tags: { contains: query, mode: 'insensitive' } },
              { section: { contains: query, mode: 'insensitive' } },
              { language: { contains: query, mode: 'insensitive' } },
              { category: { name: { contains: query, mode: 'insensitive' } } },
              { category: { slug: { contains: query, mode: 'insensitive' } } },
              { artist: { name: { contains: query, mode: 'insensitive' } } },
            ],
          }
        : {}),
    },
    include: { artist: true, category: true },
    orderBy: { createdAt: 'desc' },
  });

  const songs = validLetter
    ? allSongs.filter((song) => {
        const titleFirst = (song.title || '').trim().toUpperCase().slice(0, 1);
        const tamilFirst = (song.tamilTitle || '').trim().toUpperCase().slice(0, 1);
        const tagTokens = (song.tags || '')
          .split(',')
          .map((t) => t.trim().toUpperCase())
          .filter(Boolean);
        return titleFirst === validLetter || tamilFirst === validLetter || tagTokens.includes(validLetter);
      })
    : allSongs;

  const heading = query
    ? `Search: "${query}"`
    : cat
      ? `${cat} Songs`
      : sec
        ? `${sec} Songs`
        : langFilter
          ? `${langFilter} Songs`
          : validLetter
            ? `Songs — ${validLetter}`
            : 'All Songs';

  const buildLangHref = (lang?: string) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (cat) params.set('category', cat);
    if (sec) params.set('section', sec);
    if (lang) params.set('language', lang);
    if (validLetter) params.set('letter', validLetter);
    const qs = params.toString();
    return qs ? `/songs?${qs}` : '/songs';
  };

  const buildLetterHref = (ltr?: string) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (cat) params.set('category', cat);
    if (sec) params.set('section', sec);
    if (langFilter) params.set('language', langFilter);
    if (ltr) params.set('letter', ltr);
    const qs = params.toString();
    return qs ? `/songs?${qs}` : '/songs';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#06295c]">{heading}</h1>
          <p className="text-sm text-slate-500 mt-1">{songs.length} published songs</p>
        </div>

        <form action="/songs" method="GET" className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[320px]">
          {langFilter ? <input type="hidden" name="language" value={langFilter} /> : null}
          {validLetter ? <input type="hidden" name="letter" value={validLetter} /> : null}
          <div className="relative flex-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Search songs, lyrics, artist..."
              className="w-full pl-10 pr-3.5 py-2 rounded-full border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06295c]"
            />
          </div>
          <button
            type="submit"
            data-keep-dark="true" style={{ backgroundColor: '#06295c', color: '#ffffff' }} className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold hover:opacity-90 transition shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* 6-Language Quick Tabs directly below published count */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Link
          href={buildLangHref()}
          data-keep-dark="true"
          style={
            !langFilter
              ? { backgroundColor: '#06295c', borderColor: '#06295c', color: '#ffffff' }
              : { backgroundColor: '#e2e8f0', borderColor: '#94a3b8', color: '#0f172a' }
          }
          className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold border transition hover:brightness-95"
        >
          All
        </Link>
        {LANGUAGES.map((lang) => {
          const active = langFilter.toLowerCase() === lang.toLowerCase();
          return (
            <Link
              key={lang}
              href={buildLangHref(lang)}
              data-keep-dark="true"
              style={
                active
                  ? { backgroundColor: '#f5ad42', borderColor: '#d97706', color: '#07131c' }
                  : { backgroundColor: '#e2e8f0', borderColor: '#94a3b8', color: '#0f172a' }
              }
              className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition hover:brightness-95"
            >
              {lang}
            </Link>
          );
        })}
      </div>

      {/* All + A to Z Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 mb-8 p-3 bg-slate-50 border border-slate-200 rounded-2xl">
        <Link
          href={buildLetterHref()}
          data-keep-dark="true"
          style={
            !validLetter
              ? { backgroundColor: '#06295c', borderColor: '#06295c', color: '#ffffff' }
              : { backgroundColor: '#e2e8f0', borderColor: '#94a3b8', color: '#0f172a' }
          }
          className="px-3 py-1.5 rounded-lg border text-xs font-extrabold transition hover:brightness-95"
        >
          All
        </Link>
        {ALPHABET.map((ltr) => {
          const active = validLetter === ltr;
          return (
            <Link
              key={ltr}
              href={buildLetterHref(ltr)}
              data-keep-dark="true"
              style={
                active
                  ? { backgroundColor: '#06295c', borderColor: '#06295c', color: '#ffffff' }
                  : { backgroundColor: '#e2e8f0', borderColor: '#94a3b8', color: '#0f172a' }
              }
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border text-xs font-bold transition hover:brightness-95"
            >
              {ltr}
            </Link>
          );
        })}
      </div>

      <div className="flex justify-start">
        <BulkPptRequestBar />
      </div>

      {songs.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-500">
          No songs found{validLetter ? ` for "${validLetter}"` : ''}.
        </div>
      ) : !hasFilter ? (
        <div className="space-y-10">
          {LANGUAGES.map((lang, langIdx) => {
            const langSongs = songs
              .filter((s) => (s.language || '').trim().toLowerCase() === lang.toLowerCase())
              .slice(0, 4);

            if (langSongs.length === 0) return null;

            return (
              <section key={lang} className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#06295c]">{lang}</h2>
                  <Link
                    href={`/songs?language=${encodeURIComponent(lang)}`}
                    className="text-sm font-bold text-emerald-700 hover:text-emerald-800 hover:underline whitespace-nowrap"
                  >
                    see all
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {langSongs.map((song, idx) => {
                    const bg = CARD_GRADIENTS[(langIdx + idx) % CARD_GRADIENTS.length];
                    const preview = getPreviewLines(song.tamilTitle || song.lyrics || song.title, 3);
                    const copyableLyrics =
                      song.tamilLyrics ||
                      song.lyrics ||
                      song.englishLyrics ||
                      song.tanglishLyrics ||
                      '';
                    return (
                      <div
                        key={song.id}
                        className="group flex flex-col rounded-2xl bg-white border border-slate-200 hover:border-[#f5ad42] p-3 shadow-sm hover:shadow-md transition"
                      >
                        <Link href={`/song/${song.slug}`} className="block">
                          <div
                            data-keep-dark="true"
                            style={{ background: bg, color: '#ffffff' }}
                            className="h-28 rounded-xl p-3 flex items-center justify-center text-center overflow-hidden mb-3 shadow-sm"
                          >
                            <p
                              style={{ color: '#ffffff' }}
                              className="text-xs font-extrabold leading-snug whitespace-pre-line line-clamp-3"
                            >
                              {preview}
                            </p>
                          </div>
                          <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-700 line-clamp-1">
                            {song.title}
                          </h3>
                        </Link>
                        <p className="text-[11px] font-medium text-slate-500 line-clamp-1 mt-0.5">
                          {song.artist?.name || 'Christ Rhythm'}
                        </p>
                        <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-slate-500 truncate">
                            {song.category?.name || lang}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <CopyLyricsButton title={song.title} lyrics={copyableLyrics} />
                            <Link
                              href={`/song/${song.slug}`}
                              data-keep-dark="true" style={{ backgroundColor: '#059669', borderColor: '#059669', color: '#ffffff' }} className="px-2.5 py-0.5 rounded-md border font-bold hover:brightness-110 transition"
                            >
                              OPEN
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {songs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      )}
    </div>
  );
}
