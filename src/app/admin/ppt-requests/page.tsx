'use client';

import { useEffect, useState } from 'react';

interface Row {
  id: number;
  name: string;
  email: string;
  pack: string;
  language: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export default function AdminPptRequestsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ppt/bulk-request', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.requests)) setRows(data.requests);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    const res = await fetch('/api/ppt/bulk-request', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setMsg(status === 'APPROVED' ? 'Approved!' : 'Rejected.');
      load();
    }
  };

  const del = async (id: number) => {
    if (!confirm('Delete this PPT request?')) return;
    const res = await fetch(`/api/ppt/bulk-request?id=${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Bulk PPT Requests ({rows.length})</h1>
          <p className="text-xs text-slate-500">Approve or reject 50 / 100 Bulk PPT Song requests.</p>
        </div>
        <button type="button" onClick={load} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-[#06295c]">
          Refresh
        </button>
      </div>
      {msg && <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-[#06295c]">{msg}</div>}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-500">Loading...</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-slate-500">No bulk PPT requests yet.</p>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b text-left text-slate-600">
                <th className="p-2">Name</th>
                <th className="p-2">Email</th>
                <th className="p-2">Language</th>
                <th className="p-2">Pack</th>
                <th className="p-2">Status</th>
                <th className="p-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-2 font-bold text-slate-900">{r.name}</td>
                  <td className="p-2 text-slate-600">{r.email}</td>
                  <td className="p-2">{r.language}</td>
                  <td className="p-2 font-semibold">{r.pack === 'ALL' ? 'All' : r.pack} PPT</td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800'
                      : r.status === 'REJECTED' ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{r.status}</span>
                  </td>
                  <td className="p-2 text-right space-x-1 whitespace-nowrap">
                    {r.status !== 'APPROVED' && (
                      <button type="button" onClick={() => act(r.id, 'APPROVED')} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">
                        Approve
                      </button>
                    )}
                    {r.status !== 'REJECTED' && (
                      <button type="button" onClick={() => act(r.id, 'REJECTED')} className="px-2.5 py-1 rounded bg-amber-500 text-white font-bold">
                        Reject
                      </button>
                    )}
                    <button type="button" onClick={() => del(r.id)} className="px-2.5 py-1 rounded bg-rose-100 text-rose-700 font-bold">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
