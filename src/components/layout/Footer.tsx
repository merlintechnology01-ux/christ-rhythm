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
        setStatusMsg('Subscribed! God bless you.');
      } else {
        setStatusMsg('Already subscribed or invalid email.');
      }
    } catch {
      setStatusMsg('Could not subscribe right now.');
    }
  };

  return (
    <footer className="bg-[#06295c] text-white pt-10 pb-6 border-t border-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-blue-900 items-start">
        <div>
          <h3 className="text-lg font-extrabold text-[#f8c146]">✝ Christ Rhythm</h3>
          <p className="text-xs text-slate-300 mt-2 leading-relaxed">
            Worship • Praise • Be Blessed. Discover Tamil, Malayalam, Hindi, Telugu &amp; English Christian worship songs, Bible study plans, 1000 praises, and Christ Kids activities.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Quick Links</h4>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-[#f8c146] transition">Home</Link>
            <Link href="/songs" className="hover:text-[#f8c146] transition">Songs</Link>
            <Link href="/bible" className="hover:text-[#f8c146] transition">Bible</Link>
            <Link href="/kids" className="hover:text-[#f8c146] transition">Christ Kids</Link>
            <Link href="/praises" className="hover:text-[#f8c146] transition">1000 Praises</Link>
            <Link href="/daily-manna" className="hover:text-[#f8c146] transition">Daily Manna</Link>
            <Link href="/contact" className="hover:text-[#f8c146] transition">Contact Us</Link>
          </div>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h4 className="text-base font-extrabold text-white">Stay Connected</h4>
            <p className="text-xs text-slate-400 mt-0.5">Follow us for more blessings!</p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={SOCIAL_LINKS.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="w-10 h-10 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold flex items-center justify-center transition shadow-sm"
            >
              YT
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center transition shadow-sm"
            >
              FB
            </a>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-extrabold flex items-center justify-center transition shadow-sm"
            >
              IG
            </a>
            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center transition shadow-sm"
            >
              WA
            </a>
          </div>

          <form onSubmit={handleSubscribe} className="space-y-2.5 pt-1">
            <label className="block text-xs font-bold text-slate-200">
              Subscribe to our Newsletter
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#f8c146]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#06295c] hover:bg-blue-900 border border-blue-700 text-white text-xs font-extrabold transition"
            >
              Subscribe
            </button>
            {statusMsg && <p className="text-[11px] text-amber-300">{statusMsg}</p>}
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} Christ Rhythm — Worship • Praise • Be Blessed.
      </div>
    </footer>
  );
}
