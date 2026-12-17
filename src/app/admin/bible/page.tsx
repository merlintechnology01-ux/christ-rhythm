import Link from 'next/link';
import BibleStudyPlansClient from '@/components/bible/BibleStudyPlansClient';

const BIBLE_LANGS = [
  'Tamil',
  'English',
  'Telugu',
  'Malayalam',
  'Hindi',
  'Kannada',
  'Bengali',
  'Marathi',
  'Odia',
  'Assamese',
];

export default function AdminBiblePage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {BIBLE_LANGS.map((l) => (
            <span
              key={l}
              className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-[#06295c]"
            >
              {l}
            </span>
          ))}
        </div>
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
