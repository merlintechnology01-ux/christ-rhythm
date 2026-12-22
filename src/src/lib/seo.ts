import type { Metadata } from 'next';

export const SITE_URL = 'https://christ-rhythm.vercel.app';
export const SITE_NAME = 'Christ Rhythm';

export const DEFAULT_DESCRIPTION =
  'Christ Rhythm is a multilingual Christian worship platform offering song lyrics, chords, Daily Manna, 1000 Praises, Bible reading, Kids Zone, and Bulk PPT requests across 10 Indian languages.';

export const DEFAULT_KEYWORDS = [
  'Christian song lyrics',
  'Tamil Christian songs',
  'Hindi Christian songs',
  'Telugu Christian songs',
  'Malayalam Christian songs',
  'Kannada Christian songs',
  'Christian chords',
  'Daily Manna',
  '1000 Praises',
  'Christ Rhythm',
];

export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
}: {
  title: string;
  description?: string;
  path?: string;
}): Metadata {
  const canonical = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    keywords: DEFAULT_KEYWORDS,
    alternates: { canonical },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type: 'website',
      images: [{ url: `${SITE_URL}/images/hero-christ-rhythm.png`, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [`${SITE_URL}/images/hero-christ-rhythm.png`],
    },
  };
}

export function buildSongMetadata({
  title,
  tamilTitle,
  artistName,
  language,
  slug,
}: {
  title: string;
  tamilTitle?: string | null;
  artistName?: string | null;
  language?: string | null;
  slug: string;
}): Metadata {
  const displayTitle = tamilTitle ? `${title} (${tamilTitle})` : title;
  const langLabel = language || 'Christian';
  const artistPart = artistName ? ` by ${artistName}` : '';
  const description = `Read ${langLabel} worship song lyrics and chords for ${displayTitle}${artistPart} on Christ Rhythm.`;

  return buildPageMetadata({
    title: `${displayTitle} Lyrics & Chords`,
    description,
    path: `/song/${slug}`,
  });
}
