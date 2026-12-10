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
    const itemId = Number(id);
    if (!itemId) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const body = await req.json();
    const data: Record<string, any> = {};

    if (body.language !== undefined) data.language = String(body.language).trim();
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.subtitle !== undefined)
      data.subtitle = body.subtitle ? String(body.subtitle).trim() : null;
    if (body.content !== undefined) data.content = String(body.content).trim();
    if (body.answerIndex !== undefined)
      data.answerIndex = body.answerIndex === null ? null : Number(body.answerIndex);
    if (body.extra !== undefined)
      data.extra = body.extra ? String(body.extra) : null;

    const item = await prisma.kidsItem.update({
      where: { id: itemId },
      data,
    });

    return NextResponse.json({ item });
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
    const itemId = Number(id);
    if (!itemId) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    await prisma.kidsItem.delete({ where: { id: itemId } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/kids/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}
