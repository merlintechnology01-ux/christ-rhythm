import Link from 'next/link';

interface SongCardProps {
  song: {
    id: number;
    title: string;
    slug: string;
    views: number;
    category?: { name: string; slug: string } | null;
    artist?: { name: string; slug: string } | null;
  };
}

export default function SongCard({ song }: SongCardProps) {
  return (
    <Link
      href={`/song/${song.slug}`}
      className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition border border-slate-200 flex flex-col justify-between group"
    >
      <div>
        <div className="flex justify-between items-start mb-2">
          <span className="text-xs font-semibold bg-amber-100 text-[#06295c] px-2.5 py-1 rounded-full">
            {song.category?.name || 'Worship'}
          </span>
          <span className="text-xs text-slate-400">{song.views} views</span>
        </div>
        <h3 className="text-lg font-bold text-[#06295c] group-hover:text-blue-700 transition mb-1">
          {song.title}
        </h3>
        <p className="text-sm text-slate-600">
          {song.artist?.name || 'Unknown Artist'}
        </p>
      </div>
      <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-semibold text-blue-600">
        <span>View Full Lyrics</span>
        <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
      </div>
    </Link>
  );
}