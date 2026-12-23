import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminDuplicateSongsClient from '@/components/admin/AdminDuplicateSongsClient';

export const dynamic = 'force-dynamic';

export default async function AdminDuplicateSongsPage() {
  const authOptionsModule = await import('@/lib/auth').catch(() => null);
  const session =
    authOptionsModule && 'authOptions' in authOptionsModule
      ? await getServerSession(authOptionsModule.authOptions as never)
      : await getServerSession();
  const role = (session as { user?: { role?: string } } | null)?.user?.role;

  if (!session || role !== 'ADMIN') {
    redirect('/admin');
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full">
        <AdminDuplicateSongsClient />
      </main>
    </div>
  );
}
