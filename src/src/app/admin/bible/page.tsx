import Link from 'next/link';
import BibleStudyPlansClient from '@/components/bible/BibleStudyPlansClient';

export default function AdminBiblePage() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link
          href="/bible-plan"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
        >
          View Public Bible Plan Page &rarr;
        </Link>
      </div>
      <BibleStudyPlansClient isAdmin />
    </div>
  );
}
