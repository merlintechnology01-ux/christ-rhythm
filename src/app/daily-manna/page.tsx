import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function DailyMannaPage() {
  const verses = await prisma.dailyVerse.findMany({
    orderBy: { verseDate: 'desc' },
    take: 30,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-[#06295c] mb-2">Daily Manna</h1>
      <p className="text-sm text-slate-500 mb-8">Daily Bible verses and devotionals.</p>
      <div className="space-y-6">
        {verses.map((v) => (
          <div key={v.id} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-amber-700 uppercase">
              {new Date(v.verseDate).toDateString()}
            </span>
            <blockquote className="text-xl font-serif text-[#06295c] my-3">
              &ldquo;{v.verse}&rdquo;
            </blockquote>
            <p className="text-sm font-bold text-slate-700 mb-2">— {v.reference}</p>
            {v.devotional && <p className="text-sm text-slate-600">{v.devotional}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
