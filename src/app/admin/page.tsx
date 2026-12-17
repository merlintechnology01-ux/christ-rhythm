import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import AdminSectionManager from '@/components/admin/AdminSectionManager';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  let songsCount = 0;
  let publishedSongsCount = 0;
  let totalSongViews = 0;
  let praisesCount = 0;
  let versesCount = 0;
  let artistsCount = 0;

  try {
    const [s, pub, viewsAgg, p, v, a] = await Promise.all([
      prisma.song.count().catch(() => 0),
      prisma.song.count({ where: { status: 'PUBLISHED' } }).catch(() => 0),
      prisma.song.aggregate({ _sum: { views: true } }).catch(() => ({ _sum: { views: 0 } })),
      prisma.praise.count().catch(() => 0),
      prisma.dailyVerse.count().catch(() => 0),
      prisma.artist.count().catch(() => 0),
    ]);
    songsCount = s;
    publishedSongsCount = pub;
    totalSongViews = viewsAgg?._sum?.views ?? 0;
    praisesCount = p;
    versesCount = v;
    artistsCount = a;
  } catch (err) {
    console.error('Admin overview DB warning:', err);
  }

  const stats = [
    { label: 'Total Songs', value: songsCount, href: '/admin/songs' },
    { label: '1000 Praises', value: praisesCount, href: '/admin/praises' },
    { label: 'Daily Verses', value: versesCount, href: '/admin/verses' },
    { label: 'Top Artists', value: artistsCount, href: '/admin/artists' },
  ];

  return (
    <div className="min-h-screen bg-[#0f1115] text-white p-6 sm:p-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
            Christ Rhythm Admin
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Dashboard Overview
          </h1>
        </div>
        <Link
          href="/"
          className="rounded-xl bg-[#f5ad42] hover:bg-amber-400 px-4 py-2 text-xs font-bold text-[#0f1115] transition"
        >
          View Live Site →
        </Link>
      </div>

      {/* 4 Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => (
          <Link
            key={st.label}
            href={st.href}
            className="rounded-2xl bg-[#171a21] border border-slate-800 hover:border-[#f5ad42]/70 p-5 transition"
          >
            <p className="text-xs font-semibold text-slate-400">{st.label}</p>
            <p className="text-3xl font-extrabold text-white mt-2">{st.value.toLocaleString()}</p>
          </Link>
        ))}
      </div>

      {/* Every Header Section with Inline Publish / Hide / Edit / Delete */}
      <AdminSectionManager />

      {/* Bottom Total Songs & Views Summary */}
      <div className="rounded-2xl bg-[#171a21] border border-slate-800 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Songs Uploaded
            </p>
            <p className="text-3xl font-extrabold text-white mt-1">
              {songsCount.toLocaleString()}
              <span className="ml-2 text-xs font-semibold text-emerald-400">
                ({publishedSongsCount.toLocaleString()} Published)
              </span>
            </p>
          </div>
          <div className="hidden sm:block h-10 w-px bg-slate-800" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Song Views
            </p>
            <p className="text-3xl font-extrabold text-[#f5ad42] mt-1">
              {totalSongViews.toLocaleString()}
            </p>
          </div>
        </div>
        <Link
          href="/admin/songs"
          className="rounded-xl bg-[#0f1115] border border-slate-700 hover:border-[#f5ad42] px-4 py-2.5 text-xs font-bold text-slate-200 transition"
        >
          Manage All Songs →
        </Link>
      </div>
    </div>
  );
}
