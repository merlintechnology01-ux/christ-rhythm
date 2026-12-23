import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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

type MatchBy = 'title' | 'lyrics' | 'both';
type KeepStrategy = 'oldest' | 'highest_views';

interface SongRow {
  id: number;
  title: string;
  slug: string;
  language: string;
  status: string;
  views: number;
  lyrics: string;
  createdAt: Date;
  artist: { name: string } | null;
}

function normalizeTitle(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/\(\s*\d+\s*\)\s*$/g, '')
    .replace(/[\s\-–—_.,:;!?'"`~…|\/\\]+/g, ' ')
    .trim();
}

function normalizeLyricsFingerprint(raw: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/[\s\-–—_.,:;!?'"`~…|\/\\()\[\]{}\d]+/g, '')
    .trim();
  return cleaned.slice(0, 180);
}

function pickKeeper(songs: SongRow[], strategy: KeepStrategy): SongRow[] {
  return [...songs].sort((a, b) => {
    const aPub = a.status === 'PUBLISHED' ? 1 : 0;
    const bPub = b.status === 'PUBLISHED' ? 1 : 0;
    if (aPub !== bPub) return bPub - aPub;

    if (strategy === 'highest_views') {
      if (a.views !== b.views) return b.views - a.views;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }

    // Default: keep oldest original song, tie-break by highest views
    const timeDiff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (timeDiff !== 0) return timeDiff;
    return b.views - a.views;
  });
}

function buildDuplicateGroups(
  songs: SongRow[],
  matchBy: MatchBy,
  keepStrategy: KeepStrategy
) {
  const parent = new Map<number, number>();
  const find = (x: number): number => {
    let cur = x;
    while (parent.get(cur) !== cur) {
      cur = parent.get(cur)!;
    }
    let node = x;
    while (node !== cur) {
      const next = parent.get(node)!;
      parent.set(node, cur);
      node = next;
    }
    return cur;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  for (const s of songs) parent.set(s.id, s.id);

  const byTitle = new Map<string, number>();
  const byLyrics = new Map<string, number>();

  for (const s of songs) {
    const langKey = (s.language || 'Unknown').toLowerCase().trim();

    if (matchBy === 'title' || matchBy === 'both') {
      const normTitle = normalizeTitle(s.title);
      if (normTitle.length >= 2) {
        const key = `${langKey}::${normTitle}`;
        if (byTitle.has(key)) {
          union(byTitle.get(key)!, s.id);
        } else {
          byTitle.set(key, s.id);
        }
      }
    }

    if (matchBy === 'lyrics' || matchBy === 'both') {
      const fp = normalizeLyricsFingerprint(s.lyrics);
      if (fp.length >= 25) {
        const key = `${langKey}::${fp}`;
        if (byLyrics.has(key)) {
          union(byLyrics.get(key)!, s.id);
        } else {
          byLyrics.set(key, s.id);
        }
      }
    }
  }

  const buckets = new Map<number, SongRow[]>();
  for (const s of songs) {
    const root = find(s.id);
    if (!buckets.has(root)) buckets.set(root, []);
    buckets.get(root)!.push(s);
  }

  const groups = [];
  let totalDuplicatesToRemove = 0;

  for (const bucket of buckets.values()) {
    if (bucket.length < 2) continue;
    const sorted = pickKeeper(bucket, keepStrategy);
    const keep = sorted[0];
    const duplicates = sorted.slice(1);
    totalDuplicatesToRemove += duplicates.length;

    const reasonTitle =
      normalizeTitle(keep.title) === normalizeTitle(duplicates[0].title);
    const reasonLyrics =
      normalizeLyricsFingerprint(keep.lyrics) ===
        normalizeLyricsFingerprint(duplicates[0].lyrics) &&
      normalizeLyricsFingerprint(keep.lyrics).length >= 25;

    let matchReason = 'Similar';
    if (reasonTitle && reasonLyrics) matchReason = 'Same Title & Lyrics';
    else if (reasonTitle) matchReason = 'Same Title';
    else if (reasonLyrics) matchReason = 'Same Lyrics';

    groups.push({
      groupKey: String(keep.id),
      language: keep.language,
      matchReason,
      keep: {
        id: keep.id,
        title: keep.title,
        slug: keep.slug,
        language: keep.language,
        status: keep.status,
        views: keep.views,
        artistName: keep.artist?.name || null,
        createdAt: keep.createdAt,
      },
      duplicates: duplicates.map((d) => ({
        id: d.id,
        title: d.title,
        slug: d.slug,
        language: d.language,
        status: d.status,
        views: d.views,
        artistName: d.artist?.name || null,
        createdAt: d.createdAt,
      })),
    });
  }

  groups.sort((a, b) => b.duplicates.length - a.duplicates.length);

  return {
    totalSongs: songs.length,
    duplicateGroups: groups.length,
    totalDuplicatesToRemove,
    groups,
  };
}

export async function GET(req: NextRequest) {
  try {
    const ok = await requireAdmin();
    if (!ok) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const language = (searchParams.get('language') || '').trim();
    const rawMatch = (searchParams.get('matchBy') || 'both').trim();
    const rawKeep = (searchParams.get('keepStrategy') || 'oldest').trim();

    const matchBy: MatchBy =
      rawMatch === 'title' || rawMatch === 'lyrics' ? rawMatch : 'both';
    const keepStrategy: KeepStrategy =
      rawKeep === 'highest_views' ? 'highest_views' : 'oldest';

    const songs = await prisma.song.findMany({
      where: language && language !== 'ALL' ? { language } : undefined,
      select: {
        id: true,
        title: true,
        slug: true,
        language: true,
        status: true,
        views: true,
        lyrics: true,
        createdAt: true,
        artist: { select: { name: true } },
      },
    });

    const result = buildDuplicateGroups(songs, matchBy, keepStrategy);
    return NextResponse.json(result);
  } catch (err) {
    console.error('duplicates GET error:', err);
    return NextResponse.json(
      { error: 'Could not scan duplicate songs.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const ok = await requireAdmin();
    if (!ok) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const mode = String(body?.mode || 'delete_ids');

    let idsToDelete: number[] = [];

    if (mode === 'auto_clean_all') {
      const language = String(body?.language || '').trim();
      const rawMatch = String(body?.matchBy || 'both').trim();
      const rawKeep = String(body?.keepStrategy || 'oldest').trim();

      const matchBy: MatchBy =
        rawMatch === 'title' || rawMatch === 'lyrics' ? rawMatch : 'both';
      const keepStrategy: KeepStrategy =
        rawKeep === 'highest_views' ? 'highest_views' : 'oldest';

      const songs = await prisma.song.findMany({
        where: language && language !== 'ALL' ? { language } : undefined,
        select: {
          id: true,
          title: true,
          slug: true,
          language: true,
          status: true,
          views: true,
          lyrics: true,
          createdAt: true,
          artist: { select: { name: true } },
        },
      });

      const scan = buildDuplicateGroups(songs, matchBy, keepStrategy);
      idsToDelete = scan.groups.flatMap((g) => g.duplicates.map((d) => d.id));
    } else {
      const rawIds = Array.isArray(body?.ids) ? body.ids : [];
      idsToDelete = Array.from(
        new Set(
          rawIds
            .map((v: unknown) => Number(v))
            .filter((n: number) => Number.isInteger(n) && n > 0)
        )
      );
    }

    if (idsToDelete.length === 0) {
      return NextResponse.json({ ok: true, deletedCount: 0 });
    }

    // Remove dependent view/favorite logs first to prevent foreign-key errors
    await prisma.favorite
      .deleteMany({ where: { songId: { in: idsToDelete } } })
      .catch(() => null);
    await prisma.view
      .deleteMany({ where: { songId: { in: idsToDelete } } })
      .catch(() => null);

    const deleted = await prisma.song.deleteMany({
      where: { id: { in: idsToDelete } },
    });

    return NextResponse.json({
      ok: true,
      deletedCount: deleted.count,
      deletedIds: idsToDelete,
    });
  } catch (err) {
    console.error('duplicates POST error:', err);
    return NextResponse.json(
      { error: 'Could not delete duplicate songs.' },
      { status: 500 }
    );
  }
}
