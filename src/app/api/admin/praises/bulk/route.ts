import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function isAuthorized(session: any) {
  const role = String(session?.user?.role || '').toUpperCase();
  return Boolean(session?.user && (role === 'ADMIN' || role === 'EDITOR'));
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!isAuthorized(session)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const rows = Array.isArray(body?.rows) ? body.rows : [];
    if (rows.length === 0) {
      return NextResponse.json({ error: 'No rows found in file' }, { status: 400 });
    }

    const maxRow = await prisma.praise.findFirst({ orderBy: { number: 'desc' } });
    let nextNum = maxRow ? maxRow.number + 1 : 1;

    let count = 0;
    for (const raw of rows) {
      const title = String(
        raw.title || raw.Title || raw.praise || raw.Praise || raw.english || raw.English || ''
      ).trim();
      if (!title) continue;

      const tamilRaw = raw.tamilText ?? raw.tamil_text ?? raw.tamil ?? raw.Tamil ?? null;
      const tamilText = tamilRaw ? String(tamilRaw).trim() : null;

      const refRaw = raw.reference ?? raw.Reference ?? raw.ref ?? raw.Ref ?? null;
      const reference = refRaw ? String(refRaw).trim() : null;

      const parsedNum = Number(raw.number ?? raw.Number ?? raw.no ?? raw.No ?? raw['#']);
      const number = Number.isFinite(parsedNum) && parsedNum > 0 ? Math.floor(parsedNum) : nextNum++;

      await prisma.praise.upsert({
        where: { number },
        update: { title, tamilText, reference },
        create: { number, title, tamilText, reference },
      });
      count++;
    }

    revalidatePath('/');
    revalidatePath('/praises');
    revalidatePath('/admin/praises');

    return NextResponse.json({ count });
  } catch (err) {
    console.error('POST /api/admin/praises/bulk error:', err);
    return NextResponse.json({ error: 'Failed to import praises' }, { status: 500 });
  }
}
