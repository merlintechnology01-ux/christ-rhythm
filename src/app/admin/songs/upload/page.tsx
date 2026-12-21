import { prisma } from '@/lib/prisma';
import SongUploadForm from '@/components/admin/SongUploadForm';
import PopularTrendingManager from '@/components/admin/PopularTrendingManager';

export const dynamic = 'force-dynamic';

export default async function UploadSongPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Upload New Song</h1>
          <p className="text-sm text-slate-500">
            Add a single song or bulk import 100+ songs to Christ Rhythm
          </p>
        </div>
        <a
          href="#homepage-lists-selector"
          className="px-4 py-2 rounded-xl text-xs font-extrabold border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 transition whitespace-nowrap"
        >
          ↓ Popular / Trending / Recent / Top Bar
        </a>
      </div>

      <SongUploadForm categories={categories} />

      <div id="homepage-lists-selector" className="pt-4 border-t-2 border-slate-200 scroll-mt-6">
        <PopularTrendingManager />
      </div>
    </div>
  );
}
