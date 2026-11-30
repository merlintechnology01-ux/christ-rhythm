import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { songs: true } } },
  });

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
      <h1 className="text-2xl font-extrabold text-[#06295c] mb-6">Categories ({categories.length})</h1>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <th className="py-3">Name</th>
            <th className="py-3">Songs</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {categories.map((c) => (
            <tr key={c.id}>
              <td className="py-3 font-bold text-[#06295c]">{c.name}</td>
              <td className="py-3">{c._count.songs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
