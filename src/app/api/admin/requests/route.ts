import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

type Kind = 'chords' | 'ppt' | 'songs';

const TABLE_MAP: Record<Kind, string> = {
  chords: 'chord_pdf_requests',
  ppt: 'ppt_bulk_requests',
  songs: 'song_bulk_requests',
};

async function ensureTables() {
  for (const tbl of Object.values(TABLE_MAP)) {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS ${tbl} (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        pack TEXT NOT NULL DEFAULT '50',
        language TEXT NOT NULL DEFAULT 'All',
        status TEXT NOT NULL DEFAULT 'PENDING',
        selected_ids TEXT,
        created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        approved_at TIMESTAMP(3)
      );
    `).catch(() => {});
    await prisma.$executeRawUnsafe(`
      ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS selected_ids TEXT;
    `).catch(() => {});
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureTables();
    const [chordsReqs, pptReqs, songsReqs, catalog] = await Promise.all([
      prisma.$queryRawUnsafe<any[]>(
        `SELECT id, name, email, pack, language, status, selected_ids, created_at FROM chord_pdf_requests ORDER BY created_at DESC LIMIT 200;`
      ).catch(() => []),
      prisma.$queryRawUnsafe<any[]>(
        `SELECT id, name, email, pack, language, status, selected_ids, created_at FROM ppt_bulk_requests ORDER BY created_at DESC LIMIT 200;`
      ).catch(() => []),
      prisma.$queryRawUnsafe<any[]>(
        `SELECT id, name, email, pack, language, status, selected_ids, created_at FROM song_bulk_requests ORDER BY created_at DESC LIMIT 200;`
      ).catch(() => []),
      prisma.song.findMany({
        where: { status: 'PUBLISHED' },
        select: {
          id: true,
          title: true,
          tamilTitle: true,
          slug: true,
          language: true,
          chords: true,
          pptUrl: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 1000,
      }),
    ]);

    return NextResponse.json({
      chords: chordsReqs || [],
      ppt: pptReqs || [],
      songs: songsReqs || [],
      catalog: (catalog || []).map((s) => ({
        id: s.id,
        title: s.title,
        tamilTitle: s.tamilTitle || '',
        slug: s.slug,
        language: s.language,
        hasChords: Boolean(s.chords && s.chords.trim()),
        hasPpt: Boolean(s.pptUrl && s.pptUrl.trim()),
      })),
    });
  } catch (err) {
    console.error('GET /api/admin/requests error:', err);
    return NextResponse.json({ error: 'Failed to load requests' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureTables();
    const body = await req.json();
    const kind: Kind = body?.kind === 'ppt' ? 'ppt' : body?.kind === 'songs' ? 'songs' : 'chords';
    const tbl = TABLE_MAP[kind];
    const id = Number(body?.id);
    const status = body?.status === 'APPROVED' ? 'APPROVED' : 'REJECTED';
    const selectedIds: number[] = Array.isArray(body?.selectedIds)
      ? body.selectedIds.map((x: any) => Number(x)).filter((n: number) => Number.isFinite(n) && n > 0)
      : [];
    const selectedStr = selectedIds.length > 0 ? selectedIds.join(',') : null;

    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid request ID' }, { status: 400 });
    }

    await prisma.$executeRawUnsafe(
      `UPDATE ${tbl}
       SET status = $1,
           selected_ids = $2,
           approved_at = CASE WHEN $1 = 'APPROVED' THEN NOW() ELSE NULL END
       WHERE id = $3;`,
      status,
      selectedStr,
      id
    );

    return NextResponse.json({ ok: true, status, selectedIds });
  } catch (err) {
    console.error('PATCH /api/admin/requests error:', err);
    return NextResponse.json({ error: 'Failed to update request' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureTables();
    const { searchParams } = new URL(req.url);
    const kindParam = searchParams.get('kind');
    const kind: Kind = kindParam === 'ppt' ? 'ppt' : kindParam === 'songs' ? 'songs' : 'chords';
    const tbl = TABLE_MAP[kind];
    const id = Number(searchParams.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid request ID' }, { status: 400 });
    }
    await prisma.$executeRawUnsafe(`DELETE FROM ${tbl} WHERE id = $1;`, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/requests error:', err);
    return NextResponse.json({ error: 'Failed to delete request' }, { status: 500 });
  }
}
