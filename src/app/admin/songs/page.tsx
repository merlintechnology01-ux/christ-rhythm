import { prisma } from '@/lib/prisma';
import AdminSongsClient, { AdminSongRow } from '@/components/admin/AdminSongsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSongsPage() {
  const songs = await prisma.song.findMany({
    include: { artist: true, category: true },
    orderBy: { createdAt: 'desc' },
  });

  const rows: AdminSongRow[] = songs.map((song) => {
    const s = song as any;
    const posted = s.publishedAt || s.createdAt;
    return {
      id: song.id,
      title: song.title,
      tamilTitle: song.tamilTitle || '',
      slug: song.slug,
      language: song.language || 'Tamil',
      artistName: song.artist?.name || 'Christ Rhythm',
      categoryName: song.category?.name || 'Worship',
      status: song.status,
      views: song.views || 0,
      hasPpt: Boolean(s.pptUrl || s.lyrics || s.tamilLyrics || s.englishLyrics || s.tanglishLyrics),
      hasChords: Boolean(s.chords),
      datePosted: posted ? new Date(posted).toISOString() : '',
    };
  });

  return <AdminSongsClient songs={rows} rawSongs={songs} />;
}
