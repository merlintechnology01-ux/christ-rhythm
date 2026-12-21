import { prisma } from '@/lib/prisma';
import SongUploadForm from '@/components/admin/SongUploadForm';

export const dynamic = 'force-dynamic';

export default async function UploadSongPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#06295c]">Upload New Song</h1>
        <p className="text-sm text-slate-500">
          Add a single song or bulk import 100+ songs to Christ Rhythm
        </p>
      </div>
      <SongUploadForm categories={categories} />
    </div>
  );
}
