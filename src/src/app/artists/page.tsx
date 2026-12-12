import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const BADGE_COLORS = [
  'bg-[#7e22ce]',
  'bg-[#6d28d9]',
  'bg-[#3730a3]',
  'bg-[#115e59]',
  'bg-[#78350f]',
  'bg-[#1e3a8a]',
  'bg-[#0f766e]',
];

export default async function ArtistsListPage() {
  let artists: Array<{ id: number; name: string; slug: string; _count: { songs: number } }> = [];
  try {
    artists = await prisma.artist.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { songs: true } },
      },
    });
  } catch (err) {
    console.error('ArtistsList DB warning:', err);
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="border-b border-slate-800 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#f5ad42]">
            Singers &amp; Composers
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
            Top artists
          </h1>
          <svg className="mt-2 h-2 w-12 text-[#f5ad42]" viewBox="0 0 48 8" fill="none">
            <path
              d="M1 4c3-4 6 4 9 0s6 4 9 0 6 4 9 0 6 4 9 0 6 4 9 0"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {artists.length === 0 ? (
          <p className="text-sm text-slate-400">No artists added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {artists.map((artist, idx) => {
              const color = BADGE_COLORS[idx % BADGE_COLORS.length];
              const initial = (artist.name || 'A').trim().charAt(0).toUpperCase();
              return (
                <Link
                  key={artist.id}
                  href={`/artists/${artist.slug}`}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#171a21] border border-slate-800 hover:border-[#f5ad42] pl-1.5 pr-4 py-1.5 text-sm font-bold text-white transition"
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold text-white shrink-0 ${color}`}
                  >
                    {initial}
                  </span>
                  <span className="whitespace-nowrap">{artist.name}</span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    ({artist._count.songs})
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
