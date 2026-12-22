'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function RomanizedBibleNote() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('cr_romanized_note_closed') === '1') {
        setVisible(false);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!visible) return null;

  const handleClose = () => {
    setVisible(false);
    try {
      sessionStorage.setItem('cr_romanized_note_closed', '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      className="relative w-full max-w-[260px] rounded-2xl p-4 text-left shadow-2xl border transition-transform hover:-translate-y-0.5"
      style={{
        background: 'linear-gradient(155deg, #fff9e2 0%, #fef3c7 100%)',
        borderColor: '#fde68a',
        color: '#071930',
      }}
    >
      {/* Top row: book icon + NEW badge + close */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#071930"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 shrink-0"
          >
            <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2Z" />
            <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8Z" />
          </svg>
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide uppercase"
            style={{ backgroundColor: '#f5ad42', color: '#071930' }}
          >
            NEW
          </span>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close Romanized Bible note"
          className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-black hover:bg-amber-200/70 transition cursor-pointer"
          style={{ color: '#071930' }}
        >
          ×
        </button>
      </div>

      <h3 className="text-[17px] font-extrabold leading-tight" style={{ color: '#071930' }}>
        Romanized Bible
      </h3>
      <p className="mt-1 text-xs leading-snug font-medium" style={{ color: '#1e293b' }}>
        Read the Bible in your language using English letters.
      </p>
      <p className="mt-1.5 text-xs font-extrabold" style={{ color: '#071930' }}>
        Tanglish, Hinglish &amp; 8 more
      </p>

      <Link
        href="/bible"
        className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-extrabold shadow-sm hover:brightness-105 transition"
        style={{ background: 'linear-gradient(90deg, #fbbf24 0%, #f5ad42 100%)', color: '#071930' }}
      >
        Explore Now <span aria-hidden="true">→</span>
      </Link>

      {/* Subtle folded bottom-right paper curl */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 right-0 w-5 h-5 pointer-events-none rounded-br-2xl"
        style={{
          background: 'linear-gradient(135deg, #f5ad42 0%, #d98c1f 48%, rgba(255,255,255,0) 50%)',
          opacity: 0.9,
        }}
      />
    </div>
  );
}
