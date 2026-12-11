import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminVisibilityManager from '@/components/admin/AdminVisibilityManager';

export const dynamic = 'force-dynamic';

export default async function AdminVisibilityPage() {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    redirect('/auth/login');
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-6 md:p-10 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Hide / Release Controls</h1>
          <p className="text-sm text-slate-400">
            Control which sections are visible on the public website and which ones are hidden.
          </p>
        </div>
        <AdminVisibilityManager />
      </main>
    </div>
  );
}
