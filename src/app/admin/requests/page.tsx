'use client';

import { useEffect, useMemo, useState } from 'react';

type Kind = 'chords' | 'ppt' | 'songs';

interface ReqRow {
  id: number;
  name: string;
  email: string;
  pack: string;
  language: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  selected_ids?: string | null;
  created_at?: string;
}

interface CatalogItem {
  id: number;
  title: string;
  tamilTitle: string;
  slug: string;
  language: string;
  hasChords: boolean;
  hasPpt: boolean;
}

export default function AdminRequestsPage() {
  const [tab, setTab] = useState<Kind>('chords');
  const [data, setData] = useState<{ chords: ReqRow[]; ppt: ReqRow[]; songs: ReqRow[]; catalog: CatalogItem[] }>({
    chords: [],
    ppt: [],
    songs: [],
    catalog: [],
  });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const [activeReq, setActiveReq] = useState<ReqRow | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('All');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/requests', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) {
        setData({
          chords: Array.isArray(json.chords) ? json.chords : [],
          ppt: Array.isArray(json.ppt) ? json.ppt : [],
          songs: Array.isArray(json.songs) ? json.songs : [],
          catalog: Array.isArray(json.catalog) ? json.catalog : [],
        });
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const rows = data[tab];

  const filteredCatalog = useMemo(() => {
    return data.catalog.filter((s) => {
      if (tab === 'chords' && !s.hasChords) return false;
      if (langFilter !== 'All' && s.language.toLowerCase() !== langFilter.toLowerCase()) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return s.title.toLowerCase().includes(q) || s.tamilTitle.toLowerCase().includes(q);
      }
      return true;
    });
  }, [data.catalog, tab, langFilter, search]);

  const openPicker = (r: ReqRow) => {
    setActiveReq(r);
    const existing = (r.selected_ids || '')
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    setPicked(existing);
    setSearch('');
    setLangFilter(r.language && r.language !== 'All' ? r.language : 'All');
    setMsg('');
  };

  const toggleId = (id: number) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const confirmApprove = async () => {
    if (!activeReq) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: tab,
          id: activeReq.id,
          status: 'APPROVED',
          selectedIds: picked,
        }),
      });
      if (res.ok) {
        setMsg(`Approved ${activeReq.name} (${picked.length} items selected)!`);
        setActiveReq((prev) =>
          prev ? { ...prev, status: 'APPROVED', selected_ids: picked.join(',') } : null
        );
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const rejectReq = async (r: ReqRow) => {
    const res = await fetch('/api/admin/requests', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: tab, id: r.id, status: 'REJECTED', selectedIds: [] }),
    });
    if (res.ok) {
      setMsg(`Rejected request from ${r.name}.`);
      load();
    }
  };

  const deleteReq = async (r: ReqRow) => {
    if (!confirm('Delete this request?')) return;
    const res = await fetch(`/api/admin/requests?kind=${tab}&id=${r.id}`, { method: 'DELETE' });
    if (res.ok) {
      if (activeReq?.id === r.id) setActiveReq(null);
      load();
    }
  };

  const buildMailto = (r: ReqRow, ids: number[]) => {
    const selectedItems = data.catalog.filter((s) => ids.includes(s.id));
    const label = tab === 'chords' ? 'Chords' : tab === 'ppt' ? 'PPT Songs' : 'Bulk Songs';
    const subject = `Christ Rhythm — Your Approved ${label} (${selectedItems.length})`;
    const lines = selectedItems.map(
      (s, i) => `${i + 1}. ${s.title}${s.tamilTitle ? ` (${s.tamilTitle})` : ''} — https://christ-rhythm.vercel.app/song/${s.slug}`
    );
    const body = `Hello ${r.name},\n\nYour request for ${label} has been approved! Here are the ${selectedItems.length} selected items:\n\n${lines.join('\n')}\n\nGod bless you,\nChrist Rhythm Team`;
    return `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const pendingCount = (arr: ReqRow[]) => arr.filter((r) => r.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Request &amp; Accept</h1>
          <p className="text-xs text-slate-500">
            Tick the exact Chords, PPT, or Songs you want to approve and email to each requester.
          </p>
        </div>
        <button type="button" onClick={load} className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#06295c]">
          Refresh
        </button>
      </div>

      {/* 3 Request Tabs */}
      <div className="flex flex-wrap gap-2">
        {([
          ['chords', `Chords Requests (${pendingCount(data.chords)} pending)`],
          ['ppt', `Bulk PPT Requests (${pendingCount(data.ppt)} pending)`],
          ['songs', `Bulk Songs Requests (${pendingCount(data.songs)} pending)`],
        ] as [Kind, string][]).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => { setTab(k); setActiveReq(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === k ? 'bg-[#06295c] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {msg}
        </div>
      )}

      {/* Checkbox Picker Modal/Panel */}
      {activeReq && (
        <div className="bg-white rounded-2xl border-2 border-amber-400 shadow-md p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#06295c]">
                Select {tab === 'chords' ? 'Chords' : tab === 'ppt' ? 'PPT' : 'Songs'} for {activeReq.name} ({activeReq.email})
              </h2>
              <p className="text-xs text-slate-500">
                Requested Pack: <b>{activeReq.pack}</b> • Selected: <b>{picked.length}</b> items
              </p>
            </div>
            <button type="button" onClick={() => setActiveReq(null)} className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold">
              Close
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search song title..."
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs flex-1 min-w-[180px]"
            />
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
            >
              {['All', 'Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'].map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setPicked(filteredCatalog.slice(0, 50).map((s) => s.id))}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#06295c]"
            >
              Tick First 50
            </button>
            <button
              type="button"
              onClick={() => setPicked(filteredCatalog.slice(0, 100).map((s) => s.id))}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#06295c]"
            >
              Tick First 100
            </button>
            <button
              type="button"
              onClick={() => setPicked([])}
              className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700"
            >
              Clear
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
            {filteredCatalog.length === 0 ? (
              <p className="p-4 text-xs text-slate-500 text-center">No matching songs found.</p>
            ) : (
              filteredCatalog.map((s) => (
                <label key={s.id} className="flex items-center gap-3 px-3 py-2 text-xs hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={picked.includes(s.id)}
                    onChange={() => toggleId(s.id)}
                    className="h-4 w-4 accent-[#06295c]"
                  />
                  <span className="font-bold text-slate-900">{s.title}</span>
                  {s.tamilTitle && <span className="text-slate-500">({s.tamilTitle})</span>}
                  <span className="ml-auto px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-600">
                    {s.language}
                  </span>
                </label>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={confirmApprove}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold disabled:opacity-60"
            >
              {saving ? 'Saving...' : `Confirm & Approve (${picked.length} Selected)`}
            </button>
            {picked.length > 0 && (
              <a
                href={buildMailto(activeReq, picked)}
                className="px-5 py-2 rounded-xl bg-[#06295c] hover:bg-blue-900 text-white text-xs font-extrabold"
              >
                Send Email to {activeReq.email}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-500">Loading...</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No requests in this tab yet.</p>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b text-left text-slate-600">
                <th className="p-2.5">Name</th>
                <th className="p-2.5">Email</th>
                <th className="p-2.5">Language</th>
                <th className="p-2.5">Pack</th>
                <th className="p-2.5">Selected</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => {
                const count = (r.selected_ids || '').split(',').filter((x) => x.trim()).length;
                return (
                  <tr key={r.id}>
                    <td className="p-2.5 font-bold text-slate-900">{r.name}</td>
                    <td className="p-2.5 text-slate-600">{r.email}</td>
                    <td className="p-2.5">{r.language}</td>
                    <td className="p-2.5 font-semibold">{r.pack}</td>
                    <td className="p-2.5 font-bold text-[#06295c]">{count} items</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800'
                        : r.status === 'REJECTED' ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                      }`}>{r.status}</span>
                    </td>
                    <td className="p-2.5 text-right space-x-1 whitespace-nowrap">
                      <button type="button" onClick={() => openPicker(r)} className="px-2.5 py-1 rounded bg-[#06295c] text-white font-bold">
                        Select &amp; Approve
                      </button>
                      {r.status !== 'REJECTED' && (
                        <button type="button" onClick={() => rejectReq(r)} className="px-2.5 py-1 rounded bg-amber-500 text-white font-bold">
                          Reject
                        </button>
                      )}
                      <button type="button" onClick={() => deleteReq(r)} className="px-2.5 py-1 rounded bg-rose-100 text-rose-700 font-bold">
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
