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
    const verse = typeof body?.verse === 'string' ? body.verse.trim() : '';
    const reference =
      typeof body?.reference === 'string' ? body.reference.trim() : '';
    const devotional =
      typeof body?.devotional === 'string' ? body.devotional.trim() : '';
    const verseDateStr =
      typeof body?.verseDate === 'string' ? body.verseDate.trim() : '';

    if (!verse || !reference || !verseDateStr) {
      return NextResponse.json(
        { error: 'Verse, reference, and date are required.' },
        { status: 400 }
      );
    }

    const parsedDate = new Date(verseDateStr + 'T00:00:00.000Z');
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format.' },
        { status: 400 }
      );
    }

    const saved = await prisma.dailyVerse.upsert({
      where: { verseDate: parsedDate },
      create: {
        verse,
        reference,
        devotional: devotional || null,
        verseDate: parsedDate,
      },
      update: {
        verse,
        reference,
        devotional: devotional || null,
      },
    });

    return NextResponse.json({
      ok: true,
      item: {
        id: saved.id,
        verse: saved.verse,
        reference: saved.reference,
        devotional: saved.devotional,
        verseDate: saved.verseDate.toISOString().slice(0, 10),
      },
    });
  } catch (err) {
    console.error('DailyVerse POST error:', err);
    return NextResponse.json(
      { error: 'Could not save daily verse.' },
      { status: 500 }
    );
  }
}
