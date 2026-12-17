import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const clean = (v?: string | null) =>
  v ? v.replace(/<br\s*\/?>/gi, '\n').replace(/\\n/g, '\n') : null;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim();
    const lang = searchParams.get('language')?.trim();
    const songs = await prisma.song.findMany({
      where: {
        status: 'PUBLISHED',
        ...(lang && lang.toLowerCase() !== 'all'
          ? { language: { equals: lang, mode: 'insensitive' } }
          : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { tamilTitle: { contains: q, mode: 'insensitive' } },
                { lyrics: { contains: q, mode: 'insensitive' } },
                { tamilLyrics: { contains: q, mode: 'insensitive' } },
                { tanglishLyrics: { contains: q, mode: 'insensitive' } },
                { englishLyrics: { contains: q, mode: 'insensitive' } },
                { tags: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { artist: true, category: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json(songs, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch songs' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const b = await req.json();
    const primaryLyrics =
      clean(b.lyrics) ||
      clean(b.tamilLyrics) ||
      clean(b.englishLyrics) ||
      clean(b.tanglishLyrics) ||
      clean(b.tamilTanglishLyrics) ||
      clean(b.tamilEnglishLyrics) ||
      '';

    if (!b.title || !primaryLyrics) {
      return NextResponse.json({ error: 'Song Title and at least one lyrics box are required' }, { status: 400 });
    }

    const baseSlug = (b.slug || b.title)
      .toLowerCase()
      .replace(/[^\w -]+/g, '')
      .trim()
      .replace(/ +/g, '-');
    const slug = b.slug ? baseSlug : `${baseSlug || 'song'}-${Date.now().toString().slice(-4)}`;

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

    const song = await prisma.song.create({
      data: {
        title: b.title,
        tamilTitle: b.tamilTitle || null,
        slug,
        lyrics: primaryLyrics,
        tamilLyrics: clean(b.tamilLyrics),
        tanglishLyrics: clean(b.tanglishLyrics),
        tamilTanglishLyrics: clean(b.tamilTanglishLyrics),
        tamilEnglishLyrics: clean(b.tamilEnglishLyrics),
        englishLyrics: clean(b.englishLyrics),
        languageTypes: b.languageTypes || null,
        chords: b.chords || null,
        tags: b.tags || null,
        thumbnail: b.thumbnail || null,
        pptUrl: b.pptUrl || null,
        presenterUrl: b.presenterUrl || null,
        seoTitle: b.seoTitle || null,
        seoDescription: b.seoDescription || null,
        seoKeywords: b.seoKeywords || null,
        language: b.language || 'Tamil',
        categoryId,
        artistId,
        status,
        section: b.section || 'Recent',
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        views:
          typeof b.views === 'number' && Number.isFinite(b.views) && b.views >= 0
            ? Math.floor(b.views)
            : 0,
        uploadedBy: actor,
        lastModifiedBy: actor,
      },
    });

    return NextResponse.json(song, { status: 201 });
  } catch (error) {
    console.error('Song create error:', error);
    return NextResponse.json({ error: 'Failed to create song' }, { status: 500 });
  }
}
