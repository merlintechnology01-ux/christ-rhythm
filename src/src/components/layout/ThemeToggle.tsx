'use client';

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [mode, setMode] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cr-theme');
      const initial = saved === 'light' ? 'light' : 'dark';
      setMode(initial);
      document.documentElement.classList.toggle('cr-light', initial === 'light');
      document.documentElement.classList.toggle('cr-dark', initial === 'dark');
    } catch {}
  }, []);

  const toggle = () => {
    const next = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    document.documentElement.classList.toggle('cr-light', next === 'light');
    document.documentElement.classList.toggle('cr-dark', next === 'dark');
    try {
      localStorage.setItem('cr-theme', next);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle Day / Night Mode"
      className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 inline-flex items-center gap-2 rounded-full bg-[#171a21] border border-slate-700 hover:border-[#f5ad42] px-4 py-2 text-xs font-bold text-white shadow-xl transition"
    >
      <span className="text-sm leading-none">{mode === 'dark' ? '☀️' : '🌙'}</span>
      <span>{mode === 'dark' ? 'Day Mode' : 'Night Mode'}</span>
    </button>
  );
}
