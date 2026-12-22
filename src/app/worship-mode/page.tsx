import { prisma } from '@/lib/prisma';
import ChurchWorshipModeClient, { type WorshipSongItem } from '@/components/worship/ChurchWorshipModeClient';

export const dynamic = 'force-dynamic';

export default async function WorshipModePage() {
  let songs: WorshipSongItem[] = [];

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
        lyrics: true,
        chords: true,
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
      lyrics: s.lyrics || '',
      chords: s.chords || null,
    }));
  } catch (err) {
    console.error('WorshipModePage DB warning:', err);
  }

  return <ChurchWorshipModeClient songs={songs} />;
}
