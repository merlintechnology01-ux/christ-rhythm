import { prisma } from '@/lib/prisma';
import AdminChordsManager from '@/components/admin/AdminChordsManager';
import AdminChordRequestsPanel from '@/components/admin/AdminChordRequestsPanel';

export const dynamic = 'force-dynamic';

export default async function AdminChordsPage() {
  const songs = await prisma.song.findMany({
    select: {
      id: true,
      title: true,
      tamilTitle: true,
      slug: true,
      language: true,
      status: true,
      chords: true,
      artist: { select: { name: true } },
      category: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Chords Manager</h1>
        <p className="text-sm text-slate-500">
          Approve PDF download requests and manage guitar/keyboard chords for every song
        </p>
      </div>
      <AdminChordRequestsPanel />
      <AdminChordsManager initialSongs={songs} />
    </div>
  );
}
