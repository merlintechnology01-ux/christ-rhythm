import { prisma } from '@/lib/prisma';
import ArtistManagerClient from '@/components/admin/ArtistManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminArtistsPage() {
  const artists = await prisma.artist.findMany({
    include: { _count: { select: { songs: true } } },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Artists &amp; Worship Leaders ({artists.length})</h1>
        <p className="text-sm text-slate-500">Add worship leaders and upload their profile photos</p>
      </div>
      <ArtistManagerClient artists={artists} />
    </div>
  );
}
