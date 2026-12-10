import Link from 'next/link';
import KidsZoneClient from '@/components/kids/KidsZoneClient';

export default function AdminKidsPage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Christ Kids Manager</h1>
          <p className="text-xs text-slate-500">
            Preview and test Bible Stories, Kids Songs, Memory Verses, and Bible Quiz inside your Admin Dashboard.
          </p>
        </div>
        <Link
          href="/kids"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
        >
          View Public Christ Kids Page &rarr;
        </Link>
      </div>
      <KidsZoneClient />
    </div>
  );
}
