import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const verses = await prisma.dailyVerse.findMany({ orderBy: { verseDate: 'desc' }, take: 30 });
  return NextResponse.json(verses);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { verse, reference, devotional, verseDate } = await req.json();
  if (!verse || !reference) {
    return NextResponse.json({ error: 'Verse and reference required' }, { status: 400 });
  }
  const dt = verseDate ? new Date(verseDate) : new Date();
  dt.setHours(0, 0, 0, 0);
  const saved = await prisma.dailyVerse.upsert({
    where: { verseDate: dt },
    update: { verse, reference, devotional: devotional || null },
    create: { verse, reference, devotional: devotional || null, verseDate: dt },
  });
  return NextResponse.json(saved, { status: 201 });
}
