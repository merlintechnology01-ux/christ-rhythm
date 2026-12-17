import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import BulkThumbnailReapplyButton from '@/components/admin/BulkThumbnailReapplyButton';
import AutoFixBulkSongsButton from '@/components/admin/AutoFixBulkSongsButton';

export const dynamic = 'force-dynamic';

function formatDateTime(date?: Date | string | null) {
  if (!date) return '—';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
}

export default async function AdminSongsPage() {
  const songs = await prisma.song.findMany({
    include: { artist: true, category: true },
    orderBy: { createdAt: 'desc' },
  });

  const totalViews = songs.reduce((sum, s) => sum + (s.views || 0), 0);
  const publishedCount = songs.filter((s) => s.status === 'PUBLISHED').length;
  const LANGS = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'] as const;
  const langCounts: Record<string, number> = {
    Tamil: 0,
    English: 0,
    Telugu: 0,
    Malayalam: 0,
    Hindi: 0,
    Kannada: 0,
    Bengali: 0,
    Marathi: 0,
    Odia: 0,
    Assamese: 0,
  };
  songs.forEach((s) => {
    const raw = (s.language || '').trim().toLowerCase();
    const matched = LANGS.find((l) => raw.includes(l.toLowerCase()));
    if (matched) langCounts[matched] += 1;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Songs Management</h1>
          <p className="text-sm text-slate-500">
            Total Songs: <strong className="text-[#06295c]">{songs.length.toLocaleString()}</strong>
            {' · '}Published: <strong className="text-emerald-700">{publishedCount.toLocaleString()}</strong>
            {' · '}Total Views: <strong className="text-amber-600">{totalViews.toLocaleString()}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AutoFixBulkSongsButton />
          <BulkThumbnailReapplyButton songs={songs} />
          <Link href="/admin/songs/upload" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-sm">
            + Upload Song
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                <th className="p-3.5">#</th>
                <th className="p-3.5">Title</th>
                <th className="p-3.5 text-center">Song Views</th>
                <th className="p-3.5">Date Posted</th>
                <th className="p-3.5 text-center">PPT</th>
                <th className="p-3.5 text-center">Chords</th>
                <th className="p-3.5">Last Viewed</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {songs.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400">
                    No songs uploaded yet.
                  </td>
                </tr>
              ) : (
                songs.map((song, idx) => (
                  <tr key={song.id} className="hover:bg-slate-50">
                    <td className="p-3.5 text-slate-700 font-bold text-xs">{songs.length - idx}</td>
                    <td className="p-3.5">
                      <Link href={`/admin/songs/${song.id}/edit`} className="group block">
                        <p className="font-bold text-[#06295c] group-hover:text-blue-700 group-hover:underline transition">
                          {song.title}
                        </p>
                        {song.tamilTitle && (
                          <p className="text-xs text-slate-500 group-hover:text-blue-600 transition">
                            {song.tamilTitle}
                          </p>
                        )}
                      </Link>
                      <p className="text-[11px] text-slate-400">{song.artist?.name || 'Christ Rhythm'}</p>
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                        {(song.views || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDateTime(song.publishedAt || song.createdAt)}
                    </td>
                    <td className="p-3.5 text-center text-xs font-semibold">
                      {song.pptUrl || song.lyrics || song.tamilLyrics || song.englishLyrics || song.tanglishLyrics ? (
                        <span className="text-emerald-700">Yes</span>
                      ) : (
                        <span className="text-slate-400">No</span>
                      )}
                    </td>
                    <td className="p-3.5 text-center text-xs font-semibold">
                      {song.chords ? (
                        <span className="text-emerald-700">Yes</span>
                      ) : (
                        <span className="text-slate-400">No</span>
                      )}
                    </td>
                    <td className="p-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(song.lastViewedAt)}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 whitespace-nowrap">
                        {song.category?.name || 'Worship'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          song.status === 'PUBLISHED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {song.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <Link href={`/admin/songs/${song.id}/edit`} className="text-amber-600 font-semibold text-xs hover:underline">
                        Edit
                      </Link>
                      <Link href={`/song/${song.slug}`} target="_blank" className="text-blue-600 font-semibold text-xs hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200 text-sm font-extrabold text-[#06295c]">
                <td className="p-4 whitespace-nowrap" colSpan={2}>
                  Total Songs: {songs.length.toLocaleString()} ({publishedCount.toLocaleString()} Published)
                </td>
                <td className="p-4 text-center text-amber-700 whitespace-nowrap">
                  {totalViews.toLocaleString()} views
                </td>
                <td className="p-4 text-xs font-bold text-slate-700 whitespace-nowrap" colSpan={7}>
                  {LANGS.map((l, i) => (
                    <span key={l}>
                      {i > 0 && <span className="mx-2 text-slate-300">|</span>}
                      <span>{l}:</span>{' '}
                      <span className="text-[#06295c] font-extrabold">{langCounts[l].toLocaleString()}</span>
                    </span>
                  ))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
