import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const userId = parseInt((session.user as any).id);

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        song: {
          include: { artist: true, category: true },
        },
      },
    });

    return NextResponse.json(favorites.map((fav) => fav.song), { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch favorites' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { songId } = await req.json();
    if (!songId) {
      return NextResponse.json({ error: 'Song ID is required' }, { status: 400 });
    }

    const userId = parseInt((session.user as any).id);
    const parsedSongId = parseInt(songId);

    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_songId: { userId, songId: parsedSongId },
      },
    });

    if (existingFavorite) {
      await prisma.favorite.delete({
        where: { id: existingFavorite.id },
      });
      return NextResponse.json({ message: 'Removed from favorites', favorited: false }, { status: 200 });
    } else {
      await prisma.favorite.create({
        data: { userId, songId: parsedSongId },
      });
      return NextResponse.json({ message: 'Added to favorites', favorited: true }, { status: 201 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update favorites' }, { status: 500 });
  }
}