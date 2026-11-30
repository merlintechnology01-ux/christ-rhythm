'use client';

import { useState } from 'react';

export default function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Subscribing...');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('Subscribed!');
        setEmail('');
      } else {
        setStatus(data.error || 'Failed');
      }
    } catch {
      setStatus('Error subscribing.');
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm h-full flex flex-col justify-between">
      <div>
        <h3 className="text-base font-extrabold text-[#06295c]">Stay Connected</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">Follow us for more blessings!</p>
        <div className="flex gap-2 mb-5">
          <span className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">YT</span>
          <span className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">FB</span>
          <span className="w-8 h-8 rounded-full bg-pink-600 text-white flex items-center justify-center text-xs font-bold">IG</span>
          <span className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">WA</span>
        </div>
        <p className="text-xs font-bold text-[#06295c] mb-2">Subscribe to our Newsletter</p>
        <form onSubmit={handleSubmit} className="space-y-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#06295c]"
          />
          <button type="submit" className="w-full bg-[#06295c] text-white py-2 rounded-xl font-bold text-xs hover:bg-blue-900 transition">
            Subscribe
          </button>
          {status && <p className="text-[11px] font-semibold text-[#06295c]">{status}</p>}
        </form>
      </div>
    </div>
  );
}
