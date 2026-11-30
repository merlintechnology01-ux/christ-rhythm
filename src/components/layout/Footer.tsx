'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer className="bg-[#06295c] text-white py-8 border-t border-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-300">
        <p>&copy; {new Date().getFullYear()} Christ Rhythm — Worship • Praise • Be Blessed.</p>
        <div className="flex gap-5">
          <Link href="/songs" className="hover:text-[#f8c146]">Songs</Link>
          <Link href="/praises" className="hover:text-[#f8c146]">1000 Praises</Link>
          <Link href="/daily-manna" className="hover:text-[#f8c146]">Daily Manna</Link>
          <Link href="/contact" className="hover:text-[#f8c146]">Contact Us</Link>
        </div>
      </div>
    </footer>
  );
}
