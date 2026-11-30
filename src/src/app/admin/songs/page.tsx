import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import AdminSongsTable from '@/components/admin/AdminSongsTable';

export const dynamic = 'force-dynamic';

export default async function AdminSongsPage() {
  const songs = await prisma.song.findMany({
    include: { artist: true, category: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Songs Management ({songs.length})</h1>
          <p className="text-sm text-slate-500">Search, filter, modify, or delete songs</p>
        </div>
        <Link href="/admin/songs/upload" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-sm">
          + Upload Song
        </Link>
      </div>
      <AdminSongsTable songs={songs} />
    </div>
  );
}
