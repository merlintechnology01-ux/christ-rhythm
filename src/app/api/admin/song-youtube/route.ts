import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { extractYouTubeVideoId } from '@/lib/youtube';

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
    const rawUrl = typeof body?.youtubeUrl === 'string' ? body.youtubeUrl.trim() : '';

    if (!Number.isInteger(songId) || songId <= 0) {
      return NextResponse.json({ error: 'Invalid songId.' }, { status: 400 });
    }

    let videoId: string | null = null;
    if (rawUrl.length > 0) {
      if (/^[A-Za-z0-9_-]{11}$/.test(rawUrl)) {
        videoId = rawUrl;
      } else {
        videoId = extractYouTubeVideoId([rawUrl]);
      }
      if (!videoId) {
        return NextResponse.json(
          { error: 'Please enter a valid YouTube URL or 11-character video ID.' },
          { status: 400 }
        );
      }
    }

    const song = await prisma.song.findUnique({
      where: { id: songId },
      select: { id: true, tags: true },
    });

    if (!song) {
      return NextResponse.json({ error: 'Song not found.' }, { status: 404 });
    }

    const kept = (song.tags || '')
      .split(',')
      .map((t) => t.trim())
      .filter((t) => Boolean(t) && !/^yt:[A-Za-z0-9_-]{11}$/i.test(t));

    if (videoId) {
      kept.push('yt:' + videoId);
    }

    const nextTags = kept.join(', ');
    await prisma.song.update({
      where: { id: songId },
      data: { tags: nextTags || null },
    });

    return NextResponse.json({ ok: true, id: songId, youtubeId: videoId });
  } catch (err) {
    console.error('song-youtube POST error:', err);
    return NextResponse.json(
      { error: 'Could not update YouTube link.' },
      { status: 500 }
    );
  }
}
