import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const VISIBILITY_KEYS = [
  'songs',
  'upload_song',
  'ppt',
  'artists',
  'categories',
  'praises',
  'daily_verses',
  'quotes',
  'bible',
  'quiz',
  'quiz_children',
  'quiz_adult',
  'kids',
] as const;

async function ensureVisibilityTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS site_visibility (
      section_key TEXT PRIMARY KEY,
      is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
      updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function readAllVisibility(): Promise<Record<string, boolean>> {
  await ensureVisibilityTable();
  const rows = await prisma.$queryRawUnsafe<Array<{ section_key: string; is_hidden: boolean }>>(
    `SELECT section_key, is_hidden FROM site_visibility;`
  );
  const map: Record<string, boolean> = {};
  for (const k of VISIBILITY_KEYS) map[k] = false;
  for (const r of rows) {
    map[r.section_key] = Boolean(r.is_hidden);
  }
  return map;
}

export async function GET() {
  try {
    const hidden = await readAllVisibility();
    return NextResponse.json({ hidden });
  } catch (err) {
    console.error('GET /api/admin/visibility error:', err);
    return NextResponse.json({ hidden: {} });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureVisibilityTable();
    const body = await req.json();

    if (body?.action === 'hide_all' || body?.action === 'release_all') {
      const val = body.action === 'hide_all';
      for (const k of VISIBILITY_KEYS) {
        await prisma.$executeRawUnsafe(
          `INSERT INTO site_visibility (section_key, is_hidden, updated_at) VALUES ($1, $2, NOW())
           ON CONFLICT (section_key) DO UPDATE SET is_hidden = $2, updated_at = NOW();`,
          k,
          val
        );
      }
      const hidden = await readAllVisibility();
      return NextResponse.json({ hidden });
    }

    const key = String(body.key || '').trim();
    const isHidden = Boolean(body.isHidden);
    if (!key) {
      return NextResponse.json({ error: 'key is required' }, { status: 400 });
    }

    await prisma.$executeRawUnsafe(
      `INSERT INTO site_visibility (section_key, is_hidden, updated_at) VALUES ($1, $2, NOW())
       ON CONFLICT (section_key) DO UPDATE SET is_hidden = $2, updated_at = NOW();`,
      key,
      isHidden
    );

    const hidden = await readAllVisibility();
    return NextResponse.json({ hidden });
  } catch (err) {
    console.error('POST /api/admin/visibility error:', err);
    return NextResponse.json({ error: 'Failed to update visibility' }, { status: 500 });
  }
}
