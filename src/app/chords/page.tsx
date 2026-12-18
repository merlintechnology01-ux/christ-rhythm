import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import ChordsPdfGate from '@/components/chords/ChordsPdfGate';

export const dynamic = 'force-dynamic';

export default async function ChordsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; language?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const lang = (sp.language || '').trim();

  const songs = await prisma.song.findMany({
    where: {
      status: 'PUBLISHED',
      chords: { not: null },
      NOT: { chords: '' },
      ...(lang && lang.toLowerCase() !== 'all'
        ? { language: { equals: lang, mode: 'insensitive' } }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { tamilTitle: { contains: q, mode: 'insensitive' } },
              { chords: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { artist: true, category: true },
    orderBy: { createdAt: 'desc' },
  });

  const languages = [
    'All',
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

  const pdfSongs = songs.map((s) => ({
    id: s.id,
    title: s.title,
    tamilTitle: s.tamilTitle,
    language: s.language,
    chords: s.chords || '',
    artistName: s.artist?.name || 'Christ Rhythm',
  }));

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Christ Rhythm Worship Tools
          </p>
          <h1 className="text-3xl font-extrabold text-[#06295c] mt-1">
            Song Chords
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Only songs with uploaded guitar &amp; keyboard chords ({songs.length} published)
          </p>
        </div>
        <form action="/chords" method="GET" className="flex items-center gap-2">
          {lang && <input type="hidden" name="language" value={lang} />}
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search song or chord..."
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#06295c] text-white text-sm font-bold hover:bg-blue-900 transition"
          >
            Search
          </button>
        </form>
      </div>

      {/* Email-Gated PDF Download (Admin Approval Required) */}
      <ChordsPdfGate songs={pdfSongs} activeLanguage={lang || 'All'} />

      <div className="flex flex-wrap gap-2">
        {languages.map((l) => {
          const active = (lang || 'All').toLowerCase() === l.toLowerCase();
          const href = l === 'All'
            ? (q ? `/chords?q=${encodeURIComponent(q)}` : '/chords')
            : `/chords?language=${encodeURIComponent(l)}${q ? `&q=${encodeURIComponent(q)}` : ''}`;
          return (
            <Link
              key={l}
              href={href}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                active
                  ? 'bg-[#06295c] text-white border-[#06295c]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
              }`}
            >
              {l}
            </Link>
          );
        })}
      </div>

      {songs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No published song chords found yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {songs.map((song) => (
            <Link
              key={song.id}
              href={`/song/${song.slug}`}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-amber-400 shadow-sm hover:shadow-md p-5 flex flex-col justify-between transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                    {song.language}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {song.category?.name || 'Worship'}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-[#06295c] group-hover:text-blue-700 transition">
                  {song.title}
                </h2>
                {song.tamilTitle && (
                  <p className="text-sm text-slate-600 mt-0.5">{song.tamilTitle}</p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  {song.artist?.name || 'Christ Rhythm'}
                </p>
                <pre className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap line-clamp-5">
                  {song.chords}
                </pre>
              </div>
              <div className="mt-4 text-xs font-bold text-amber-600 group-hover:underline">
                View Full Chords &amp; Lyrics →
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
