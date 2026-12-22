import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import HomepageManagerClient, {
  type SongRow,
} from '@/components/admin/HomepageManagerClient';

export const dynamic = 'force-dynamic';

export default async function HomepageManagerPage() {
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
            Please sign in with an ADMIN account to manage homepage sections.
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

  const [songs, grouped] = await Promise.all([
    prisma.song.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ views: 'desc' }, { createdAt: 'desc' }],
      take: 200,
      select: {
        id: true,
        title: true,
        slug: true,
        language: true,
        tags: true,
        views: true,
      },
    }),
    prisma.song.groupBy({
      by: ['language'],
      where: { status: 'PUBLISHED' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    }),
  ]);

  const initialSongs: SongRow[] = songs.map((s) => ({
    id: s.id,
    title: s.title,
    slug: s.slug,
    language: s.language,
    tags: s.tags,
    views: s.views,
  }));

  const languageCounts = grouped.map((g) => ({
    language: g.language,
    count: g._count.id,
  }));

  return (
    <HomepageManagerClient
      initialSongs={initialSongs}
      languageCounts={languageCounts}
    />
  );
}
