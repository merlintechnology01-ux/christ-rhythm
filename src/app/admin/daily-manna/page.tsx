'use client';

import Link from 'next/link';
import DailyMannaClient from '@/app/daily-manna/DailyMannaClient';

export default function AdminDailyMannaPage() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c] dark:text-white">
            Daily Manna Manager (10 Languages)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Preview today&apos;s IST auto-rotated Daily Manna across all 10 languages with theme photos and verse maker.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/daily-manna"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-amber-400 text-[#06295c] text-xs font-extrabold hover:bg-amber-300"
          >
            Open Live Daily Manna →
          </Link>
        </div>
      </div>

      <DailyMannaClient />
    </div>
  );
}
