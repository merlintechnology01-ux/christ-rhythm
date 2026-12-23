import { prisma } from '@/lib/prisma';
import ChurchWorshipModeClient, { type WorshipSongItem } from '@/components/worship/ChurchWorshipModeClient';

export const dynamic = 'force-dynamic';

function hasWorshipTag(tags: string | null): boolean {
  if (!tags) return false;
  return tags
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .includes('worship_featured');
}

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
        tags: true,
        lyrics: true,
        chords: true,
        artist: { select: { name: true } },
      },
    });

    dbSongs.sort((a, b) => Number(hasWorshipTag(b.tags)) - Number(hasWorshipTag(a.tags)));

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
