import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { songs } = await req.json();
    if (!Array.isArray(songs) || songs.length === 0) {
      return NextResponse.json({ error: 'Provide a non-empty array of songs' }, { status: 400 });
    }

    let imported = 0;
    for (let i = 0; i < songs.length; i++) {
      const s = songs[i];
      if (!s.title || !s.lyrics) continue;

      const baseSlug = String(s.title).toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
      const slug = `${baseSlug || 'song'}-${Date.now().toString().slice(-4)}-${i}`;

      let categoryId: number | null = null;
      if (s.category) {
        const catSlug = String(s.category).toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
        const cat = await prisma.category.upsert({
          where: { slug: catSlug },
          update: {},
          create: { name: String(s.category), slug: catSlug },
        });
        categoryId = cat.id;
      }

      await prisma.song.create({
        data: {
          title: String(s.title),
          tamilTitle: s.tamilTitle ? String(s.tamilTitle) : null,
          slug,
          lyrics: String(s.lyrics),
          chords: s.chords ? String(s.chords) : null,
          tags: s.tags ? String(s.tags) : null,
          duration: s.duration ? String(s.duration) : '4:30',
          language: s.language ? String(s.language) : 'Tamil',
          categoryId,
          status: s.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
        },
      });
      imported++;
    }

    return NextResponse.json({ imported }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Bulk import failed' }, { status: 500 });
  }
}
