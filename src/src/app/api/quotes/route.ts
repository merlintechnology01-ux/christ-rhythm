import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const quotes = await prisma.quote.findMany({ orderBy: { id: 'desc' } });
  return NextResponse.json(quotes);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { text, bg } = await req.json();
  if (!text || !text.trim()) {
    return NextResponse.json({ error: 'Quote text is required' }, { status: 400 });
  }
  const quote = await prisma.quote.create({
    data: {
      text: text.trim(),
      bg: bg || 'from-lime-200 via-white to-emerald-200',
    },
  });
  return NextResponse.json(quote, { status: 201 });
}
