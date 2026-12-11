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

export async function GET() {
  try {
    const artists = await prisma.artist.findMany({
      select: { id: true, name: true, slug: true, image: true },
      orderBy: { id: 'asc' },
    });
    return NextResponse.json({ artists }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('GET /api/admin/artists/image error:', err);
    return NextResponse.json({ artists: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!isAuthorized(session)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const artistId = body?.artistId ? Number(body.artistId) : null;
    const slug = body?.slug ? String(body.slug).trim() : null;
    const name = body?.name ? String(body.name).trim() : null;
    const image = String(body?.image || '').trim();

    if (!image) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    let target = null;
    if (artistId) {
      target = await prisma.artist.findUnique({ where: { id: artistId } });
    } else if (slug) {
      target = await prisma.artist.findUnique({ where: { slug } });
    } else if (name) {
      target = await prisma.artist.findFirst({
        where: { name: { equals: name, mode: 'insensitive' } },
      });
    }

    if (!target) {
      return NextResponse.json({ error: 'Artist not found' }, { status: 404 });
    }

    const updated = await prisma.artist.update({
      where: { id: target.id },
      data: { image },
    });

    revalidatePath('/');
    revalidatePath('/artists');
    revalidatePath(`/artist/${updated.slug}`);
    revalidatePath('/admin/artists');

    return NextResponse.json({ artist: updated });
  } catch (err) {
    console.error('POST /api/admin/artists/image error:', err);
    return NextResponse.json({ error: 'Failed to save artist image' }, { status: 500 });
  }
}
