import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://christrythm.com';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/songs`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/praises`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/daily-manna`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/artists`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/contact`, changeFrequency: 'monthly', priority: 0.5 },
  ];

  try {
    const [songs, artists, categories] = await Promise.all([
      prisma.song.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
      prisma.artist.findMany({ select: { slug: true } }),
      prisma.category.findMany({ select: { slug: true } }),
    ]);

    return [
      ...staticRoutes,
      ...songs.map((s) => ({
        url: `${baseUrl}/song/${s.slug}`,
        lastModified: s.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.85,
      })),
      ...artists.map((a) => ({
        url: `${baseUrl}/artist/${a.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
      ...categories.map((c) => ({
        url: `${baseUrl}/songs?category=${c.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
