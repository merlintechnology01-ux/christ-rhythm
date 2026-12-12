import { prisma } from '@/lib/prisma';
import PptPresenterClient from '@/components/presenter/PptPresenterClient';

export const dynamic = 'force-dynamic';

export default async function PptPresenterPage() {
  let songs: Array<{ id: number; title: string; tamilTitle: string | null; lyrics: string }> = [];
  try {
    songs = await prisma.song.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { id: 'desc' },
      take: 150,
      select: { id: true, title: true, tamilTitle: true, lyrics: true },
    });
  } catch (err) {
    console.error('PptPresenterPage DB warning:', err);
  }
  return <PptPresenterClient songs={songs} />;
}
