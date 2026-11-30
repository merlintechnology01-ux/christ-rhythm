import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });
  }

  try {
    const [totalSongs, totalUsers, totalCategories, totalArtists, totalAlbums, viewsAgg] = await Promise.all([
      prisma.song.count(),
      prisma.user.count(),
      prisma.category.count(),
      prisma.artist.count(),
      prisma.album.count(),
      prisma.song.aggregate({
        _sum: {
          views: true,
        },
      }),
    ]);

    const totalViews = viewsAgg._sum.views || 0;

    return NextResponse.json(
      {
        totalSongs,
        totalUsers,
        totalCategories,
        totalArtists,
        totalAlbums,
        totalViews,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to fetch admin stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}