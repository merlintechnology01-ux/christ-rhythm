import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function ensureKidsTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS kids_items (
      id SERIAL PRIMARY KEY,
      type TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'English',
      title TEXT NOT NULL,
      subtitle TEXT,
      content TEXT NOT NULL,
      answer_index INTEGER,
      created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE kids_items ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'English';
  `);
}

export async function GET() {
  try {
    await ensureKidsTable();
    const items = await prisma.kidsItem.findMany({
      orderBy: { id: 'desc' },
    });
    return NextResponse.json({ items });
  } catch (err) {
    console.error('GET /api/kids error:', err);
    return NextResponse.json({ items: [] });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureKidsTable();
    const body = await req.json();
    const type = String(body.type || '').toUpperCase();
    const language = String(body.language || 'English').trim();
    const title = String(body.title || '').trim();
    const subtitle = body.subtitle ? String(body.subtitle).trim() : null;
    const content = String(body.content || '').trim();
    const answerIndex =
      body.answerIndex !== undefined && body.answerIndex !== null
        ? Number(body.answerIndex)
        : null;

    if (!['STORY', 'SONG', 'VERSE', 'QUIZ'].includes(type) || !title || !content) {
      return NextResponse.json(
        { error: 'Type, title, and content are required.' },
        { status: 400 }
      );
    }

    const item = await prisma.kidsItem.create({
      data: { type, language, title, subtitle, content, answerIndex },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error('POST /api/kids error:', err);
    return NextResponse.json({ error: 'Failed to save kids item' }, { status: 500 });
  }
}
