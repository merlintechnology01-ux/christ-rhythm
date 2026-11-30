import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import StatsCard from '@/components/admin/StatsCard';
import PlaysChart from '@/components/admin/PlaysChart';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [totalSongs, totalUsers, totalCategories, viewsAgg, recentSongs] = await Promise.all([
    prisma.song.count(),
    prisma.user.count(),
    prisma.category.count(),
    prisma.song.aggregate({ _sum: { views: true } }),
    prisma.song.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { artist: true },
    }),
  ]);

  const totalViews = viewsAgg._sum.views || 0;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#06295c] via-blue-900 to-amber-700 text-white p-6 md:p-8 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold">Christ Rhythm</h2>
          <p className="text-xs uppercase tracking-widest text-[#f8c146] mt-1">
            Worship • Praise • Be Blessed
          </p>
        </div>
        <blockquote className="text-sm md:text-base font-serif italic text-slate-100 text-center md:text-right">
          &ldquo;Sing to the Lord a new song....&rdquo; — Psalm 96:1
        </blockquote>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard title="Total Songs" value={String(totalSongs)} trend="+12%" tone="blue" />
        <StatsCard title="Total Plays" value={String(totalViews)} trend="+18%" tone="green" />
        <StatsCard title="Total Listeners" value={String(totalUsers)} trend="+20%" tone="purple" />
        <StatsCard title="Categories" value={String(totalCategories)} trend="+8%" tone="amber" />
      </div>

      {/* Recent Songs + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-extrabold text-[#06295c]">♫ Recent Songs</h3>
            <Link href="/admin/songs" className="text-xs font-bold text-blue-600 hover:underline">
              View All &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-400 uppercase">
                  <th className="py-2">#</th>
                  <th className="py-2">Song Title</th>
                  <th className="py-2">Artist</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentSongs.map((s, idx) => (
                  <tr key={s.id}>
                    <td className="py-3 text-slate-500">{idx + 1}</td>
                    <td className="py-3 font-bold text-[#06295c]">{s.title}</td>
                    <td className="py-3 text-slate-600">{s.artist?.name || 'Christ Rhythm'}</td>
                    <td className="py-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5">
          <PlaysChart />
        </div>
      </div>
    </div>
  );
}
