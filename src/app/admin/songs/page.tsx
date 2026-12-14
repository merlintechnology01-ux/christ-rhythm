import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import BulkThumbnailReapplyButton from '@/components/admin/BulkThumbnailReapplyButton';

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
          <h1 className="text-2xl font-extrabold text-[#06295c]">Songs Management</h1>
          <p className="text-sm text-slate-500">Manage all songs on your platform</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <BulkThumbnailReapplyButton songs={songs} />
          <Link href="/admin/songs/upload" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-sm">
            + Upload Song
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                <th className="p-4">#</th>
                <th className="p-4">Title</th>
                <th className="p-4">Artist</th>
                <th className="p-4">Category</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {songs.map((song, idx) => (
                <tr key={song.id} className="hover:bg-slate-50">
                  <td className="p-4 text-slate-500">{idx + 1}</td>
                  <td className="p-4 font-bold text-[#06295c]">{song.title}</td>
                  <td className="p-4 text-slate-600">{song.artist?.name || 'Christ Rhythm'}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                      {song.category?.name || 'Worship'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                      {song.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-3">
                    <Link href={`/admin/songs/${song.id}/edit`} className="text-amber-600 font-semibold text-xs hover:underline">
                      Edit
                    </Link>
                    <Link href={`/song/${song.slug}`} target="_blank" className="text-blue-600 font-semibold text-xs hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
