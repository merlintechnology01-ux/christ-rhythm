import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function PraisesPage() {
  const praises = await prisma.praise.findMany({ orderBy: { number: 'asc' } });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-[#06295c] mb-2">1000 Praises</h1>
      <p className="text-sm text-slate-500 mb-8">Lift up daily praises to the Lord.</p>
      <div className="space-y-4">
        {praises.map((p) => (
          <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex gap-4">
            <span className="w-10 h-10 rounded-full bg-[#06295c] text-[#f8c146] font-extrabold flex items-center justify-center shrink-0">
              {p.number}
            </span>
            <div>
              <h2 className="font-bold text-[#06295c]">{p.title}</h2>
              {p.tamilText && <p className="text-sm text-slate-600 mt-1">{p.tamilText}</p>}
              {p.reference && <p className="text-xs font-semibold text-amber-700 mt-1">{p.reference}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
