import { prisma } from '@/lib/prisma';
import HomeHeroDark from '@/components/home/HomeHeroDark';
import LanguageShowcase from '@/components/home/LanguageShowcase';
import SeasonalCollections from '@/components/home/SeasonalCollections';
import BibleQuickChapters from '@/components/home/BibleQuickChapters';
import NewSongsSection from '@/components/home/NewSongsSection';
import ChurchToolsShowcase from '@/components/home/ChurchToolsShowcase';
import FeaturedArtistsGrid from '@/components/home/FeaturedArtistsGrid';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import VisibilityGate from '@/components/layout/VisibilityGate';

export const revalidate = 60;

export default async function HomePage() {
  let artists: any[] = [];
  let newSongs: any[] = [];
  let dailyVerse = {
    verse: 'Sing to the Lord a new song...',
    reference: 'Psalm 96:1',
  };

  try {
    const [verseRes, artistsRes, songsRes] = await Promise.all([
      prisma.dailyVerse.findFirst({ orderBy: { verseDate: 'desc' } }),
      prisma.artist.findMany({ take: 8, orderBy: { id: 'asc' } }),
      prisma.song.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: { id: true, title: true, tamilTitle: true, slug: true, lyrics: true },
      }),
    ]);
    artists = artistsRes;
    newSongs = songsRes;
    if (verseRes) {
      dailyVerse = { verse: verseRes.verse, reference: verseRes.reference };
    }
  } catch (err) {
    console.error('HomePage DB warning:', err);
  }

  return (
    <div className="flex flex-col bg-[#0d1017] text-white min-h-screen pb-20 md:pb-0">
      <HomeHeroDark verse={dailyVerse.verse} reference={dailyVerse.reference} />
      <LanguageShowcase />
      <SeasonalCollections />
      <BibleQuickChapters />
      <VisibilityGate sectionKey="songs">
        <NewSongsSection songs={newSongs} />
      </VisibilityGate>
      <ChurchToolsShowcase />
      <VisibilityGate sectionKey="artists">
        <FeaturedArtistsGrid artists={artists} />
      </VisibilityGate>
      <MobileBottomNav />
    </div>
  );
}
