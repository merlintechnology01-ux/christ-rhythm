import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const data: Record<string, any> = {};

    if (typeof body.type === 'string' && body.type.trim()) data.type = body.type.trim();
    if (typeof body.language === 'string' && body.language.trim()) data.language = body.language.trim();
    if (typeof body.title === 'string' && body.title.trim()) data.title = body.title.trim();
    if (body.subtitle !== undefined) data.subtitle = body.subtitle ? String(body.subtitle).trim() : null;
    if (typeof body.content === 'string') data.content = body.content;
    if (body.answerIndex !== undefined) {
      data.answerIndex =
        body.answerIndex === null || body.answerIndex === ''
          ? null
          : Number(body.answerIndex);
    }

    const updated = await prisma.kidsItem.update({
      where: { id: Number(id) },
      data,
    });
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('PATCH /api/kids/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await prisma.kidsItem.delete({ where: { id: Number(id) } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/kids/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}
