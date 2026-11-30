import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const praises = await prisma.praise.findMany({ orderBy: { number: 'asc' } });
  return NextResponse.json(praises);
}
