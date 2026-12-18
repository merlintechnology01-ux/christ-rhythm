'use client';

import { useState } from 'react';

interface ChordSongItem {
  id: number;
  title: string;
  tamilTitle?: string | null;
  language: string;
  chords: string;
  artistName: string;
}

export default function ChordsPdfGate({
  songs,
  activeLanguage,
}: {
  songs: ChordSongItem[];
  activeLanguage: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pack, setPack] = useState<'50' | '100' | 'ALL'>('50');
  const [status, setStatus] = useState<'IDLE' | 'PENDING' | 'APPROVED' | 'REJECTED'>('IDLE');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      const res = await fetch('/api/chords/pdf-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          pack,
          language: activeLanguage || 'All',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data?.error || 'Could not submit request.');
      } else {
        setStatus(data.status === 'APPROVED' ? 'APPROVED' : 'PENDING');
        setMessage(data.message || 'Request submitted!');
      }
    } catch {
      setMessage('Network error submitting request.');
    } finally {
      setBusy(false);
    }
  };

  const handleCheckApproval = async () => {
    if (!email.trim()) {
      setMessage('Enter the email you used for your request first.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/chords/pdf-request?email=${encodeURIComponent(email.trim())}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data?.approved) {
        setStatus('APPROVED');
        setMessage('Approved! Click "Download Chords PDF" below.');
      } else if (data?.request?.status === 'REJECTED') {
        setStatus('REJECTED');
        setMessage('Your request was declined by Admin.');
      } else if (data?.request?.status === 'PENDING') {
        setStatus('PENDING');
        setMessage('Still waiting for Admin approval.');
      } else {
        setStatus('IDLE');
        setMessage('No request found for that email yet.');
      }
    } catch {
      setMessage('Could not check approval right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadPdf = () => {
    const limit = pack === '50' ? 50 : pack === '100' ? 100 : songs.length;
    const selected = songs.slice(0, limit);
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      alert('Please allow pop-ups to save/print the Chords PDF.');
      return;
    }
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const blocks = selected
      .map(
        (s, idx) => `
      <div class="card">
        <h3>${idx + 1}. ${esc(s.title)}${s.tamilTitle ? ` — ${esc(s.tamilTitle)}` : ''}</h3>
        <div class="meta">${esc(s.language)} • ${esc(s.artistName)}</div>
        <pre>${esc(s.chords)}</pre>
      </div>`
      )
      .join('');
    win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Christ Rhythm — ${pack === 'ALL' ? 'All' : pack} Song Chords PDF</title>
<style>
  body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
  h1 { color: #06295c; margin: 0 0 4px; }
  .sub { font-size: 12px; color: #475569; margin-bottom: 20px; }
  .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; margin-bottom: 14px; page-break-inside: avoid; }
  h3 { margin: 0 0 4px; color: #06295c; font-size: 15px; }
  .meta { font-size: 11px; color: #64748b; margin-bottom: 8px; }
  pre { background: #f8fafc; padding: 10px; border-radius: 6px; font-family: Consolas, monospace; font-size: 12px; white-space: pre-wrap; margin: 0; }
  @media print { .no-print { display: none; } }
</style>
</head>
<body>
  <button class="no-print" onclick="window.print()" style="padding:8px 16px;background:#06295c;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;margin-bottom:16px;">Save / Print PDF</button>
  <h1>Christ Rhythm — Song Chords Collection</h1>
  <div class="sub">Prepared for ${esc(name || email)} • ${selected.length} Songs • Language: ${esc(activeLanguage || 'All')}</div>
  ${blocks}
  <script>window.onload = () => setTimeout(() => window.print(), 300);</script>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div className="bg-white rounded-2xl border border-amber-300 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#06295c]">
            Download Chords PDF (50 / 100 Songs)
          </h2>
          <p className="text-xs text-slate-600">
            Enter your Name &amp; Email ID to request PDF download access. Once Admin approves, you can download immediately.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-amber-100 text-[#06295c] text-xs font-bold">
          {songs.length} Chords Available
        </span>
      </div>

      <form onSubmit={handleRequest} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Your Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Email ID *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Chords Pack</label>
          <select
            value={pack}
            onChange={(e) => setPack(e.target.value as '50' | '100' | 'ALL')}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="50">50 Chords PDF</option>
            <option value="100">100 Chords PDF</option>
            <option value="ALL">All Available Chords ({songs.length})</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={busy}
            className="flex-1 px-4 py-2 rounded-xl bg-[#06295c] hover:bg-blue-900 text-white text-xs font-extrabold disabled:opacity-60"
          >
            Request PDF
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleCheckApproval}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#06295c] text-xs font-bold"
          >
            Check OK
          </button>
        </div>
      </form>

      {message && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-bold ${
            status === 'APPROVED'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : status === 'REJECTED'
              ? 'bg-rose-50 border border-rose-200 text-rose-800'
              : 'bg-amber-50 border border-amber-200 text-[#06295c]'
          }`}
        >
          {message}
        </div>
      )}

      {status === 'APPROVED' && (
        <div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold transition"
          >
            Download Chords PDF ({pack === 'ALL' ? songs.length : Math.min(Number(pack), songs.length)} Songs)
          </button>
        </div>
      )}
    </div>
  );
}
