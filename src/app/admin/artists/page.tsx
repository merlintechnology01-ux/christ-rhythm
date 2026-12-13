import { prisma } from '@/lib/prisma';
import ArtistsAndCollectionsClient from '@/components/admin/ArtistsAndCollectionsClient';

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
        <h1 className="text-2xl font-extrabold text-[#06295c]">
          Top Artists &amp; Seasonal Collections
        </h1>
        <p className="text-sm text-slate-500">
          Manage all worship leaders and seasonal song collections with Edit, Publish/Hide, and Delete controls.
        </p>
      </div>

      <ArtistsAndCollectionsClient dbArtists={artists} />
    </div>
  );
}
