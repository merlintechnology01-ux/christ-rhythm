import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function extractLinks(text: string | null | undefined): string[] {
  if (!text) return [];
  const matches = text.match(/https?:\/\/[^\s"']+/g) || [];
  return Array.from(new Set(matches));
}

export default async function ArtistProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const artist = await prisma.artist.findUnique({
    where: { slug },
    include: {
      songs: {
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          slug: true,
          language: true,
          views: true,
        },
      },
    },
  });

  if (!artist) notFound();

  const languages = Array.from(new Set(artist.songs.map((s) => s.language).filter(Boolean)));
  const bioLinks = extractLinks(artist.bio);
  const youtubeLink = bioLinks.find((u) => u.includes('youtube.com') || u.includes('youtu.be')) || null;
  const socialLinks = bioLinks.filter((u) => u !== youtubeLink);
  const cleanBio = artist.bio ? artist.bio.replace(/https?:\/\/[^\s"']+/g, '').trim() : '';

  return (
    <main className="cr-page min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <Link href="/artists" className="cr-heading text-xs font-extrabold hover:underline inline-block">
          ← Back to All Artists
        </Link>

        <section
          className="rounded-3xl p-6 sm:p-8 border shadow-lg flex flex-col sm:flex-row items-center sm:items-start gap-6"
          style={{
            background: 'linear-gradient(135deg, #071930 0%, #2a184a 60%, #0b2444 100%)',
            borderColor: 'rgba(245, 173, 66, 0.35)',
            color: '#ffffff',
          }}
        >
          {artist.image ? (
            <img
              src={artist.image}
              alt={artist.name}
              className="w-28 h-28 rounded-full object-cover border-4 shrink-0"
              style={{ borderColor: '#f5ad42' }}
            />
          ) : (
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center text-4xl font-black border-4 shrink-0"
              style={{ borderColor: '#f5ad42', backgroundColor: '#0f2f57', color: '#f5ad42' }}
            >
              {artist.name.slice(0, 1).toUpperCase()}
            </div>
          )}

          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-black" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
              {artist.name}
            </h1>
            <div className="mt-2.5 flex flex-wrap justify-center sm:justify-start gap-2">
              <span
                className="px-3 py-0.5 rounded-full text-xs font-bold"
                style={{ backgroundColor: '#f5ad42', color: '#071930' }}
              >
                {artist.songs.length} {artist.songs.length === 1 ? 'Song' : 'Songs'}
              </span>
              {languages.map((lang) => (
                <span
                  key={lang}
                  className="px-3 py-0.5 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#fde68a' }}
                >
                  {lang}
                </span>
              ))}
            </div>

            <p className="text-sm mt-4 leading-relaxed" style={{ color: '#e2e8f0' }}>
              {cleanBio || 'No verified biography has been added yet.'}
            </p>

            {(youtubeLink || socialLinks.length > 0) && (
              <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                {youtubeLink && (
                  <a
                    href={youtubeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-1.5 rounded-full text-xs font-extrabold"
                    style={{ backgroundColor: '#dc2626', color: '#ffffff' }}
                  >
                    Official YouTube →
                  </a>
                )}
                {socialLinks.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-1.5 rounded-full text-xs font-bold border"
                    style={{ borderColor: 'rgba(245, 173, 66, 0.5)', color: '#fef3c7' }}
                  >
                    Official Link →
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="cr-card border rounded-3xl p-6 shadow-sm">
          <h2 className="cr-heading text-xl font-extrabold mb-4">
            Songs by {artist.name} ({artist.songs.length})
          </h2>
          {artist.songs.length === 0 ? (
            <p className="cr-subtext text-sm">No published songs linked to this artist yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {artist.songs.map((song) => (
                <Link
                  key={song.id}
                  href={`/song/${song.slug}`}
                  className="cr-song-row border rounded-2xl p-4 flex items-center justify-between gap-3 transition"
                >
                  <div className="min-w-0">
                    <p className="cr-heading text-sm font-extrabold truncate">{song.title}</p>
                    <p className="cr-subtext text-xs mt-0.5">{song.language}</p>
                  </div>
                  <span className="cr-open-btn px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">
                    Lyrics →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
