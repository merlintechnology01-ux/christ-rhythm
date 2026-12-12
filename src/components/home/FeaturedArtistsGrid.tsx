import Link from 'next/link';

interface ArtistItem {
  id: number | string;
  name: string;
  slug: string;
}

const BADGE_COLORS = [
  'bg-[#7e22ce]',
  'bg-[#6d28d9]',
  'bg-[#3730a3]',
  'bg-[#115e59]',
  'bg-[#78350f]',
  'bg-[#1e3a8a]',
  'bg-[#0f766e]',
];

function getInitial(name: string): string {
  const clean = (name || 'A').trim();
  return clean.charAt(0).toUpperCase();
}

export default function FeaturedArtistsGrid({ artists }: { artists: ArtistItem[] }) {
  if (!artists || artists.length === 0) return null;

  return (
    <section className="w-full bg-[#0f1115] border-t border-slate-800/70 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#f5ad42]">
              Singers &amp; Composers
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Top artists
            </h2>
            <svg className="mt-1.5 h-2 w-12 text-[#f5ad42]" viewBox="0 0 48 8" fill="none">
              <path
                d="M1 4c3-4 6 4 9 0s6 4 9 0 6 4 9 0 6 4 9 0 6 4 9 0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <Link
            href="/artists"
            className="text-xs sm:text-sm font-bold text-slate-300 hover:text-[#f5ad42] underline underline-offset-4 transition whitespace-nowrap"
          >
            All artists
          </Link>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {artists.map((artist, idx) => {
            const color = BADGE_COLORS[idx % BADGE_COLORS.length];
            return (
              <Link
                key={artist.id}
                href={`/artists/${artist.slug}`}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#171a21] border border-slate-800 hover:border-[#f5ad42]/80 pl-1.5 pr-4 py-1.5 text-xs sm:text-sm font-bold text-white transition"
              >
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold text-white shrink-0 ${color}`}
                >
                  {getInitial(artist.name)}
                </span>
                <span className="whitespace-nowrap">{artist.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
