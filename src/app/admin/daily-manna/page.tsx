import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import AdminDailyMannaClient, {
  type DailyVerseRow,
} from '@/components/admin/AdminDailyMannaClient';

export const dynamic = 'force-dynamic';

export default async function AdminDailyMannaPage() {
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
            Please sign in with an ADMIN account to edit Daily Manna verses.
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

  const rows = await prisma.dailyVerse.findMany({
    orderBy: { verseDate: 'desc' },
    take: 30,
  });

  const initialVerses: DailyVerseRow[] = rows.map((r) => ({
    id: r.id,
    verse: r.verse,
    reference: r.reference,
    devotional: r.devotional,
    verseDate: r.verseDate.toISOString().slice(0, 10),
  }));

  return <AdminDailyMannaClient initialVerses={initialVerses} />;
}
