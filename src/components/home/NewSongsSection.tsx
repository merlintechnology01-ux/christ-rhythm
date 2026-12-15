import HomePopularTrendingRows from '@/components/home/HomePopularTrendingRows';

interface SongItem {
  id: number;
  title: string;
  tamilTitle?: string | null;
  slug: string;
  lyrics: string;
  artist?: { name: string } | null;
}

export default function NewSongsSection({ songs }: { songs: SongItem[] }) {
  if (!songs || songs.length === 0) return null;

  return (
    <section className="w-full py-5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <HomePopularTrendingRows fallbackSongs={songs} />
      </div>
    </section>
  );
}
