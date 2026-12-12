import { prisma } from '@/lib/prisma';
import DailyMannaClient from './DailyMannaClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Daily Manna — Verses & Verse Images | Christ Rhythm',
  description: 'Read daily Bible verses and create downloadable verse images inside Daily Manna.',
};

export default async function DailyMannaPage() {
  let verses: Array<{ id: number; verse: string; reference: string; devotional: string | null; verseDate: string | null }> = [];
  try {
    const rows = await prisma.dailyVerse.findMany({
      orderBy: { verseDate: 'desc' },
      take: 30,
    });
    verses = rows.map((r) => ({
      id: r.id,
      verse: r.verse,
      reference: r.reference,
      devotional: r.devotional ?? null,
      verseDate: r.verseDate ? String(r.verseDate).slice(0, 10) : null,
    }));
  } catch (err) {
    console.error('DailyManna DB warning:', err);
  }

  return <DailyMannaClient initialVerses={verses} />;
}
