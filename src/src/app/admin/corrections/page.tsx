import { prisma } from '@/lib/prisma';
import CorrectionRowActions from '@/components/admin/CorrectionRowActions';

export const dynamic = 'force-dynamic';

export default async function AdminCorrectionsPage() {
  const items = await prisma.correction.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#06295c]">Song Corrections &amp; Feedback ({items.length})</h1>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <th className="p-4">Song</th>
              <th className="p-4">Submitted By</th>
              <th className="p-4">Correction Details</th>
              <th className="p-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((c) => (
              <tr key={c.id}>
                <td className="p-4 font-bold text-[#06295c]">{c.songTitle}</td>
                <td className="p-4 text-xs text-slate-600">{c.userName || 'Visitor'} {c.userEmail ? `(${c.userEmail})` : ''}</td>
                <td className="p-4 text-slate-700">{c.message}</td>
                <td className="p-4 text-right"><CorrectionRowActions id={c.id} status={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
