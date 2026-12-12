import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const artist = await prisma.artist.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true, bio: true },
  });

  if (!artist) notFound();

  const songs = await prisma.song.findMany({
    where: { artistId: artist.id, status: 'PUBLISHED' },
    orderBy: { title: 'asc' },
    select: {
      id: true,
      title: true,
      tamilTitle: true,
      slug: true,
      language: true,
    },
  });

  const initial = (artist.name || 'A').trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#0f1115] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6d28d9] text-2xl font-extrabold text-white shrink-0">
              {initial}
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
                Songs by Artist
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">{artist.name}</h1>
              <p className="text-xs text-slate-400 mt-1">{songs.length} songs</p>
            </div>
          </div>

          <Link
            href="/artists"
            className="rounded-xl bg-[#171a21] border border-slate-700 hover:border-[#f5ad42] px-4 py-2 text-xs font-bold text-slate-200 transition"
          >
            ← All artists
          </Link>
        </div>

        {songs.length === 0 ? (
          <div className="rounded-2xl bg-[#171a21] border border-slate-800 p-8 text-center text-sm text-slate-400">
            No published songs added for {artist.name} yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {songs.map((song) => (
              <Link
                key={song.id}
                href={`/song/${song.slug}`}
                className="rounded-2xl bg-[#171a21] border border-slate-800 hover:border-[#f5ad42] p-4 flex items-center justify-between gap-3 transition"
              >
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-white truncate">
                    {song.title}
                  </h2>
                  {song.tamilTitle && (
                    <p className="text-xs text-[#f5ad42] truncate mt-0.5">{song.tamilTitle}</p>
                  )}
                </div>
                {song.language && (
                  <span className="shrink-0 rounded-full bg-[#0f1115] border border-slate-700 px-2.5 py-1 text-[10px] font-bold text-slate-300">
                    {song.language}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
