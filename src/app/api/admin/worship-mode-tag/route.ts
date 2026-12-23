import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const WORSHIP_TAG = 'worship_featured';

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
    const enabled = Boolean(body?.enabled);

    if (!Number.isInteger(songId) || songId <= 0) {
      return NextResponse.json({ error: 'Invalid songId.' }, { status: 400 });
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
      nextSet.add(WORSHIP_TAG);
    } else {
      nextSet.delete(WORSHIP_TAG);
    }

    const nextTags = Array.from(nextSet).join(', ');
    await prisma.song.update({
      where: { id: songId },
      data: { tags: nextTags || null },
    });

    return NextResponse.json({ ok: true, id: songId, featured: enabled });
  } catch (err) {
    console.error('worship-mode-tag POST error:', err);
    return NextResponse.json(
      { error: 'Could not update Worship Mode status.' },
      { status: 500 }
    );
  }
}
