'use client';

import Link from 'next/link';
import AdminSubNav from './AdminSubNav';

export interface ArtistSubmissionItem {
  id: number;
  name: string;
  language: string;
  bio: string | null;
  photoUrl: string | null;
  youtubeUrl: string | null;
  socialLinks: string | null;
  createdAt: string;
}

interface Props {
  items: ArtistSubmissionItem[];
  setupRequired: boolean;
  errorMessage?: string | null;
}

export default function AdminArtistSubmissionsClient({
  items,
  setupRequired,
  errorMessage,
}: Props) {
  return (
    <div className="min-h-screen bg-[#071930] px-4 py-8 text-slate-100 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">
              Artist Profile Submissions
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Review public submissions sent through /artists/submit before adding them to Featured Artists.
            </p>
          </div>
          <Link
            href="/artists"
            className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/20"
          >
            View Artists Page
          </Link>
        </div>

        <AdminSubNav />

        {setupRequired && (
          <div className="mb-6 rounded-xl border border-amber-400/50 bg-amber-950/40 p-5 text-amber-100">
            <h2 className="text-base font-semibold text-amber-300">
              Database table setup required
            </h2>
            <p className="mt-1 text-sm">
              {errorMessage ||
                'The ArtistSubmission table is not created yet.'}
            </p>
            <p className="mt-2 text-xs text-amber-200/90">
              Add <code>model ArtistSubmission</code> to{' '}
              <code>prisma/schema.prisma</code> and run{' '}
              <code>npx prisma db push && npx prisma generate</code>.
            </p>
          </div>
        )}

        {!setupRequired && items.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-8 text-center text-slate-300">
            No artist submissions yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-white/10 bg-[#0d2240] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">
                      {item.name}
                    </h2>
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
                      {item.language}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                {item.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    {item.bio}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#f5ad42]">
                  {item.youtubeUrl && (
                    <a
                      href={item.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline"
                    >
                      YouTube Link
                    </a>
                  )}
                  {item.photoUrl && (
                    <a
                      href={item.photoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline"
                    >
                      Photo URL
                    </a>
                  )}
                  {item.socialLinks && (
                    <span className="text-slate-300">
                      Social: {item.socialLinks}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
