import Link from 'next/link';
import LanguageSongRows from '@/components/home/LanguageSongRows';

interface SongItem {
  id: number;
  title: string;
  tamilTitle?: string | null;
  slug: string;
  lyrics: string;
  artist?: { name: string } | null;
}

const THUMB_STYLES = [
  { bg: 'linear-gradient(135deg, #d97706 0%, #f59e0b 55%, #b45309 100%)', text: '#ffffff', border: 'rgba(245,158,11,0.55)' },
  { bg: 'linear-gradient(135deg, #be123c 0%, #e11d48 55%, #881337 100%)', text: '#ffffff', border: 'rgba(244,63,94,0.55)' },
  { bg: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #1e3a8a 100%)', text: '#ffffff', border: 'rgba(59,130,246,0.55)' },
  { bg: 'linear-gradient(135deg, #047857 0%, #059669 55%, #065f46 100%)', text: '#ffffff', border: 'rgba(16,185,129,0.55)' },
  { bg: 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 55%, #4c1d95 100%)', text: '#ffffff', border: 'rgba(139,92,246,0.55)' },
  { bg: 'linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #115e59 100%)', text: '#ffffff', border: 'rgba(20,184,166,0.55)' },
];

function getFirstLines(text: string, maxLines = 4): string {
  return (text || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join('\n');
}

export default function NewSongsSection({ songs }: { songs: SongItem[] }) {
  if (!songs || songs.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#f5ad42]">
              Latest Uploads
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              New Songs
            </h2>
          </div>
          <Link
            href="/songs"
            className="text-xs font-bold text-blue-600 hover:underline whitespace-nowrap"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {songs.map((song, idx) => {
            const thumb = THUMB_STYLES[idx % THUMB_STYLES.length];
            const thumbLines = getFirstLines(song.tamilTitle || song.lyrics || song.title, 4);

            return (
              <Link
                key={song.id}
                href={`/song/${song.slug}`}
                className="group flex items-center gap-4 rounded-2xl bg-[#161b22] border border-slate-800 hover:border-[#f5ad42] p-3.5 shadow-sm transition"
              >
                <div
                  data-keep-dark="true"
                  className="w-24 h-24 rounded-xl shrink-0 p-2 flex items-center justify-center text-center shadow-md overflow-hidden"
                  style={{
                    background: thumb.bg,
                    border: `1px solid ${thumb.border}`,
                    color: thumb.text,
                  }}
                >
                  <p
                    className="text-[10px] font-extrabold leading-snug whitespace-pre-line line-clamp-5"
                    style={{ color: thumb.text }}
                  >
                    {thumbLines}
                  </p>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-sm font-extrabold text-white group-hover:text-[#f5ad42] line-clamp-1 transition">
                    {song.title}
                  </h3>
                  {song.tamilTitle && (
                    <p className="text-xs font-semibold text-slate-300 line-clamp-1">
                      {song.tamilTitle}
                    </p>
                  )}
                  <p className="text-[11px] font-medium text-slate-400 line-clamp-1">
                    {song.artist?.name || 'Christ Rhythm'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Blinkit-style 4-song rows per language with "see all" */}
      <LanguageSongRows />
    </section>
  );
}
