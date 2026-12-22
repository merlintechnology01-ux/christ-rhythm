import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const ALLOWED_TAGS = new Set([
  'home_marquee',
  'home_popular',
  'home_trending',
  'home_recent',
]);

async function requireAdmin() {
  const authModule = await import('next-auth');
  const authOptionsModule = await import('@/lib/auth').catch(() => null);
  const session =
    authOptionsModule && 'authOptions' in authOptionsModule
      ? await authModule.getServerSession(
          authOptionsModule.authOptions as never
        )
      : await authModule.getServerSession();
  const role = (session as { user?: { role?: string } } | null)?.user?.role;
  return Boolean(session && role === 'ADMIN');
}

export async function POST(req: NextRequest) {
  try {
    const ok = await requireAdmin();
    if (!ok) {
      return NextResponse.json(
        { error: 'Admin access required.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const songId = Number(body?.songId);
    const tag = typeof body?.tag === 'string' ? body.tag.trim() : '';
    const enabled = Boolean(body?.enabled);

    if (!Number.isInteger(songId) || songId <= 0 || !ALLOWED_TAGS.has(tag)) {
      return NextResponse.json(
        { error: 'Invalid songId or homepage tag.' },
        { status: 400 }
      );
    }

    const song = await prisma.song.findUnique({
      where: { id: songId },
      select: { id: true, tags: true },
    });

    if (!song) {
      return NextResponse.json({ error: 'Song not found.' }, { status: 404 });
    }

    const parts = (song.tags || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const nextSet = new Set(parts);
    if (enabled) {
      nextSet.add(tag);
    } else {
      nextSet.delete(tag);
    }

    const nextTags = Array.from(nextSet).join(', ');
    const updated = await prisma.song.update({
      where: { id: songId },
      data: { tags: nextTags || null },
      select: { id: true, tags: true },
    });

    return NextResponse.json({ ok: true, id: updated.id, tags: updated.tags });
  } catch (err) {
    console.error('Homepage tags POST error:', err);
    return NextResponse.json(
      { error: 'Could not update homepage tag.' },
      { status: 500 }
    );
  }
}
