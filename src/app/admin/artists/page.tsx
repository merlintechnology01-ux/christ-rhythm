import { prisma } from '@/lib/prisma';
import TopArtistsManager from '@/components/admin/TopArtistsManager';

export const dynamic = 'force-dynamic';

export default async function AdminArtistsPage() {
  let artists: { id: number; name: string; slug: string; _count: { songs: number } }[] = [];
  try {
    artists = await prisma.artist.findMany({
      include: { _count: { select: { songs: true } } },
      orderBy: { name: 'asc' },
    });
  } catch {
    artists = [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Top Artists</h1>
        <p className="text-sm text-slate-500">
          All worship leaders in one clean place with tiny copyright-safe emblem icons (or upload your own photos).
        </p>
      </div>

      <TopArtistsManager dbArtists={artists} />
    </div>
  );
}
