import Link from 'next/link';
import VerseImageMakerClient from '@/components/bible/VerseImageMakerClient';

export const metadata = {
  title: 'Admin — Verse Images | Christ Rhythm',
};

export default function AdminVerseImagesPage() {
  return (
    <div className="min-h-screen bg-[#0f1115] text-white">
      <div className="max-w-5xl mx-auto px-6 pt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
            Admin Dashboard
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold mt-0.5">
            Verse Images Manager
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/verses"
            className="rounded-lg bg-[#171a21] border border-slate-700 hover:border-[#f5ad42] px-3.5 py-2 text-xs font-bold text-slate-200 transition"
          >
            Edit Daily Verses
          </Link>
          <Link
            href="/admin"
            className="rounded-lg bg-[#f5ad42] text-[#0f1115] px-3.5 py-2 text-xs font-bold hover:bg-amber-400 transition"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="mt-2">
        <VerseImageMakerClient />
      </div>
    </div>
  );
}
