import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

async function ensureTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS ppt_bulk_requests (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      pack TEXT NOT NULL DEFAULT '50',
      language TEXT NOT NULL DEFAULT 'Tamil',
      status TEXT NOT NULL DEFAULT 'PENDING',
      created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      approved_at TIMESTAMP(3)
    );
  `).catch(() => {});
}

export async function GET(req: Request) {
  try {
    await ensureTable();
    const { searchParams } = new URL(req.url);
    const email = (searchParams.get('email') || '').trim().toLowerCase();

    if (email) {
      const rows = await prisma.$queryRawUnsafe<Array<{ id: number; name: string; email: string; pack: string; language: string; status: string }>>(
        `SELECT id, name, email, pack, language, status FROM ppt_bulk_requests WHERE LOWER(email) = $1 ORDER BY created_at DESC LIMIT 1;`,
        email
      );
      const latest = rows?.[0] || null;
      return NextResponse.json({ request: latest, approved: latest?.status === 'APPROVED' });
    }

    const session = await getServerSession(authOptions);
    if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rows = await prisma.$queryRawUnsafe<Array<{ id: number; name: string; email: string; pack: string; language: string; status: string; created_at: Date; approved_at: Date | null }>>(
      `SELECT id, name, email, pack, language, status, created_at, approved_at FROM ppt_bulk_requests ORDER BY created_at DESC LIMIT 200;`
    );
    return NextResponse.json({ requests: rows || [] });
  } catch (err) {
    console.error('GET /api/ppt/bulk-request error:', err);
    return NextResponse.json({ error: 'Failed to load requests' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureTable();
    const body = await req.json();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const pack = ['50', '100', 'ALL'].includes(String(body?.pack || '50')) ? String(body.pack) : '50';
    const language = String(body?.language || 'Tamil').trim();

    if (!name || !email || !email.includes('@')) {
      return NextResponse.json({ error: 'Enter a valid Name & Email ID.' }, { status: 400 });
    }

    const existing = await prisma.$queryRawUnsafe<Array<{ id: number; status: string }>>(
      `SELECT id, status FROM ppt_bulk_requests WHERE LOWER(email) = $1 AND pack = $2 ORDER BY created_at DESC LIMIT 1;`,
      email,
      pack
    );

    if (existing?.[0]?.status === 'APPROVED') {
      return NextResponse.json({ ok: true, status: 'APPROVED', message: 'Approved! Download unlocked.' });
    }
    if (existing?.[0]?.status === 'PENDING') {
      return NextResponse.json({ ok: true, status: 'PENDING', message: 'Request already pending Admin OK.' });
    }

    await prisma.$executeRawUnsafe(
      `INSERT INTO ppt_bulk_requests (name, email, pack, language, status) VALUES ($1, $2, $3, $4, 'PENDING');`,
      name,
      email,
      pack,
      language
    );

    return NextResponse.json({
      ok: true,
      status: 'PENDING',
      message: 'Request sent! Click Check OK after Admin approves.',
    });
  } catch (err) {
    console.error('POST /api/ppt/bulk-request error:', err);
    return NextResponse.json({ error: 'Failed to submit request' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    await ensureTable();
    const body = await req.json();
    const id = Number(body?.id);
    const status = body?.status === 'APPROVED' ? 'APPROVED' : 'REJECTED';
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }
    await prisma.$executeRawUnsafe(
      `UPDATE ppt_bulk_requests SET status = $1, approved_at = CASE WHEN $1 = 'APPROVED' THEN NOW() ELSE NULL END WHERE id = $2;`,
      status,
      id
    );
    return NextResponse.json({ ok: true, status });
  } catch (err) {
    console.error('PATCH /api/ppt/bulk-request error:', err);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    await ensureTable();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }
    await prisma.$executeRawUnsafe(`DELETE FROM ppt_bulk_requests WHERE id = $1;`, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/ppt/bulk-request error:', err);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
