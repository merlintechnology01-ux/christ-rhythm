import { prisma } from '@/lib/prisma';
import DailyMannaUpgradeClient, { type DailyVerseEntry } from '@/components/manna/DailyMannaUpgradeClient';

export const dynamic = 'force-dynamic';

export default async function DailyMannaPage() {
  let entries: DailyVerseEntry[] = [];

  try {
    const rows = await prisma.dailyVerse.findMany({
      orderBy: { verseDate: 'desc' },
      take: 60,
    });

    entries = rows.map((r) => ({
      id: r.id,
      verse: r.verse,
      reference: r.reference || 'Daily Manna',
      devotional: r.devotional || null,
      verseDate: new Date(r.verseDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    }));
  } catch (err) {
    console.error('DailyMannaPage DB warning:', err);
  }

  return (
    <main className="cr-page min-h-screen">
      <DailyMannaUpgradeClient entries={entries} />
    </main>
  );
}
