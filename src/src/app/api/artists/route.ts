import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const artists = await prisma.artist.findMany({ orderBy: { name: 'asc' } });
  return NextResponse.json(artists);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { name, bio, image } = await req.json();
  if (!name || !name.trim()) {
    return NextResponse.json({ error: 'Artist name is required' }, { status: 400 });
  }
  const slug = name
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .trim()
    .replace(/ +/g, '-');

  const artist = await prisma.artist.upsert({
    where: { slug },
    update: { name: name.trim(), bio: bio || null, image: image || null },
    create: { name: name.trim(), slug, bio: bio || null, image: image || null },
  });
  return NextResponse.json(artist, { status: 201 });
}
