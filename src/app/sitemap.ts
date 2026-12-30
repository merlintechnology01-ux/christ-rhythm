import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://christ-rhythm.vercel.app'
).replace(/\/+$/, '');

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/songs`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/bible`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/bible-plan`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/chords`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${SITE_URL}/daily-manna`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${SITE_URL}/verse-image`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/worship-mode`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/praises`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/kids`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/quiz`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${SITE_URL}/artists`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${SITE_URL}/prayer-request`, lastModified: now, changeFrequency: 'monthly', priority: 0.65 },
    { url: `${SITE_URL}/ppt-request`, lastModified: now, changeFrequency: 'monthly', priority: 0.65 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  let songRoutes: MetadataRoute.Sitemap = [];
  let artistRoutes: MetadataRoute.Sitemap = [];

  try {
    const songs = await prisma.song.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true, createdAt: true },
      orderBy: { updatedAt: 'desc' },
      take: 5000,
    });

    songRoutes = songs
      .filter((s) => Boolean(s.slug))
      .map((s) => ({
        url: `${SITE_URL}/song/${s.slug}`,
        lastModified: s.updatedAt || s.createdAt || now,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
  } catch (err) {
    console.error('Sitemap songs warning:', err);
  }

  try {
    const artists = await prisma.artist.findMany({
      where: { songs: { some: { status: 'PUBLISHED' } } },
      select: { slug: true },
      take: 1000,
    });

    artistRoutes = artists
      .filter((a) => Boolean(a.slug))
      .map((a) => ({
        url: `${SITE_URL}/artists/${a.slug}`,
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.65,
      }));
  } catch (err) {
    console.error('Sitemap artists warning:', err);
  }

  return [...staticRoutes, ...songRoutes, ...artistRoutes];
}
