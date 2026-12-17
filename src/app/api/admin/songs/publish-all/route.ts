import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await prisma.song.updateMany({
      where: { status: 'DRAFT' },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
    return NextResponse.json({ published: result.count }, { status: 200 });
  } catch (err) {
    console.error('Publish all drafts error:', err);
    return NextResponse.json({ error: 'Publish failed' }, { status: 500 });
  }
}
