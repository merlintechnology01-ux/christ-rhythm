import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Christ Rhythm - Christian Song Lyrics',
    short_name: 'Christ Rhythm',
    description: 'Explore Christian worship song lyrics, 1000 praises, and daily manna Bible verses.',
    start_url: '/',
    display: 'standalone',
    background_color: '#06295c',
    theme_color: '#06295c',
    orientation: 'portrait',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
