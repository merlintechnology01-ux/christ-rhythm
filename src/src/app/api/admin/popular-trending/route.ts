import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const TAG_MAP = {
  popular: 'home_popular',
  trending: 'home_trending',
  recent: 'home_recent',
  marquee: 'home_marquee',
} as const;

type ListType = keyof typeof TAG_MAP;

function parseTags(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function hasTag(tags: string[], target: string): boolean {
  const lower = target.toLowerCase();
  return tags.some((t) => t.toLowerCase() === lower);
}

export async function GET() {
  try {
    const songs = await prisma.song.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        tamilTitle: true,
        slug: true,
        language: true,
        tags: true,
        artist: { select: { name: true } },
      },
    });

    const data = songs.map((s) => {
      const tags = parseTags(s.tags);
      return {
        id: s.id,
        title: s.title,
        tamilTitle: s.tamilTitle || '',
        slug: s.slug,
        language: s.language || 'Tamil',
        artistName: s.artist?.name || 'Christ Rhythm',
        isPopular: hasTag(tags, TAG_MAP.popular),
        isTrending: hasTag(tags, TAG_MAP.trending),
        isRecent: hasTag(tags, TAG_MAP.recent),
        isMarquee: hasTag(tags, TAG_MAP.marquee),
      };
    });

    return NextResponse.json({ songs: data });
  } catch (err) {
    console.error('GET /api/admin/popular-trending error:', err);
    return NextResponse.json({ error: 'Failed to load songs' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body?.id);
    const type: ListType | null =
      body?.type === 'popular' ||
      body?.type === 'trending' ||
      body?.type === 'recent' ||
      body?.type === 'marquee'
        ? body.type
        : null;
    const enabled = Boolean(body?.enabled);

    if (!Number.isInteger(id) || id <= 0 || !type) {
      return NextResponse.json({ error: 'Invalid request parameters' }, { status: 400 });
    }

    const existing = await prisma.song.findUnique({
      where: { id },
      select: { id: true, tags: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Song not found' }, { status: 404 });
    }

    const targetTag = TAG_MAP[type];
    const tags = parseTags(existing.tags).filter(
      (t) => t.toLowerCase() !== targetTag.toLowerCase()
    );
    if (enabled) tags.push(targetTag);

    const updated = await prisma.song.update({
      where: { id },
      data: { tags: tags.join(', ') },
      select: { id: true, tags: true },
    });

    const updatedTags = parseTags(updated.tags);
    return NextResponse.json({
      ok: true,
      id: updated.id,
      isPopular: hasTag(updatedTags, TAG_MAP.popular),
      isTrending: hasTag(updatedTags, TAG_MAP.trending),
      isRecent: hasTag(updatedTags, TAG_MAP.recent),
      isMarquee: hasTag(updatedTags, TAG_MAP.marquee),
    });
  } catch (err) {
    console.error('POST /api/admin/popular-trending error:', err);
    return NextResponse.json({ error: 'Failed to update song' }, { status: 500 });
  }
}
