import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AdminArtistsPage() {
  const artists = await prisma.artist.findMany({
    include: { _count: { select: { songs: true, albums: true } } },
  });

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
      <h1 className="text-2xl font-extrabold text-[#06295c] mb-6">Artists ({artists.length})</h1>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <th className="py-3">Name</th>
            <th className="py-3">Songs</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {artists.map((a) => (
            <tr key={a.id}>
              <td className="py-3 font-bold text-[#06295c]">{a.name}</td>
              <td className="py-3">{a._count.songs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
