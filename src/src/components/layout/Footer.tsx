'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { SOCIAL_LINKS } from '@/lib/social';

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  if (pathname?.startsWith('/admin')) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatusMsg('Subscribing...');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        setEmail('');
        setStatusMsg('Subscribed!');
      } else {
        setStatusMsg('Already subscribed.');
      }
    } catch {
      setStatusMsg('Error subscribing.');
    }
  };

  return (
    <footer className="bg-black text-white py-5 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-5">
        {/* Left: Brand & Tagline */}
        <div className="text-center md:text-left">
          <h3 className="text-lg font-extrabold tracking-tight text-white">Christ Rhythm</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tamil, Malayalam, Hindi, Telugu &amp; English Songs | Bible | Christ Kids
          </p>
        </div>

        {/* Center: Circular Outlined Social Icons + Compact Email */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2.5">
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-full border border-slate-700 hover:border-blue-500 hover:text-blue-400 flex items-center justify-center text-white transition"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M13.5 9H16V6h-2.5C11.6 6 10 7.6 10 9.5V11H8v3h2v7h3v-7h2.3l.7-3H13v-1.5c0-.3.2-.5.5-.5z"/></svg>
            </a>
            <a
              href={SOCIAL_LINKS.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-full border border-slate-700 hover:border-red-500 hover:text-red-400 flex items-center justify-center text-white transition"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8l5.2 3.2-5.2 3.2z"/></svg>
            </a>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full border border-slate-700 hover:border-pink-500 hover:text-pink-400 flex items-center justify-center text-white transition"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm5.5-.9a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z"/></svg>
            </a>
            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="w-9 h-9 rounded-full border border-slate-700 hover:border-emerald-500 hover:text-emerald-400 flex items-center justify-center text-white transition"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.1-1.8 1.2-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.7-3-1.3-5-4.4-5.1-4.6-.1-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .9 2.1.1.2.1.3 0 .5-.1.2-.2.3-.3.5l-.4.5c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.3.7-.2.3.1 1.8.8 2.1 1 .3.2.5.2.6.4.1.2.1.9-.1 1.5z"/></svg>
            </a>
          </div>

          <form onSubmit={handleSubscribe} className="flex items-center gap-1.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Subscribe email..."
              className="w-36 sm:w-44 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-[11px] font-extrabold transition"
            >
              Subscribe
            </button>
            {statusMsg && <span className="text-[10px] text-amber-300">{statusMsg}</span>}
          </form>
        </div>

        {/* Right: Clean Uppercase Links */}
        <div className="flex flex-wrap justify-center md:justify-end gap-x-4 gap-y-1.5 text-[11px] font-bold uppercase tracking-wider">
          <Link href="/" className="text-amber-400 hover:text-amber-300">Home</Link>
          <Link href="/songs" className="text-slate-300 hover:text-white">Songs</Link>
          <Link href="/bible" className="text-slate-300 hover:text-white">Bible</Link>
          <Link href="/kids" className="text-slate-300 hover:text-white">Christ Kids</Link>
          <Link href="/praises" className="text-slate-300 hover:text-white">1000 Praises</Link>
          <Link href="/contact" className="text-slate-300 hover:text-white">Contact Us</Link>
        </div>
      </div>
    </footer>
  );
}
