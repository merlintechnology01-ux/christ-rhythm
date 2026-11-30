import { prisma } from '@/lib/prisma';
import VerseFormClient from '@/components/admin/VerseFormClient';

export const dynamic = 'force-dynamic';

export default async function AdminVersesPage() {
  const verses = await prisma.dailyVerse.findMany({ orderBy: { verseDate: 'desc' }, take: 30 });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#06295c]">Daily Verses ({verses.length})</h1>
      <VerseFormClient />
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <th className="p-4">Date</th>
              <th className="p-4">Reference</th>
              <th className="p-4">Verse</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {verses.map((v) => (
              <tr key={v.id}>
                <td className="p-4 text-slate-500">{new Date(v.verseDate).toLocaleDateString()}</td>
                <td className="p-4 font-bold text-[#06295c]">{v.reference}</td>
                <td className="p-4">{v.verse}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
