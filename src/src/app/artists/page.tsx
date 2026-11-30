import { prisma } from '@/lib/prisma';
import FeaturedArtistsGrid from '@/components/home/FeaturedArtistsGrid';

export const dynamic = 'force-dynamic';

export default async function ArtistsPage() {
  const artists = await prisma.artist.findMany({ orderBy: { name: 'asc' } });
  return (
    <div className="py-10 bg-slate-100 min-h-screen">
      <FeaturedArtistsGrid artists={artists} />
    </div>
  );
}
