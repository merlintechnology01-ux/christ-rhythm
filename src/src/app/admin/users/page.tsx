import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import UserManagerClient from '@/components/admin/UserManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role || 'USER';
  if (role !== 'ADMIN') {
    redirect('/admin');
  }

  const users = await prisma.user.findMany({
    orderBy: [{ lastLoginAt: 'desc' }, { createdAt: 'desc' }],
  });

  const loggedInCount = users.filter((u) => Boolean(u.lastLoginAt)).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Users &amp; Team Passwords</h1>
        <p className="text-sm text-slate-500">Create Editor/Admin passwords and track login activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-400">Total Users</p>
          <p className="text-3xl font-extrabold text-[#06295c] mt-1">{users.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-400">Logged In</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{loggedInCount}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-400">Never Logged In</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">{users.length - loggedInCount}</p>
        </div>
      </div>

      <UserManagerClient users={users} currentUserRole={role} />
    </div>
  );
}
