import type { MetadataRoute } from 'next';

const SITE_URL = 'https://christ-rhythm.vercel.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/profile/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
