import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import SongCard from '@/components/songs/SongCard';

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect('/auth/login');

  const userId = parseInt((session.user as any).id, 10);
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: { song: { include: { artist: true, category: true } } },
  });

  const savedSongs = favorites.map((f) => f.song);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 mb-10 shadow-sm flex items-center gap-6">
        <div className="w-16 h-16 bg-[#06295c] text-[#f8c146] rounded-full flex items-center justify-center text-2xl font-extrabold">
          {session.user.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">{session.user.name}</h1>
          <p className="text-sm text-slate-500">{session.user.email}</p>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-[#06295c] mb-6">Your Favorite Songs</h2>
      {savedSongs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500">
          You haven&apos;t saved any favorite songs yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedSongs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      )}
    </div>
  );
}
