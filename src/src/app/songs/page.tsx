import { prisma } from '@/lib/prisma';
import SongCard from '@/components/songs/SongCard';

export const dynamic = 'force-dynamic';

export default async function SongsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; language?: string }>;
}) {
  const { q, category, language } = await searchParams;
  const query = q?.trim() || '';

  const songs = await prisma.song.findMany({
    where: {
      status: 'PUBLISHED',
      ...(category ? { category: { slug: category } } : {}),
      ...(language ? { language: { equals: language, mode: 'insensitive' } } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { tamilTitle: { contains: query, mode: 'insensitive' } },
              { lyrics: { contains: query, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { artist: true, category: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-[#06295c] mb-2">
        {query ? `Search: "${query}"` : language ? `${language} Worship Songs` : 'Worship Songs'}
      </h1>
      <p className="text-sm text-slate-500 mb-8">{songs.length} published songs</p>

      {songs.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-500">
          No songs found.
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
