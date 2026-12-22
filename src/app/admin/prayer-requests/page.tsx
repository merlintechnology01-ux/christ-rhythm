import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import AdminPrayerRequestsClient, {
  type PrayerRequestItem,
} from '@/components/admin/AdminPrayerRequestsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPrayerRequestsPage() {
  let isAdmin = false;
  let isSignedIn = false;

  try {
    const authModule = await import('next-auth');
    const authOptionsModule = await import('@/lib/auth').catch(() => null);
    const session =
      authOptionsModule && 'authOptions' in authOptionsModule
        ? await authModule.getServerSession(
            authOptionsModule.authOptions as never
          )
        : await authModule.getServerSession();

    isSignedIn = Boolean(session);
    const role = (session as { user?: { role?: string } } | null)?.user?.role;
    isAdmin = role === 'ADMIN';
  } catch {
    isAdmin = false;
  }

  if (!isSignedIn || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071930] px-4 text-slate-100">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#0d2240] p-6 text-center shadow-xl">
          <h1 className="text-xl font-bold text-white">Admin Access Required</h1>
          <p className="mt-2 text-sm text-slate-300">
            Please sign in with an ADMIN account to view submitted prayer requests.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/auth/login"
              className="rounded-lg bg-[#f5ad42] px-4 py-2 text-sm font-semibold text-[#071930] hover:bg-amber-300"
            >
              Sign In
            </Link>
            <Link
              href="/admin"
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
            >
              Back to Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let items: PrayerRequestItem[] = [];
  let setupRequired = false;
  let errorMessage: string | null = null;

  try {
    const prayerDelegate = (prisma as unknown as Record<string, unknown>)
      .prayerRequest as
      | {
          findMany: (args: unknown) => Promise<
            Array<{
              id: number;
              name: string | null;
              message: string;
              isPrivate: boolean;
              createdAt: Date | string;
            }>
          >;
        }
      | undefined;

    if (!prayerDelegate || typeof prayerDelegate.findMany !== 'function') {
      setupRequired = true;
      errorMessage =
        'model PrayerRequest is not yet added to prisma/schema.prisma.';
    } else {
      const rows = await prayerDelegate.findMany({
        orderBy: { createdAt: 'desc' },
        take: 200,
      });
      items = rows.map((row) => ({
        id: row.id,
        name: row.name,
        message: row.message,
        isPrivate: row.isPrivate,
        createdAt:
          row.createdAt instanceof Date
            ? row.createdAt.toISOString()
            : String(row.createdAt),
      }));
    }
  } catch (err) {
    console.error('AdminPrayerRequestsPage error:', err);
    setupRequired = true;
    errorMessage =
      'Could not load prayer_requests from the database. Make sure you ran npx prisma db push && npx prisma generate.';
  }

  return (
    <AdminPrayerRequestsClient
      initialItems={items}
      setupRequired={setupRequired}
      errorMessage={errorMessage}
    />
  );
}
