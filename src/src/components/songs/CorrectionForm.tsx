'use client';

import { useState } from 'react';

export default function CorrectionForm({ songId, songTitle }: { songId: number; songTitle: string }) {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Submitting...');
    const res = await fetch('/api/corrections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ songId, songTitle, userName, userEmail, message }),
    });
    if (res.ok) {
      setStatus('Thank you! Your correction has been saved for admin review.');
      setMessage('');
    } else {
      setStatus('Failed to submit correction.');
    }
  };

  return (
    <form onSubmit={submit} className="mt-10 pt-8 border-t border-slate-200 space-y-3">
      <h3 className="text-sm font-extrabold text-[#06295c] uppercase">Suggest a Lyrics / Chords Correction</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Your Name (optional)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="Your Email (optional)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
      </div>
      <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe the line or chord correction..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
      <button type="submit" className="bg-[#06295c] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-blue-900">
        Submit Correction
      </button>
      {status && <p className="text-xs font-semibold text-emerald-700">{status}</p>}
    </form>
  );
}
