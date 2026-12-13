import { prisma } from '@/lib/prisma';
import CorrectionRowActions from '@/components/admin/CorrectionRowActions';
import CorrectionFormsClient from '../correction-forms/CorrectionFormsClient';

export const dynamic = 'force-dynamic';

export default async function AdminCorrectionsPage() {
  const items = await prisma.correction.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div className="space-y-10">
      {/* Section 1: Live Database Song Corrections */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-[#06295c]">
            Song Corrections &amp; Feedback ({items.length})
          </h1>
          <a
            href="#correction-forms-section"
            className="px-4 py-2 rounded-xl bg-[#06295c] text-white text-xs font-bold hover:bg-blue-900"
          >
            Jump to Correction Forms &darr;
          </a>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                <th className="p-4">Song</th>
                <th className="p-4">Submitted By</th>
                <th className="p-4">Correction Details</th>
                <th className="p-4 text-right">Status &amp; Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-bold text-[#06295c]">{c.songTitle}</td>
                  <td className="p-4 text-xs text-slate-600">
                    {c.userName || 'Visitor'} {c.userEmail ? `(${c.userEmail})` : ''}
                  </td>
                  <td className="p-4 text-slate-700">{c.message}</td>
                  <td className="p-4 text-right">
                    <CorrectionRowActions
                      id={c.id}
                      songTitle={c.songTitle}
                      userName={c.userName}
                      userEmail={c.userEmail}
                      message={c.message}
                      status={c.status}
                    />
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400">
                    No corrections submitted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Merged 3-Tab Correction & Credit Forms */}
      <section id="correction-forms-section" className="pt-6 border-t border-slate-200">
        <CorrectionFormsClient />
      </section>
    </div>
  );
}
