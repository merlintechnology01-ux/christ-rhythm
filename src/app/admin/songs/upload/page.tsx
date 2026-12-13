import { prisma } from '@/lib/prisma';
import SongUploadForm from '@/components/admin/SongUploadForm';
import QuoteManagerClient from '@/components/admin/QuoteManagerClient';

export const dynamic = 'force-dynamic';

export default async function UploadSongPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  let quotes: { id: number; text: string; bg: string }[] = [];
  try {
    quotes = await prisma.quote.findMany({ orderBy: { id: 'desc' } });
  } catch {
    quotes = [];
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#06295c]">Upload New Song</h1>
            <p className="text-sm text-slate-500">Add a single song or bulk import 100+ songs to Christ Rhythm</p>
          </div>
          <a
            href="#quotes-marquee"
            className="px-4 py-2 rounded-xl bg-[#06295c] text-white text-xs font-bold hover:bg-blue-900"
          >
            Quotes Marquee ({quotes.length}) &darr;
          </a>
        </div>
        <SongUploadForm categories={categories} />
      </section>

      <section id="quotes-marquee" className="pt-8 border-t border-slate-200 space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#06295c]">Quotes Marquee ({quotes.length})</h2>
          <p className="text-sm text-slate-500">Manage the auto-scrolling quote cards on the home page</p>
        </div>
        <QuoteManagerClient quotes={quotes} />
      </section>
    </div>
  );
}
