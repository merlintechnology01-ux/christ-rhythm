import { prisma } from '@/lib/prisma';
import HomeHeroDark from '@/components/home/HomeHeroDark';
import CollectionsGrid from '@/components/home/CollectionsGrid';
import QuoteMarquee from '@/components/home/QuoteMarquee';
import NewSongsSection from '@/components/home/NewSongsSection';
import FeaturedArtistsGrid from '@/components/home/FeaturedArtistsGrid';
import VisibilityGate from '@/components/layout/VisibilityGate';

export const revalidate = 60;

export default async function HomePage() {
  let artists: any[] = [];
  let quotes: any[] = [];
  let newSongs: any[] = [];
  let dailyVerse = {
    verse: 'Sing to the Lord a new song...',
    reference: 'Psalm 96:1',
  };

  try {
    const [verseRes, artistsRes, quotesRes, songsRes] = await Promise.all([
      prisma.dailyVerse.findFirst({ orderBy: { verseDate: 'desc' } }),
      prisma.artist.findMany({ take: 8, orderBy: { id: 'asc' } }),
      prisma.quote.findMany({ orderBy: { id: 'desc' } }),
      prisma.song.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: { id: true, title: true, tamilTitle: true, slug: true, lyrics: true },
      }),
    ]);
    artists = artistsRes;
    quotes = quotesRes;
    newSongs = songsRes;
    if (verseRes) {
      dailyVerse = { verse: verseRes.verse, reference: verseRes.reference };
    }
  } catch (err) {
    console.error('HomePage DB warning:', err);
  }

  return (
    <div className="flex flex-col bg-[#111214] text-white min-h-screen pb-20 md:pb-0">
      <HomeHeroDark verse={dailyVerse.verse} reference={dailyVerse.reference} />
      <VisibilityGate sectionKey="categories">
        <CollectionsGrid />
      </VisibilityGate>
      <VisibilityGate sectionKey="quotes">
        <QuoteMarquee quotes={quotes} />
      </VisibilityGate>
      <VisibilityGate sectionKey="songs">
        <NewSongsSection songs={newSongs} />
      </VisibilityGate>
      <VisibilityGate sectionKey="artists">
        <FeaturedArtistsGrid artists={artists} />
      </VisibilityGate>
    </div>
  );
}
