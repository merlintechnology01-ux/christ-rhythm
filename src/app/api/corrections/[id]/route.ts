import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const body = await req.json();
    const data: Record<string, string> = {};

    if (typeof body.status === 'string' && body.status.trim()) {
      data.status = body.status.trim().toUpperCase();
    }
    if (typeof body.message === 'string') {
      data.message = body.message;
    }
    if (typeof body.songTitle === 'string') {
      data.songTitle = body.songTitle;
    }
    if (typeof body.userName === 'string') {
      data.userName = body.userName;
    }
    if (typeof body.userEmail === 'string') {
      data.userEmail = body.userEmail;
    }

    const updated = await prisma.correction.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error('PATCH /api/corrections/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update correction' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    await prisma.correction.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/corrections/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete correction' }, { status: 500 });
  }
}
