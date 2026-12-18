import Link from 'next/link';
import BibleStudyPlansClient from '@/components/bible/BibleStudyPlansClient';

export const dynamic = 'force-dynamic';

export default function AdminBiblePage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link
          href="/bible"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-[#06295c] hover:bg-blue-900 text-white text-xs font-bold transition"
        >
          Open Public Bible Reader &rarr;
        </Link>
        <Link
          href="/bible-plan"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
        >
          View Public Study Plans &rarr;
        </Link>
      </div>
      <BibleStudyPlansClient isAdmin />
    </div>
  );
}
