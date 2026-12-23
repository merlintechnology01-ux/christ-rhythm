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
type KeepStrategy = 'highest_views' | 'oldest';

interface SongRow {
  id: number;
  title: string;
  tamilTitle: string | null;
  slug: string;
  language: string;
  status: string;
  views: number;
  lyrics: string;
  tamilLyrics: string | null;
  tanglishLyrics: string | null;
  englishLyrics: string | null;
  chords: string | null;
  tags: string | null;
  createdAt: Date;
  artist: { name: string } | null;
}

const SONG_SELECT = {
  id: true,
  title: true,
  tamilTitle: true,
  slug: true,
  language: true,
  status: true,
  views: true,
  lyrics: true,
  tamilLyrics: true,
  tanglishLyrics: true,
  englishLyrics: true,
  chords: true,
  tags: true,
  createdAt: true,
  artist: { select: { name: true } },
};

function normalizeTitle(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/\(\s*\d+\s*\)\s*$/g, '')
    .replace(/[\s\-–—_.,:;!?'"`~…।|\/\\]+/g, ' ')
    .trim();
}

function normalizeLyricsFingerprint(raw: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/[\s\-–—_.,:;!?'"`~…।|\/\\()\[\]{}\d]+/g, '')
    .trim();
  return cleaned.slice(0, 180);
}

function pickKeeper(songs: SongRow[], strategy: KeepStrategy): SongRow[] {
  return [...songs].sort((a, b) => {
    const aPub = a.status === 'PUBLISHED' ? 1 : 0;
    const bPub = b.status === 'PUBLISHED' ? 1 : 0;
    if (aPub !== bPub) return bPub - aPub;

    if (strategy === 'highest_views') {
      // Keep the highest-views song; delete the lower-views duplicate!
      if (a.views !== b.views) return b.views - a.views;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }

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
    while (parent.get(cur) !== cur) cur = parent.get(cur)!;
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
      const nt = normalizeTitle(s.title);
      if (nt.length >= 2) {
        const key = `${langKey}::${nt}`;
        if (byTitle.has(key)) union(byTitle.get(key)!, s.id);
        else byTitle.set(key, s.id);
      }
    }
    if (matchBy === 'lyrics' || matchBy === 'both') {
      const fp = normalizeLyricsFingerprint(s.lyrics);
      if (fp.length >= 25) {
        const key = `${langKey}::${fp}`;
        if (byLyrics.has(key)) union(byLyrics.get(key)!, s.id);
        else byLyrics.set(key, s.id);
      }
    }
  }

  const buckets = new Map<number, SongRow[]>();
  for (const s of songs) {
    const root = find(s.id);
    if (!buckets.has(root)) buckets.set(root, []);
    buckets.get(root)!.push(s);
  }

  const rawGroups: { keep: SongRow; duplicates: SongRow[]; matchReason: string }[] = [];
  let totalDuplicatesToRemove = 0;

  for (const bucket of Array.from(buckets.values())) {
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

    rawGroups.push({ keep, duplicates, matchReason });
  }

  rawGroups.sort((a, b) => b.duplicates.length - a.duplicates.length);

  return {
    totalSongs: songs.length,
    duplicateGroups: rawGroups.length,
    totalDuplicatesToRemove,
    rawGroups,
    groups: rawGroups.map((g) => ({
      groupKey: String(g.keep.id),
      language: g.keep.language,
      matchReason: g.matchReason,
      keep: {
        id: g.keep.id,
        title: g.keep.title,
        slug: g.keep.slug,
        language: g.keep.language,
        status: g.keep.status,
        views: g.keep.views,
        artistName: g.keep.artist?.name || null,
        createdAt: g.keep.createdAt,
      },
      duplicates: g.duplicates.map((d) => ({
        id: d.id,
        title: d.title,
        slug: d.slug,
        language: d.language,
        status: d.status,
        views: d.views,
        artistName: d.artist?.name || null,
        createdAt: d.createdAt,
      })),
    })),
  };
}

function mergeTags(a: string | null, b: string | null): string | null {
  const set = new Set<string>();
  for (const src of [a, b]) {
    if (!src) continue;
    for (const part of src.split(',')) {
      const t = part.trim();
      if (t) set.add(t);
    }
  }
  return set.size ? Array.from(set).join(', ') : null;
}

async function mergeAndDeleteGroup(keep: SongRow, duplicates: SongRow[]) {
  let totalViews = keep.views || 0;
  let tamilTitle = keep.tamilTitle;
  let tamilLyrics = keep.tamilLyrics;
  let tanglishLyrics = keep.tanglishLyrics;
  let englishLyrics = keep.englishLyrics;
  let chords = keep.chords;
  let tags = keep.tags;

  for (const d of duplicates) {
    totalViews += d.views || 0;
    if (!tamilTitle && d.tamilTitle) tamilTitle = d.tamilTitle;
    if (!tamilLyrics && d.tamilLyrics) tamilLyrics = d.tamilLyrics;
    if (!tanglishLyrics && d.tanglishLyrics) tanglishLyrics = d.tanglishLyrics;
    if (!englishLyrics && d.englishLyrics) englishLyrics = d.englishLyrics;
    if (!chords && d.chords) chords = d.chords;
    tags = mergeTags(tags, d.tags);
  }

  await prisma.song.update({
    where: { id: keep.id },
    data: {
      views: totalViews,
      tamilTitle,
      tamilLyrics,
      tanglishLyrics,
      englishLyrics,
      chords,
      tags,
    },
  });

  const ids = duplicates.map((d) => d.id);
  try { await (prisma as unknown as { favorite?: { deleteMany: (a: unknown) => Promise<unknown> } }).favorite?.deleteMany({ where: { songId: { in: ids } } }); } catch {}
  try { await (prisma as unknown as { view?: { deleteMany: (a: unknown) => Promise<unknown> } }).view?.deleteMany({ where: { songId: { in: ids } } }); } catch {}
  const deleted = await prisma.song.deleteMany({ where: { id: { in: ids } } });
  return deleted.count;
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
    const rawKeep = (searchParams.get('keepStrategy') || 'highest_views').trim();

    const matchBy: MatchBy =
      rawMatch === 'title' || rawMatch === 'lyrics' ? rawMatch : 'both';
    const keepStrategy: KeepStrategy =
      rawKeep === 'oldest' ? 'oldest' : 'highest_views';

    const songs = await prisma.song.findMany({
      where: language && language !== 'ALL' ? { language } : undefined,
      select: SONG_SELECT,
    });

    const result = buildDuplicateGroups(songs, matchBy, keepStrategy);
    return NextResponse.json({
      totalSongs: result.totalSongs,
      duplicateGroups: result.duplicateGroups,
      totalDuplicatesToRemove: result.totalDuplicatesToRemove,
      groups: result.groups,
    });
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

    if (mode === 'auto_clean_all' || mode === 'merge_and_clean_all') {
      const language = String(body?.language || '').trim();
      const rawMatch = String(body?.matchBy || 'both').trim();
      const rawKeep = String(body?.keepStrategy || 'highest_views').trim();

      const matchBy: MatchBy =
        rawMatch === 'title' || rawMatch === 'lyrics' ? rawMatch : 'both';
      const keepStrategy: KeepStrategy =
        rawKeep === 'oldest' ? 'oldest' : 'highest_views';

      const songs = await prisma.song.findMany({
        where: language && language !== 'ALL' ? { language } : undefined,
        select: SONG_SELECT,
      });

      const scan = buildDuplicateGroups(songs, matchBy, keepStrategy);
      let deletedCount = 0;

      for (const group of scan.rawGroups) {
        deletedCount += await mergeAndDeleteGroup(group.keep, group.duplicates);
      }

      return NextResponse.json({
        ok: true,
        mergedGroups: scan.rawGroups.length,
        deletedCount,
      });
    }

    const rawIds: unknown[] = Array.isArray(body?.ids) ? body.ids : [];
    const idsToDelete: number[] = Array.from(
      new Set<number>(
        rawIds
          .map((v: unknown) => Number(v))
          .filter((n: number): n is number => Number.isInteger(n) && n > 0)
      )
    );

    if (idsToDelete.length === 0) {
      return NextResponse.json({ ok: true, deletedCount: 0 });
    }

    const keepId = Number(body?.keepId);
    if (Number.isInteger(keepId) && keepId > 0) {
      const keepSong = await prisma.song.findUnique({
        where: { id: keepId },
        select: SONG_SELECT,
      });
      const dupSongs = await prisma.song.findMany({
        where: { id: { in: idsToDelete } },
        select: SONG_SELECT,
      });
      if (keepSong && dupSongs.length > 0) {
        const deletedCount = await mergeAndDeleteGroup(keepSong, dupSongs);
        return NextResponse.json({ ok: true, deletedCount, mergedInto: keepId });
      }
    }

    try { await (prisma as unknown as { favorite?: { deleteMany: (a: unknown) => Promise<unknown> } }).favorite?.deleteMany({ where: { songId: { in: idsToDelete } } }); } catch {}
    try { await (prisma as unknown as { view?: { deleteMany: (a: unknown) => Promise<unknown> } }).view?.deleteMany({ where: { songId: { in: idsToDelete } } }); } catch {}
    const deleted = await prisma.song.deleteMany({ where: { id: { in: idsToDelete } } });

    return NextResponse.json({ ok: true, deletedCount: deleted.count });
  } catch (err) {
    console.error('duplicates POST error:', err);
    return NextResponse.json(
      { error: 'Could not merge/delete duplicate songs.' },
      { status: 500 }
    );
  }
}
