import { prisma } from '@/lib/prisma';
import SongCard from '@/components/songs/SongCard';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const artist = await prisma.artist.findUnique({
    where: { slug },
    include: {
      songs: {
        where: { status: 'PUBLISHED' },
        include: { category: true, artist: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  const displayName =
    artist?.name ||
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-gradient-to-r from-[#06295c] to-blue-900 text-white rounded-3xl p-8 mb-10 shadow-md">
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{displayName}</h1>
        <p className="text-slate-200 text-sm">
          {artist?.bio || 'Christian worship song lyrics and collections on Christ Rhythm.'}
        </p>
      </div>

      {!artist || artist.songs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-slate-500">No published songs found for {displayName} yet.</p>
          <Link href="/songs" className="inline-block bg-[#06295c] text-white px-5 py-2.5 rounded-full text-xs font-bold">
            Browse All Songs
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {artist.songs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      )}
    </div>
  );
}
