import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function isAuthorized(session: any) {
  const role = String(session?.user?.role || '').toUpperCase();
  return Boolean(session?.user && (role === 'ADMIN' || role === 'EDITOR'));
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!isAuthorized(session)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const params = await Promise.resolve(context.params);
    const id = Number(params.id);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }
    const body = await req.json();
    const title = String(body?.title || '').trim();
    if (!title) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const updated = await prisma.praise.update({
      where: { id },
      data: { title, tamilText: null },
    });

    revalidatePath('/praises');
    revalidatePath('/1000-praises');
    revalidatePath('/admin/praises');
    return NextResponse.json({ praise: updated });
  } catch (err) {
    console.error('PATCH /api/praises/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update praise' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!isAuthorized(session)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const params = await Promise.resolve(context.params);
    const id = Number(params.id);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    await prisma.praise.delete({ where: { id } });

    revalidatePath('/praises');
    revalidatePath('/1000-praises');
    revalidatePath('/admin/praises');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/praises/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete praise' }, { status: 500 });
  }
}
