import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  BUILTIN_ADULT_QUIZZES,
  BUILTIN_QUIZZES,
  BUILTIN_SONGS,
  BUILTIN_STORIES,
  BUILTIN_VERSES,
} from '@/lib/kidsLibrary';
import { BUILTIN_PUZZLES } from '@/lib/kidsPuzzles';
import { STORY_SCENES } from '@/lib/kidsStoryArt';

function buildSeedRows() {
  const stories = BUILTIN_STORIES.map((s) => ({
    type: 'STORY',
    language: 'English',
    title: s.title,
    subtitle: s.subtitle,
    content: s.content,
    answerIndex: null as number | null,
    extra: JSON.stringify({ sceneId: s.sceneId || 1 }),
  }));

  const songs = BUILTIN_SONGS.map((s) => ({
    type: 'SONG',
    language: 'English',
    title: s.title,
    subtitle: s.subtitle,
    content: s.content,
    answerIndex: null as number | null,
    extra: null as string | null,
  }));

  const verses = BUILTIN_VERSES.map((v) => ({
    type: 'VERSE',
    language: 'English',
    title: v.title,
    subtitle: v.subtitle,
    content: v.content,
    answerIndex: null as number | null,
    extra: null as string | null,
  }));

  const quizzes = BUILTIN_QUIZZES.map((q) => ({
    type: 'QUIZ',
    language: 'English',
    title: q.title,
    subtitle: q.subtitle,
    content: q.content,
    answerIndex: q.answerIndex ?? 0,
    extra: null as string | null,
  }));

  const adultQuizzes = BUILTIN_ADULT_QUIZZES.map((q) => ({
    type: 'ADULT_QUIZ',
    language: 'English',
    title: q.title,
    subtitle: q.subtitle,
    content: q.content,
    answerIndex: q.answerIndex ?? 0,
    extra: null as string | null,
  }));

  const puzzles = BUILTIN_PUZZLES.map((p) => ({
    type: 'PUZZLE',
    language: 'English',
    title: p.title,
    subtitle: p.reference,
    content: p.prompt,
    answerIndex: null as number | null,
    extra: JSON.stringify({
      category: p.category,
      scrambled: p.scrambled || null,
      options: p.options || null,
      answer: p.answer,
      hint: p.hint,
    }),
  }));

  const colours = STORY_SCENES.map((c) => ({
    type: 'COLOUR',
    language: 'English',
    title: c.title,
    subtitle: `Scene #${c.id}`,
    content: c.motif,
    answerIndex: c.id,
    extra: JSON.stringify({
      motif: c.motif,
      sky: c.sky,
      sun: c.sun,
      hills: c.hills,
      subject: c.subject,
      accent: c.accent,
    }),
  }));

  return [...stories, ...songs, ...verses, ...quizzes, ...adultQuizzes, ...puzzles, ...colours];
}

export async function ensureKidsTableAndSeed() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS kids_items (
      id SERIAL PRIMARY KEY,
      type TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'English',
      title TEXT NOT NULL,
      subtitle TEXT,
      content TEXT NOT NULL,
      answer_index INTEGER,
      extra TEXT,
      created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE kids_items ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'English';
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE kids_items ADD COLUMN IF NOT EXISTS extra TEXT;
  `);

  const countRows = await prisma.$queryRawUnsafe<Array<{ cnt: number }>>(
    `SELECT COUNT(*)::int AS cnt FROM kids_items;`
  );
  const count = countRows?.[0]?.cnt ?? 0;

  if (count === 0) {
    await prisma.kidsItem.createMany({ data: buildSeedRows() });
  } else {
    // Seed Adult Quiz if missing from earlier DBs
    const adultCountRows = await prisma.$queryRawUnsafe<Array<{ cnt: number }>>(
      `SELECT COUNT(*)::int AS cnt FROM kids_items WHERE type = 'ADULT_QUIZ';`
    );
    if ((adultCountRows?.[0]?.cnt ?? 0) === 0) {
      const adultRows = buildSeedRows().filter((r) => r.type === 'ADULT_QUIZ');
      await prisma.kidsItem.createMany({ data: adultRows });
    }
  }
}

export async function GET() {
  try {
    await ensureKidsTableAndSeed();
    const items = await prisma.kidsItem.findMany({
      orderBy: { id: 'asc' },
    });
    return NextResponse.json({ items });
  } catch (err) {
    console.error('GET /api/kids error:', err);
    return NextResponse.json({ items: [], error: 'Failed to load items' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureKidsTableAndSeed();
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
    const extra = body.extra ? String(body.extra) : null;

    if (!['STORY', 'SONG', 'VERSE', 'QUIZ', 'ADULT_QUIZ', 'PUZZLE', 'COLOUR'].includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }
    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const item = await prisma.kidsItem.create({
      data: { type, language, title, subtitle, content, answerIndex, extra },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error('POST /api/kids error:', err);
    return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureKidsTableAndSeed();
    const body = await req.json();
    if (body?.action === 'restore_defaults') {
      const onlyType = body?.type ? String(body.type).toUpperCase() : null;
      const existing = await prisma.kidsItem.findMany({
        select: { type: true, title: true },
      });
      const existingKeys = new Set(existing.map((e) => `${e.type}::${e.title}`));
      const missing = buildSeedRows().filter(
        (r) =>
          (!onlyType || r.type === onlyType) &&
          !existingKeys.has(`${r.type}::${r.title}`)
      );
      if (missing.length > 0) {
        await prisma.kidsItem.createMany({ data: missing });
      }
      return NextResponse.json({ restored: missing.length });
    }
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    console.error('PUT /api/kids error:', err);
    return NextResponse.json({ error: 'Failed to restore defaults' }, { status: 500 });
  }
}
