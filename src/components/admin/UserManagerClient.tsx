'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function UserManagerClient({
  users,
  currentUserRole,
}: {
  users: any[];
  currentUserRole: string;
}) {
  const router = useRouter();
  const isAdmin = currentUserRole === 'ADMIN';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'EDITOR' | 'ADMIN' | 'USER'>('EDITOR');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(`Created ${data.role} account: ${data.email}`);
        setName('');
        setEmail('');
        setPassword('');
        router.refresh();
      } else {
        setMsg(data.error || 'Failed to create user');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (id: number, userEmail: string) => {
    const nextPw = prompt(`Enter new password for ${userEmail}:`);
    if (!nextPw || nextPw.trim().length < 4) return;
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: nextPw.trim() }),
    });
    if (res.ok) setMsg(`Password updated for ${userEmail}`);
  };

  const handleRoleChange = async (id: number, nextRole: string) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) router.refresh();
  };

  const handleDelete = async (id: number, userEmail: string) => {
    if (!confirm(`Delete account ${userEmail}?`)) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-6">
      {isAdmin && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold uppercase text-[#06295c]">
            Create Team / Dashboard Account
          </h2>
          {msg && <p className="text-xs font-bold text-blue-700">{msg}</p>}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Staff Name"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@christrythm.com"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="text"
              required
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Set Password"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="EDITOR">EDITOR (Dashboard Work)</option>
              <option value="ADMIN">ADMIN (Full Control)</option>
              <option value="USER">USER (Public Only)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#06295c] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-900"
          >
            {loading ? 'Creating...' : '+ Create Account & Password'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Last Login</th>
                <th className="p-4">Status</th>
                {isAdmin && <th className="p-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-[#06295c]">{u.name}</td>
                  <td className="p-4 text-slate-600">{u.email}</td>
                  <td className="p-4">
                    {isAdmin ? (
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="EDITOR">EDITOR</option>
                        <option value="USER">USER</option>
                      </select>
                    ) : (
                      <span className="text-xs font-bold">{u.role}</span>
                    )}
                  </td>
                  <td className="p-4 text-xs text-slate-600">
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : '—'}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        u.lastLoginAt ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {u.lastLoginAt ? 'Logged In' : 'Never Logged In'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => handleResetPassword(u.id, u.email)}
                        className="text-blue-600 font-bold text-xs hover:underline"
                      >
                        Set Password
                      </button>
                      <button
                        onClick={() => handleDelete(u.id, u.email)}
                        className="text-rose-600 font-bold text-xs hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
