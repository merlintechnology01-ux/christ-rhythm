import Link from 'next/link';
import BibleDirectoryClient from '@/components/bible/BibleDirectoryClient';
import BibleStudyPlansClient from '@/components/bible/BibleStudyPlansClient';

export const dynamic = 'force-dynamic';

export default function AdminBiblePage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Bible Management (10 Languages)</h1>
          <p className="text-sm text-slate-500">
            Full 10-language Bible reader with Tanglish / romanized toggle, clean Audio, and study plans.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/bible"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-[#06295c] hover:bg-blue-900 text-white text-xs font-bold transition"
          >
            View Public Bible &rarr;
          </Link>
          <Link
            href="/bible-plan"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
          >
            View Public Study Plans &rarr;
          </Link>
        </div>
      </div>

      <BibleDirectoryClient initialLang="Tamil" />

      <div className="pt-4 border-t border-slate-200">
        <BibleStudyPlansClient isAdmin />
      </div>
    </div>
  );
}
