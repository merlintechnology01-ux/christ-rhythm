import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import SongUploadForm from '@/components/admin/SongUploadForm';

export const dynamic = 'force-dynamic';

export default async function EditSongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [song, categories] = await Promise.all([
    prisma.song.findUnique({
      where: { id: parseInt(id, 10) },
      include: { artist: true, category: true },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ]);

  if (!song) notFound();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#06295c]">Edit Song: {song.title}</h1>
      </div>
      <SongUploadForm categories={categories} initialSong={song} />
    </div>
  );
}
