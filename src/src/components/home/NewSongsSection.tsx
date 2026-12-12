import Link from 'next/link';

interface SongItem {
  id: number;
  title: string;
  tamilTitle?: string | null;
  slug: string;
  lyrics: string;
}

const THUMB_GRADIENTS = [
  'bg-gradient-to-br from-amber-200 via-yellow-100 to-lime-100 text-slate-900',
  'bg-gradient-to-br from-rose-200 via-orange-100 to-amber-100 text-slate-900',
  'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100 text-slate-900',
  'bg-gradient-to-br from-emerald-200 via-teal-100 to-green-100 text-slate-900',
  'bg-gradient-to-br from-violet-200 via-purple-100 to-pink-100 text-slate-900',
  'bg-gradient-to-br from-cyan-200 via-sky-100 to-emerald-100 text-slate-900',
];

function getFirstLines(text: string, maxLines = 4): string {
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join('\n');
}

function getPreviewLine(song: SongItem): string {
  const src = (song.tamilTitle || song.lyrics || song.title || '').replace(/\s+/g, ' ').trim();
  return src.length > 52 ? `${src.slice(0, 52)}...` : src;
}

export default function NewSongsSection({ songs }: { songs: SongItem[] }) {
  if (!songs || songs.length === 0) return null;

  return (
    <section className="bg-[#0d1117] text-white py-8 px-4 sm:px-6 lg:px-8 border-t border-slate-800/60">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-6 w-1 rounded-full bg-sky-400" />
            <h2 className="text-2xl font-extrabold tracking-tight">
              <span className="text-white">New </span>
              <span className="text-sky-400">Songs</span>
            </h2>
          </div>
          <Link
            href="/songs"
            className="text-xs font-bold text-sky-400 hover:text-sky-300 transition whitespace-nowrap"
          >
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {songs.map((song, idx) => {
            const thumbTheme = THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length];
            const thumbLines = getFirstLines(song.tamilTitle || song.lyrics || song.title, 4);
            return (
              <Link
                key={song.id}
                href={`/song/${song.slug}`}
                className="group flex items-center gap-4 rounded-2xl bg-[#161b22] border border-slate-800 hover:border-sky-500/60 p-3.5 transition"
              >
                {/* Square lyric thumbnail */}
                <div
                  className={`w-24 h-24 rounded-xl shrink-0 p-2 flex items-center justify-center text-center shadow-sm overflow-hidden ${thumbTheme}`}
                >
                  <p className="text-[10px] font-extrabold leading-tight whitespace-pre-line line-clamp-5">
                    {thumbLines}
                  </p>
                </div>

                {/* Title + snippet */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <h3 className="text-base font-extrabold text-white group-hover:text-sky-300 transition truncate">
                    {song.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-sky-400/90 truncate">
                    {getPreviewLine(song)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
