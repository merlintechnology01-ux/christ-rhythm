import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import HeroCarousel from '@/components/home/HeroCarousel';
import CollectionsGrid from '@/components/home/CollectionsGrid';
import QuoteMarquee from '@/components/home/QuoteMarquee';
import FeaturedArtistsGrid from '@/components/home/FeaturedArtistsGrid';
import LatestSongsCard from '@/components/home/LatestSongsCard';
import MinistryCard from '@/components/home/MinistryCard';
import NewsletterBox from '@/components/home/NewsletterBox';

export const revalidate = 60;

export default async function HomePage() {
  let latestSongs: any[] = [];
  let artists: any[] = [];
  let quotes: any[] = [];
  let dailyVerse = {
    verse: 'Sing to the Lord a new song...',
    reference: 'Psalm 96:1',
  };

  try {
    const [songsRes, verseRes, artistsRes, quotesRes] = await Promise.all([
      prisma.song.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        take: 4,
        include: { artist: true, category: true },
      }),
      prisma.dailyVerse.findFirst({ orderBy: { verseDate: 'desc' } }),
      prisma.artist.findMany({ take: 8, orderBy: { id: 'asc' } }),
      prisma.quote.findMany({ orderBy: { id: 'desc' } }),
    ]);
    latestSongs = songsRes;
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
      <CollectionsGrid />
      <QuoteMarquee quotes={quotes} />
      <FeaturedArtistsGrid artists={artists} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 bg-[#06295c] text-white rounded-2xl p-6 shadow-md flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-extrabold text-[#f8c146]">✝ Christ Rhythm</h3>
                <p className="text-[11px] text-slate-300">Worship • Praise • Be Blessed</p>
              </div>
              <nav className="space-y-1.5 text-sm font-medium">
                <Link href="/" className="block px-3.5 py-2.5 rounded-xl bg-blue-600 text-white font-bold">
                  Home
                </Link>
                <Link href="/songs" className="block px-3.5 py-2.5 rounded-xl hover:bg-blue-900 transition">
                  Songs
                </Link>
                <Link href="/praises" className="block px-3.5 py-2.5 rounded-xl hover:bg-blue-900 transition">
                  1000 Praises
                </Link>
                <Link href="/daily-manna" className="block px-3.5 py-2.5 rounded-xl hover:bg-blue-900 transition">
                  Daily Manna
                </Link>
                <Link href="/contact" className="block px-3.5 py-2.5 rounded-xl hover:bg-blue-900 transition">
                  Contact Us
                </Link>
              </nav>
            </div>
          </div>

          <div className="lg:col-span-4">
            <LatestSongsCard songs={latestSongs} />
          </div>

          <div className="lg:col-span-3">
            <MinistryCard />
          </div>

          <div className="lg:col-span-2">
            <NewsletterBox />
          </div>
        </div>
      </section>
    </div>
  );
}
