'use client';

import { useEffect, useState } from 'react';

interface ReqRow {
  id: number;
  name: string;
  email: string;
  pack: string;
  language: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

export default function AdminChordRequestsPanel() {
  const [rows, setRows] = useState<ReqRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/chords/pdf-request', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data?.requests)) setRows(data.requests);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch('/api/chords/pdf-request', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setMsg(status === 'APPROVED' ? 'Approved! User can download PDF now.' : 'Request rejected.');
        load();
      }
    } catch {
      // ignore
    }
  };

  const removeRow = async (id: number) => {
    if (!confirm('Delete this request?')) return;
    try {
      const res = await fetch(`/api/chords/pdf-request?id=${id}`, { method: 'DELETE' });
      if (res.ok) load();
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#06295c]">
            Chords PDF Download Requests ({rows.length})
          </h2>
          <p className="text-xs text-slate-500">
            Users must enter their Name &amp; Email and get your approval before downloading 50 / 100 Chords PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#06295c]"
        >
          Refresh
        </button>
      </div>

      {msg && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-xs font-bold text-[#06295c]">
          {msg}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-slate-500">Loading requests...</p>
      ) : rows.length === 0 ? (
        <p className="text-xs text-slate-500">No PDF download requests yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600 border-b border-slate-200">
                <th className="p-2.5 font-bold">Name</th>
                <th className="p-2.5 font-bold">Email</th>
                <th className="p-2.5 font-bold">Pack</th>
                <th className="p-2.5 font-bold">Status</th>
                <th className="p-2.5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-2.5 font-bold text-slate-900">{r.name}</td>
                  <td className="p-2.5 text-slate-600">{r.email}</td>
                  <td className="p-2.5 font-semibold">{r.pack === 'ALL' ? 'All Chords' : `${r.pack} Chords`}</td>
                  <td className="p-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-2.5 text-right space-x-1.5 whitespace-nowrap">
                    {r.status !== 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(r.id, 'APPROVED')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      >
                        Approve (OK)
                      </button>
                    )}
                    {r.status !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(r.id, 'REJECTED')}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeRow(r.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
