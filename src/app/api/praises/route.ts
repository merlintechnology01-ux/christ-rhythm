import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const praises = await prisma.praise.findMany({ orderBy: { number: 'asc' } });
  return NextResponse.json(praises);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (Array.isArray(body.praises)) {
      let imported = 0;
      for (const p of body.praises) {
        if (!p.number || !p.title) continue;
        await prisma.praise.upsert({
          where: { number: Number(p.number) },
          update: {
            title: String(p.title),
            tamilText: p.tamilText ? String(p.tamilText) : null,
            reference: p.reference ? String(p.reference) : null,
          },
          create: {
            number: Number(p.number),
            title: String(p.title),
            tamilText: p.tamilText ? String(p.tamilText) : null,
            reference: p.reference ? String(p.reference) : null,
          },
        });
        imported++;
      }
      return NextResponse.json({ imported }, { status: 201 });
    }

    const { number, title, tamilText, reference } = body;
    if (!number || !title) {
      return NextResponse.json({ error: 'Number and title are required' }, { status: 400 });
    }

    const saved = await prisma.praise.upsert({
      where: { number: Number(number) },
      update: {
        title: String(title),
        tamilText: tamilText || null,
        reference: reference || null,
      },
      create: {
        number: Number(number),
        title: String(title),
        tamilText: tamilText || null,
        reference: reference || null,
      },
    });
    return NextResponse.json(saved, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save praise' }, { status: 500 });
  }
}
