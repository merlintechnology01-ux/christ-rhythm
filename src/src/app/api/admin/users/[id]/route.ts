import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Only ADMIN can update team accounts' }, { status: 403 });
  }

  const { id } = await context.params;
  const { role, password } = await req.json();

  const data: any = {};
  if (role === 'ADMIN' || role === 'EDITOR' || role === 'USER') {
    data.role = role;
  }
  if (password && String(password).trim().length >= 4) {
    data.password = await bcrypt.hash(String(password).trim(), 10);
  }

  const updated = await prisma.user.update({
    where: { id: parseInt(id, 10) },
    data,
  });

  return NextResponse.json({ id: updated.id, role: updated.role });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Only ADMIN can delete accounts' }, { status: 403 });
  }

  const { id } = await context.params;
  await prisma.user.delete({ where: { id: parseInt(id, 10) } });
  return NextResponse.json({ deleted: true });
}
