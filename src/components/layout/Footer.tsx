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
    <footer className="bg-[#06295c] text-white pt-6 pb-4 border-t border-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Top Row: Brand & Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <h3 className="text-base font-extrabold text-[#f8c146]">✝ Christ Rhythm</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Worship • Praise • Be Blessed. Tamil, Malayalam, Hindi, Telugu &amp; English Christian songs, Bible study plans, 1000 praises, and Christ Kids.
            </p>
          </div>

          <div className="md:text-right">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-200 mb-2">
              Quick Links
            </h4>
            <div className="flex flex-wrap md:justify-end gap-x-4 gap-y-1.5 text-xs text-slate-300">
              <Link href="/" className="hover:text-[#f8c146] transition">Home</Link>
              <Link href="/songs" className="hover:text-[#f8c146] transition">Songs</Link>
              <Link href="/bible" className="hover:text-[#f8c146] transition">Bible</Link>
              <Link href="/kids" className="hover:text-[#f8c146] transition">Christ Kids</Link>
              <Link href="/praises" className="hover:text-[#f8c146] transition">1000 Praises</Link>
              <Link href="/daily-manna" className="hover:text-[#f8c146] transition">Daily Manna</Link>
              <Link href="/contact" className="hover:text-[#f8c146] transition">Contact Us</Link>
            </div>
          </div>
        </div>

        {/* Wide Horizontal Stay Connected Bar */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl px-5 py-3.5 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="text-center lg:text-left shrink-0">
            <h4 className="text-sm font-extrabold text-white">Stay Connected</h4>
            <p className="text-[11px] text-slate-400">Follow us for more blessings!</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={SOCIAL_LINKS.youtube}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold transition shadow-sm"
            >
              YT • YouTube
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition shadow-sm"
            >
              FB • Facebook
            </a>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-extrabold transition shadow-sm"
            >
              IG • Instagram
            </a>
            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold transition shadow-sm"
            >
              WA • WhatsApp
            </a>
          </div>

          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row items-center gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full sm:w-56 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#f8c146]"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#06295c] hover:bg-blue-900 border border-blue-700 text-white text-xs font-extrabold transition shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>

        {statusMsg && (
          <p className="text-center text-xs font-bold text-amber-300">{statusMsg}</p>
        )}

        {/* Copyright */}
        <div className="pt-3 border-t border-blue-900 text-center text-[11px] text-slate-400">
          &copy; {new Date().getFullYear()} Christ Rhythm — Worship • Praise • Be Blessed.
        </div>
      </div>
    </footer>
  );
}
