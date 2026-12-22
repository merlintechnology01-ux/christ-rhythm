import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import AdminArtistSubmissionsClient, {
  type ArtistSubmissionItem,
} from '@/components/admin/AdminArtistSubmissionsClient';

export const dynamic = 'force-dynamic';

export default async function AdminArtistSubmissionsPage() {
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
            Please sign in with an ADMIN account to review artist submissions.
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

  let items: ArtistSubmissionItem[] = [];
  let setupRequired = false;
  let errorMessage: string | null = null;

  try {
    const delegate = (prisma as unknown as Record<string, unknown>)
      .artistSubmission as
      | {
          findMany: (args: unknown) => Promise<
            Array<{
              id: number;
              name: string;
              language: string;
              bio: string | null;
              photoUrl: string | null;
              youtubeUrl: string | null;
              socialLinks: string | null;
              createdAt: Date | string;
            }>
          >;
        }
      | undefined;

    if (!delegate || typeof delegate.findMany !== 'function') {
      setupRequired = true;
      errorMessage =
        'model ArtistSubmission is not yet added to prisma/schema.prisma.';
    } else {
      const rows = await delegate.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
      });
      items = rows.map((row) => ({
        id: row.id,
        name: row.name,
        language: row.language,
        bio: row.bio,
        photoUrl: row.photoUrl,
        youtubeUrl: row.youtubeUrl,
        socialLinks: row.socialLinks,
        createdAt:
          row.createdAt instanceof Date
            ? row.createdAt.toISOString()
            : String(row.createdAt),
      }));
    }
  } catch (err) {
    console.error('AdminArtistSubmissionsPage error:', err);
    setupRequired = true;
    errorMessage =
      'Could not load artist_submissions from the database. Make sure you ran npx prisma db push && npx prisma generate.';
  }

  return (
    <AdminArtistSubmissionsClient
      items={items}
      setupRequired={setupRequired}
      errorMessage={errorMessage}
    />
  );
}
