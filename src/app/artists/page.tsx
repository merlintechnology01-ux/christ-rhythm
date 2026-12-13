import { prisma } from '@/lib/prisma';
import { POPULAR_TAMIL_ARTISTS } from '@/lib/topArtistsPresets';
import ArtistsDirectoryClient, {
  type PublicArtistRow,
} from '@/components/artists/ArtistsDirectoryClient';

export const dynamic = 'force-dynamic';

export default async function ArtistsPage() {
  let dbArtists: { id: number; name: string; slug: string; _count: { songs: number } }[] = [];
  try {
    dbArtists = await prisma.artist.findMany({
      include: { _count: { select: { songs: true } } },
      orderBy: { name: 'asc' },
    });
  } catch {
    dbArtists = [];
  }

  const dbMap = new Map(dbArtists.map((a) => [a.slug.toLowerCase(), a]));
  const presetSlugs = new Set(POPULAR_TAMIL_ARTISTS.map((a) => a.slug.toLowerCase()));

  const rows: PublicArtistRow[] = POPULAR_TAMIL_ARTISTS.map((a) => ({
    name: a.name,
    slug: a.slug,
    tamilName: a.tamilName,
    gradient: a.gradient,
    songCount: dbMap.get(a.slug.toLowerCase())?._count.songs ?? 0,
  }));

  // Also include any extra DB artists not in the preset list
  for (const d of dbArtists) {
    if (!presetSlugs.has(d.slug.toLowerCase())) {
      rows.push({
        name: d.name,
        slug: d.slug,
        gradient: 'linear-gradient(135deg,#0d9488,#0f766e)',
        songCount: d._count.songs,
      });
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
          Worship Leaders
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Top Artists
        </h1>
        <p className="text-sm text-slate-400">
          Tap any artist to view all their songs and lyrics.
        </p>
      </div>

      <ArtistsDirectoryClient artists={rows} />
    </main>
  );
}
