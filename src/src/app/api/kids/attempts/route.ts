import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

async function ensureAttemptsTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS kids_quiz_attempts (
      id SERIAL PRIMARY KEY,
      user_name TEXT NOT NULL,
      user_email TEXT,
      quiz_id INTEGER NOT NULL,
      quiz_title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'QUIZ',
      language TEXT NOT NULL DEFAULT 'English',
      selected_answer TEXT NOT NULL,
      is_correct BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureAttemptsTable();
    const attempts = await prisma.kidsQuizAttempt.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    // Build per-user summary
    const summaryMap = new Map<
      string,
      {
        userName: string;
        userEmail: string;
        total: number;
        correct: number;
        wrong: number;
        lastActive: Date;
      }
    >();

    for (const a of attempts) {
      const key = a.userEmail || a.userName;
      const existing = summaryMap.get(key) || {
        userName: a.userName,
        userEmail: a.userEmail || 'Guest',
        total: 0,
        correct: 0,
        wrong: 0,
        lastActive: a.createdAt,
      };
      existing.total += 1;
      if (a.isCorrect) existing.correct += 1;
      else existing.wrong += 1;
      if (a.createdAt > existing.lastActive) existing.lastActive = a.createdAt;
      summaryMap.set(key, existing);
    }

    return NextResponse.json({
      attempts,
      users: Array.from(summaryMap.values()),
    });
  } catch (err) {
    console.error('GET /api/kids/attempts error:', err);
    return NextResponse.json({ attempts: [], users: [] });
  }
}

export async function POST(req: Request) {
  try {
    await ensureAttemptsTable();
    const session = await getServerSession(authOptions);
    const body = await req.json();

    const userName =
      session?.user?.name ||
      String(body.userName || '').trim() ||
      'Guest Child';
    const userEmail =
      session?.user?.email ||
      (body.userEmail ? String(body.userEmail).trim() : null);

    const quizId = Number(body.quizId || 0);
    const quizTitle = String(body.quizTitle || '').trim();
    const category = String(body.category || 'QUIZ').toUpperCase();
    const language = String(body.language || 'English').trim();
    const selectedAnswer = String(body.selectedAnswer || '').trim();
    const isCorrect = Boolean(body.isCorrect);

    if (!quizTitle) {
      return NextResponse.json({ error: 'quizTitle required' }, { status: 400 });
    }

    const attempt = await prisma.kidsQuizAttempt.create({
      data: {
        userName,
        userEmail,
        quizId,
        quizTitle,
        category,
        language,
        selectedAnswer,
        isCorrect,
      },
    });

    return NextResponse.json({ attempt }, { status: 201 });
  } catch (err) {
    console.error('POST /api/kids/attempts error:', err);
    return NextResponse.json({ error: 'Failed to record attempt' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureAttemptsTable();
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get('id');
    if (idParam) {
      await prisma.kidsQuizAttempt.delete({ where: { id: Number(idParam) } });
    } else {
      await prisma.kidsQuizAttempt.deleteMany({});
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/kids/attempts error:', err);
    return NextResponse.json({ error: 'Failed to delete attempts' }, { status: 500 });
  }
}
