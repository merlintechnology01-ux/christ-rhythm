import { prisma } from '@/lib/prisma';
import { extractYouTubeVideoId } from '@/lib/youtube';
import YouTubePlayerClient, { type YouTubeSongItem } from '@/components/youtube/YouTubePlayerClient';

export const dynamic = 'force-dynamic';

export default async function YouTubePlayerPage() {
  let songs: YouTubeSongItem[] = [];

  try {
    const dbSongs = await prisma.song.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        tamilTitle: true,
        slug: true,
        language: true,
        tags: true,
        description: true,
        lyrics: true,
        artist: { select: { name: true } },
      },
    });

    songs = dbSongs.map((s) => ({
      id: s.id,
      title: s.title,
      tamilTitle: s.tamilTitle || null,
      slug: s.slug,
      language: s.language || 'Tamil',
      artistName: s.artist?.name || 'Christ Rhythm',
      youtubeId: extractYouTubeVideoId([s.tags, s.description, s.lyrics]),
    }));
  } catch (err) {
    console.error('YouTubePlayerPage DB warning:', err);
  }

  return (
    <main className="cr-page min-h-screen">
      <YouTubePlayerClient songs={songs} />
    </main>
  );
}
