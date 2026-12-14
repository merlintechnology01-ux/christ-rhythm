import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import SongCard from '@/components/songs/SongCard';

export const dynamic = 'force-dynamic';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default async function SongsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; language?: string; section?: string; letter?: string }>;
}) {
  const { q, category, language, section, letter } = await searchParams;
  const query = q?.trim() || '';
  const cat = category?.trim() || '';
  const sec = section?.trim() || '';
  const activeLetter = (letter?.trim().toUpperCase().slice(0, 1) || '');
  const validLetter = ALPHABET.includes(activeLetter) ? activeLetter : '';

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
      ...(language ? { language: { equals: language, mode: 'insensitive' } } : {}),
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

  // Exact A-Z filter: matches title starting letter OR exact single-letter tag (e.g. tag "A" / "Z")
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
        : language
          ? `${language} Songs`
          : validLetter
            ? `Songs — ${validLetter}`
            : 'All Songs';

  const buildLetterHref = (ltr?: string) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (cat) params.set('category', cat);
    if (sec) params.set('section', sec);
    if (language) params.set('language', language);
    if (ltr) params.set('letter', ltr);
    const qs = params.toString();
    return qs ? `/songs?${qs}` : '/songs';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-[#06295c] mb-2">{heading}</h1>
      <p className="text-sm text-slate-500 mb-5">{songs.length} published songs</p>

      {/* All + A to Z Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 mb-8 p-3 bg-slate-50 border border-slate-200 rounded-2xl">
        <Link
          href={buildLetterHref()}
          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
            !validLetter
              ? 'bg-[#06295c] text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          All
        </Link>
        {ALPHABET.map((ltr) => {
          const active = validLetter === ltr;
          return (
            <Link
              key={ltr}
              href={buildLetterHref(ltr)}
              className={`w-8 h-8 inline-flex items-center justify-center rounded-lg text-xs font-bold transition ${
                active
                  ? 'bg-[#06295c] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-amber-50 hover:border-amber-300'
              }`}
            >
              {ltr}
            </Link>
          );
        })}
      </div>

      {songs.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-500">
          No songs found{validLetter ? ` for "${validLetter}"` : ''}.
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
