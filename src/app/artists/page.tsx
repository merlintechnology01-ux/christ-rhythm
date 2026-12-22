import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function ArtistsPage() {
  let artists: Array<{
    id: number;
    name: string;
    slug: string;
    image: string | null;
    bio: string | null;
    _count: { songs: number };
  }> = [];

  try {
    artists = await prisma.artist.findMany({
      orderBy: { songs: { _count: 'desc' } },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        bio: true,
        _count: { select: { songs: true } },
      },
    });
  } catch (err) {
    console.error('ArtistsPage DB warning:', err);
  }

  return (
    <main className="cr-page min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div
          className="rounded-3xl p-6 sm:p-8 border shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            background: 'linear-gradient(135deg, #071930 0%, #2a184a 60%, #0b2444 100%)',
            borderColor: 'rgba(245, 173, 66, 0.35)',
            color: '#ffffff',
          }}
        >
          <div>
            <h1 className="text-3xl sm:text-4xl font-black" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
              Christian Worship Artists
            </h1>
            <p className="text-sm mt-1.5" style={{ color: '#cbd5e1' }}>
              Verified profiles connected directly to our live song catalogue ({artists.length} artists)
            </p>
          </div>
          <Link
            href="/artists/submit"
            className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold shrink-0 text-center"
            style={{ backgroundColor: '#f5ad42', color: '#071930' }}
          >
            Submit Artist Profile →
          </Link>
        </div>

        {artists.length === 0 ? (
          <div className="cr-card border rounded-3xl p-8 text-center">
            <p className="cr-heading font-bold">No artist profiles found in the database yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {artists.map((artist) => (
              <Link
                key={artist.id}
                href={`/artists/${artist.slug}`}
                className="cr-card border rounded-2xl p-5 shadow-sm hover:-translate-y-0.5 transition flex flex-col items-center text-center"
              >
                {artist.image ? (
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-20 h-20 rounded-full object-cover border-2 mb-3"
                    style={{ borderColor: '#f5ad42' }}
                  />
                ) : (
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-black mb-3"
                    style={{ background: 'linear-gradient(135deg, #0b2444 0%, #3b1d6e 100%)', color: '#f5ad42' }}
                  >
                    {artist.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <h2 className="cr-heading text-base font-extrabold leading-snug">{artist.name}</h2>
                <span
                  className="inline-block mt-2 px-3 py-0.5 rounded-full text-[11px] font-bold"
                  style={{ backgroundColor: 'rgba(245, 173, 66, 0.16)', color: '#b45309' }}
                >
                  {artist._count.songs} {artist._count.songs === 1 ? 'song' : 'songs'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
