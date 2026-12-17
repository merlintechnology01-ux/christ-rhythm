import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import SongLyricsViewer from '@/components/songs/SongLyricsViewer';
import FavoriteButton from '@/components/songs/FavoriteButton';
import CorrectionForm from '@/components/songs/CorrectionForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const song = await prisma.song.findUnique({ where: { slug } });
  if (!song) return {};
  return {
    title: song.seoTitle || song.title,
    description: song.seoDescription || `${song.title} lyrics on Christ Rhythm.`,
    keywords: song.seoKeywords || song.tags || undefined,
    alternates: { canonical: `/song/${song.slug}` },
    openGraph: {
      title: song.seoTitle || `${song.title} Lyrics | Christ Rhythm`,
      description: song.seoDescription || `${song.title} lyrics, chords, and PPT on Christ Rhythm.`,
      type: 'article',
    },
  };
}

export default async function SongDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const song = await prisma.song.findUnique({
    where: { slug },
    include: { category: true, artist: true },
  });

  if (!song) notFound();

  try {
    await prisma.song.update({
      where: { id: song.id },
      data: {
        views: { increment: 1 },
        lastViewedAt: new Date(),
      },
    });
  } catch {
    // non-blocking view counter update
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicComposition',
    name: song.title,
    alternateName: song.tamilTitle || undefined,
    inLanguage: song.language || 'Tamil',
    composer: {
      '@type': 'Person',
      name: song.artist?.name || 'Christ Rhythm',
    },
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="bg-white shadow-md rounded-2xl p-6 md:p-10 border border-slate-200">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <span
            data-keep-dark="true"
            style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
            className="text-xs font-extrabold px-3.5 py-1 rounded-full uppercase shadow-sm"
          >
            {song.category?.name || 'Worship'}
          </span>
          <FavoriteButton songId={song.id} />
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#06295c] mb-1">
          {song.title}
        </h1>
        {song.tamilTitle && (
          <h2 className="text-xl font-medium text-slate-600 mb-2">{song.tamilTitle}</h2>
        )}
        <p className="text-sm text-slate-500 mb-6">
          {song.artist?.name || 'Christ Rhythm'} • {song.duration || '4:30'}
        </p>

        <SongLyricsViewer
          lyrics={song.lyrics}
          language={song.language}
          chords={song.chords}
          tamilLyrics={song.tamilLyrics}
          tanglishLyrics={song.tanglishLyrics}
          tamilTanglishLyrics={song.tamilTanglishLyrics}
          tamilEnglishLyrics={song.tamilEnglishLyrics}
          englishLyrics={song.englishLyrics}
          pptUrl={song.pptUrl}
          presenterUrl={song.presenterUrl}
        />
        <CorrectionForm songId={song.id} songTitle={song.title} />
      </div>
    </main>
  );
}
