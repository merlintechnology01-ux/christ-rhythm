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
      aria-label={mode === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
      title={mode === 'dark' ? 'Day Mode' : 'Night Mode'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-700/80 bg-transparent text-slate-200 hover:border-[#f5ad42] hover:text-[#f5ad42] transition shrink-0"
    >
      {mode === 'dark' ? (
        /* Sun icon for switching to Day Mode */
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        /* Minimal crescent moon icon matching reference */
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
