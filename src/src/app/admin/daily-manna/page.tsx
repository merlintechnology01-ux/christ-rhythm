import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import DailyMannaClient from './DailyMannaClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin — Daily Manna Makeover | Christ Rhythm',
};

export default async function AdminDailyMannaPage() {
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
    console.error('AdminDailyManna DB warning:', err);
  }

  return (
    <div className="min-h-screen bg-[#0f1115] text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
            Admin Dashboard
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold mt-0.5">
            Daily Manna &amp; Daily Manna Makeover
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/verses"
            className="rounded-lg bg-[#171a21] border border-slate-700 hover:border-[#f5ad42] px-3.5 py-2 text-xs font-bold text-slate-200 transition"
          >
            Edit / Upload Verses
          </Link>
          <Link
            href="/daily-manna"
            className="rounded-lg bg-[#3b2a82] hover:bg-[#4c37a3] px-3.5 py-2 text-xs font-bold text-white transition"
          >
            View Live Page
          </Link>
          <Link
            href="/admin"
            className="rounded-lg bg-[#f5ad42] text-[#0f1115] px-3.5 py-2 text-xs font-bold hover:bg-amber-400 transition"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <DailyMannaClient initialVerses={verses} />
    </div>
  );
}
