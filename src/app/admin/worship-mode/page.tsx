import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import AdminWorshipModeClient, {
  type AdminWorshipSong,
} from '@/components/admin/AdminWorshipModeClient';

export const dynamic = 'force-dynamic';

function hasWorshipTag(tags: string | null): boolean {
  if (!tags) return false;
  return tags
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .includes('worship_featured');
}

export default async function AdminWorshipModePage() {
  let isAdmin = false;
  try {
    const authModule = await import('next-auth');
    const authOptionsModule = await import('@/lib/auth').catch(() => null);
    const session =
      authOptionsModule && 'authOptions' in authOptionsModule
        ? await authModule.getServerSession(
            authOptionsModule.authOptions as never
          )
        : await authModule.getServerSession();
    const role = (session as { user?: { role?: string } } | null)?.user?.role;
    isAdmin = Boolean(session && role === 'ADMIN');
  } catch {
    isAdmin = false;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071930] px-4 text-slate-100">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#0d2240] p-6 text-center shadow-xl">
          <h1 className="text-xl font-bold text-white">Admin Access Required</h1>
          <p className="mt-2 text-sm text-slate-300">
            Please sign in with an ADMIN account to manage Worship Mode.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/auth/login"
              className="rounded-lg bg-[#f5ad42] px-4 py-2 text-sm font-semibold text-[#071930]"
            >
              Sign In
            </Link>
            <Link
              href="/admin"
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white"
            >
              Back to Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const dbSongs = await prisma.song.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ createdAt: 'desc' }],
    take: 250,
    select: {
      id: true,
      title: true,
      slug: true,
      language: true,
      tags: true,
      chords: true,
      artist: { select: { name: true } },
    },
  });

  const initialSongs: AdminWorshipSong[] = dbSongs.map((s) => ({
    id: s.id,
    title: s.title,
    slug: s.slug,
    language: s.language || 'Tamil',
    artistName: s.artist?.name || 'Christ Rhythm',
    hasChords: Boolean(s.chords && s.chords.trim().length > 0),
    featured: hasWorshipTag(s.tags),
  }));

  initialSongs.sort((a, b) => Number(b.featured) - Number(a.featured));

  return <AdminWorshipModeClient initialSongs={initialSongs} />;
}
