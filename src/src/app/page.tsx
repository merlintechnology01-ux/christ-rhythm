import { prisma } from '@/lib/prisma';
import HeroCarousel from '@/components/home/HeroCarousel';
import CollectionsGrid from '@/components/home/CollectionsGrid';
import QuoteMarquee from '@/components/home/QuoteMarquee';
import FeaturedArtistsGrid from '@/components/home/FeaturedArtistsGrid';
import VisibilityGate from '@/components/layout/VisibilityGate';

export const revalidate = 60;

export default async function HomePage() {
  let artists: any[] = [];
  let quotes: any[] = [];
  let dailyVerse = {
    verse: 'Sing to the Lord a new song...',
    reference: 'Psalm 96:1',
  };

  try {
    const [verseRes, artistsRes, quotesRes] = await Promise.all([
      prisma.dailyVerse.findFirst({ orderBy: { verseDate: 'desc' } }),
      prisma.artist.findMany({ take: 8, orderBy: { id: 'asc' } }),
      prisma.quote.findMany({ orderBy: { id: 'desc' } }),
    ]);
    artists = artistsRes;
    quotes = quotesRes;
    if (verseRes) {
      dailyVerse = { verse: verseRes.verse, reference: verseRes.reference };
    }
  } catch (err) {
    console.error('HomePage DB warning:', err);
  }

  return (
    <div className="flex flex-col bg-slate-100">
      <HeroCarousel verse={dailyVerse.verse} reference={dailyVerse.reference} />
      <VisibilityGate sectionKey="categories">
        <CollectionsGrid />
      </VisibilityGate>
      <VisibilityGate sectionKey="quotes">
        <QuoteMarquee quotes={quotes} />
      </VisibilityGate>
      <VisibilityGate sectionKey="artists">
        <FeaturedArtistsGrid artists={artists} />
      </VisibilityGate>
    </div>
  );
}
