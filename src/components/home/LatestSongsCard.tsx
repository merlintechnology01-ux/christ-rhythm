import Link from 'next/link';

export default function LatestSongsCard({ songs }: { songs: any[] }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-extrabold text-[#06295c]">♫ Latest Songs</h3>
        <Link href="/songs" className="text-xs font-bold text-blue-600 hover:underline">
          View All &rarr;
        </Link>
      </div>

      {songs.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">
          Songs will appear here once published from the Admin Portal.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {songs.map((song) => (
            <Link
              key={song.id}
              href={`/song/${song.slug}`}
              className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 rounded-xl px-2 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-sky-600 to-[#06295c] text-[#f8c146] flex items-center justify-center font-bold shrink-0">
                  ♫
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#06295c] truncate">{song.title}</p>
                  <p className="text-xs text-slate-500 truncate">{song.artist?.name || 'Christ Rhythm'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-7 h-7 rounded-full bg-slate-100 text-[#06295c] flex items-center justify-center text-xs">
                  ▶
                </span>
                <span className="text-xs text-slate-400 font-medium">{song.duration || '4:30'}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
