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

    const latest = await prisma.dailyVerse.findFirst({ orderBy: { verseDate: 'desc' } });
    let nextDate = latest ? new Date(latest.verseDate) : new Date();

    let count = 0;
    for (const raw of rows) {
      const verse = String(raw.verse || raw.Verse || raw.text || raw.Text || '').trim();
      const reference = String(raw.reference || raw.Reference || raw.ref || raw.Ref || '').trim();
      if (!verse || !reference) continue;

      const devotionalRaw = raw.devotional ?? raw.Devotional ?? raw.meaning ?? raw.Meaning ?? null;
      const devotional = devotionalRaw ? String(devotionalRaw).trim() : null;

      let verseDate: Date;
      const dateStr = String(raw.verseDate || raw.verse_date || raw.date || raw.Date || '').trim();
      if (dateStr && !Number.isNaN(Date.parse(dateStr))) {
        verseDate = new Date(dateStr);
      } else {
        nextDate = new Date(nextDate.getTime() + 24 * 60 * 60 * 1000);
        verseDate = new Date(nextDate.toISOString().slice(0, 10) + 'T00:00:00.000Z');
      }

      await prisma.dailyVerse.upsert({
        where: { verseDate },
        update: { verse, reference, devotional },
        create: { verse, reference, devotional, verseDate },
      });
      count++;
    }

    revalidatePath('/');
    revalidatePath('/verses');
    revalidatePath('/admin/verses');

    return NextResponse.json({ count });
  } catch (err) {
    console.error('POST /api/admin/verses/bulk error:', err);
    return NextResponse.json({ error: 'Failed to import daily verses' }, { status: 500 });
  }
}
