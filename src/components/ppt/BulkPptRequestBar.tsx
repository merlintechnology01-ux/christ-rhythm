'use client';

import { useState } from 'react';

const LANGS = [
  'Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi',
  'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese',
];

export default function BulkPptRequestBar() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pack, setPack] = useState<'50' | '100' | 'ALL'>('50');
  const [language, setLanguage] = useState('Tamil');
  const [status, setStatus] = useState<'IDLE' | 'PENDING' | 'APPROVED' | 'REJECTED'>('IDLE');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/ppt/bulk-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), pack, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data?.error || 'Request failed.');
      } else {
        setStatus(data.status === 'APPROVED' ? 'APPROVED' : 'PENDING');
        setMsg(data.message || 'Request sent!');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setBusy(false);
    }
  };

  const checkOk = async () => {
    if (!email.trim()) { setMsg('Enter email first.'); return; }
    setBusy(true);
    try {
      const res = await fetch(`/api/ppt/bulk-request?email=${encodeURIComponent(email.trim())}`, { cache: 'no-store' });
      const data = await res.json();
      if (data?.approved) {
        setStatus('APPROVED');
        setMsg('Approved! Contact/email pack ready or download song list below.');
      } else if (data?.request?.status === 'REJECTED') {
        setStatus('REJECTED');
        setMsg('Declined by Admin.');
      } else if (data?.request?.status === 'PENDING') {
        setStatus('PENDING');
        setMsg('Waiting for Admin OK.');
      } else {
        setMsg('No request found.');
      }
    } catch {
      setMsg('Could not check.');
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-white border border-amber-300 px-3 py-1.5 shadow-sm">
        <span className="text-[11px] font-bold text-[#06295c]">Bulk PPT Songs (50 / 100)</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-2.5 py-0.5 rounded-full bg-[#06295c] hover:bg-blue-900 text-white text-[11px] font-bold"
        >
          Request
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white border border-amber-300 shadow-sm p-3 space-y-2 max-w-3xl">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#06295c]">Bulk PPT Song Request (Admin Approval)</span>
        <button type="button" onClick={() => setOpen(false)} className="text-xs font-bold text-slate-400 hover:text-slate-600">
          Close
        </button>
      </div>
      <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs flex-1 min-w-[110px]"
        />
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email ID"
          className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs flex-1 min-w-[150px]"
        />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white"
        >
          {LANGS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select
          value={pack}
          onChange={(e) => setPack(e.target.value as '50' | '100' | 'ALL')}
          className="px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white"
        >
          <option value="50">50 PPT</option>
          <option value="100">100 PPT</option>
          <option value="ALL">All PPT</option>
        </select>
        <button
          type="submit"
          disabled={busy}
          className="px-3 py-1 rounded-lg bg-[#06295c] text-white text-xs font-bold disabled:opacity-60"
        >
          Send
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={checkOk}
          className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#06295c] text-xs font-bold"
        >
          Check OK
        </button>
      </form>
      {msg && (
        <div className={`text-[11px] font-bold ${status === 'APPROVED' ? 'text-emerald-700' : status === 'REJECTED' ? 'text-rose-700' : 'text-amber-700'}`}>
          {msg}
        </div>
      )}
    </div>
  );
}
