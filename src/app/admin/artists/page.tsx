import { prisma } from '@/lib/prisma';
import ArtistManagerClient from '@/components/admin/ArtistManagerClient';
import TopArtistsManager from '@/components/admin/TopArtistsManager';

export const dynamic = 'force-dynamic';

export default async function AdminArtistsPage() {
  const artists = await prisma.artist.findMany({
    include: { _count: { select: { songs: true } } },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">
          Top Artists &amp; Worship Leaders ({artists.length})
        </h1>
        <p className="text-sm text-slate-500">
          Manage Top Artists with auto-generated colorful badge logos, plus all worship leaders
        </p>
      </div>

      <TopArtistsManager dbArtists={artists} />

      <div className="pt-4 border-t border-slate-200">
        <ArtistManagerClient artists={artists} />
      </div>
    </div>
  );
}
