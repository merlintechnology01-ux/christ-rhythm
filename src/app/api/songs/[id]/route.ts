import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const clean = (v?: string | null) =>
  v ? v.replace(/<br\s*\/?>/gi, '\n').replace(/\\n/g, '\n') : null;

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const b = await req.json();
    const primaryLyrics =
      clean(b.lyrics) ||
      clean(b.tamilLyrics) ||
      clean(b.englishLyrics) ||
      clean(b.tanglishLyrics) ||
      clean(b.tamilTanglishLyrics) ||
      clean(b.tamilEnglishLyrics) ||
      '';

    let categoryId: number | null = null;
    if (b.category) {
      const catSlug = String(b.category).toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
      const cat = await prisma.category.upsert({
        where: { slug: catSlug },
        update: {},
        create: { name: String(b.category), slug: catSlug },
      });
      categoryId = cat.id;
    }

    let artistId: number | null = null;
    if (b.artistName) {
      const artSlug = String(b.artistName).toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
      const art = await prisma.artist.upsert({
        where: { slug: artSlug },
        update: {},
        create: { name: String(b.artistName), slug: artSlug },
      });
      artistId = art.id;
    }

    const actor = session.user?.name || session.user?.email || 'Admin';
    const status = b.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';

    const updated = await prisma.song.update({
      where: { id: parseInt(id, 10) },
      data: {
        title: b.title,
        tamilTitle: b.tamilTitle || null,
        slug: b.slug || undefined,
        lyrics: primaryLyrics || undefined,
        tamilLyrics: clean(b.tamilLyrics),
        tanglishLyrics: clean(b.tanglishLyrics),
        tamilTanglishLyrics: clean(b.tamilTanglishLyrics),
        tamilEnglishLyrics: clean(b.tamilEnglishLyrics),
        englishLyrics: clean(b.englishLyrics),
        languageTypes: b.languageTypes || null,
        tags: b.tags || null,
        thumbnail: b.thumbnail || null,
        pptUrl: b.pptUrl || null,
        presenterUrl: b.presenterUrl || null,
        seoTitle: b.seoTitle || null,
        seoDescription: b.seoDescription || null,
        seoKeywords: b.seoKeywords || null,
        categoryId,
        artistId,
        status,
        section: b.section || 'Recent',
        publishedAt: status === 'PUBLISHED' ? new Date() : undefined,
        ...(typeof b.views === 'number' && Number.isFinite(b.views) && b.views >= 0
          ? { views: Math.floor(b.views) }
          : {}),
        lastModifiedBy: actor,
      },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    console.error('Update song error:', err);
    return NextResponse.json({ error: 'Failed to update song' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  await prisma.song.delete({ where: { id: parseInt(id, 10) } });
  return NextResponse.json({ deleted: true });
}
