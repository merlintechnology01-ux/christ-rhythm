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
    <footer className="bg-gradient-to-b from-[#0b2444] to-[#071930] text-slate-100 border-t-2 border-[#f5ad42] pt-10 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-white/10">
          {/* Brand + Newsletter */}
          <div className="sm:col-span-2 lg:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#f5ad42] text-[#071930] flex items-center justify-center font-extrabold text-xl shadow-sm shrink-0">
                ✝
              </div>
              <div>
                <span className="block text-xl font-extrabold tracking-tight text-white leading-none">
                  Christ Rhythm
                </span>
                <span className="block text-[11px] font-medium text-amber-200/80 mt-0.5">
                  Worship • Praise • Be Blessed
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-300 max-w-sm leading-relaxed">
              Multilingual Christian song lyrics across 10 Indian languages, chords, Bible, Daily Manna, 1000 Praises &amp; Christ Kids.
            </p>

            <form onSubmit={handleSubscribe} className="pt-1 flex flex-wrap items-center gap-2 max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email..."
                className="flex-1 min-w-[180px] px-3.5 py-2 rounded-full bg-[#0f2f57] border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#f5ad42]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#f5ad42] hover:bg-amber-300 text-[#071930] text-sm font-extrabold transition shrink-0"
              >
                Subscribe
              </button>
            </form>
            {statusMsg && <p className="text-xs font-semibold text-amber-300">{statusMsg}</p>}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-extrabold text-[#f5ad42] mb-3 tracking-wide">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-200">
              <li><Link href="/" className="hover:text-[#f5ad42] transition">Home</Link></li>
              <li><Link href="/songs" className="hover:text-[#f5ad42] transition">Songs</Link></li>
              <li><Link href="/chords" className="hover:text-[#f5ad42] transition">Chords</Link></li>
              <li><Link href="/daily-manna" className="hover:text-[#f5ad42] transition">Daily Manna</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-extrabold text-[#f5ad42] mb-3 tracking-wide">Resources</h4>
            <ul className="space-y-2 text-sm text-slate-200">
              <li><Link href="/1000-praises" className="hover:text-[#f5ad42] transition">1000 Praises</Link></li>
              <li><Link href="/bible" className="hover:text-[#f5ad42] transition">Bible</Link></li>
              <li><Link href="/quiz" className="hover:text-[#f5ad42] transition">Bible Quiz</Link></li>
              <li><Link href="/kids" className="hover:text-[#f5ad42] transition">Christ Kids</Link></li>
            </ul>
          </div>

          {/* Support & Social */}
          <div>
            <h4 className="text-sm font-extrabold text-[#f5ad42] mb-3 tracking-wide">Support</h4>
            <ul className="space-y-2 text-sm text-slate-200 mb-4">
              <li><Link href="/contact" className="hover:text-[#f5ad42] transition">Contact Us</Link></li>
              <li><Link href="/ppt-request" className="hover:text-[#f5ad42] transition">PPT Request</Link></li>
            </ul>

            <h4 className="text-sm font-extrabold text-[#f5ad42] mb-2.5 tracking-wide">Follow Us</h4>
            <div className="flex items-center gap-2.5">
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center transition"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8l5.2 3.2-5.2 3.2z"/></svg>
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-blue-600 text-white flex items-center justify-center transition"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M13.5 9H16V6h-2.5C11.6 6 10 7.6 10 9.5V11H8v3h2v7h3v-7h2.3l.7-3H13v-1.5c0-.3.2-.5.5-.5z"/></svg>
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-pink-600 text-white flex items-center justify-center transition"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm5.5-.9a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z"/></svg>
              </a>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-emerald-600 text-white flex items-center justify-center transition"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.1-1.8 1.2-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.7-3-1.3-5-4.4-5.1-4.6-.1-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .9 2.1.1.2.1.3 0 .5-.1.2-.2.3-.3.5l-.4.5c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.3.7-.2.3.1 1.8.8 2.1 1 .3.2.5.2.6.4.1.2.1.9-.1 1.5z"/></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-slate-300/80">
          <span>© 2026 Christ Rhythm. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-[#f5ad42] transition">Contact</Link>
            <span>|</span>
            <Link href="/songs" className="hover:text-[#f5ad42] transition">Browse Songs</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
