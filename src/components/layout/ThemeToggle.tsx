'use client';

import { useEffect, useState } from 'react';

function applyTheme(next: 'dark' | 'light') {
  const root = document.documentElement;
  root.classList.toggle('cr-light', next === 'light');
  root.classList.toggle('cr-dark', next === 'dark');
  root.setAttribute('data-theme', next);
  root.style.colorScheme = next;
  try {
    localStorage.setItem('cr-theme', next);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('cr-theme-change', { detail: next }));
}

export default function ThemeToggle() {
  const [mode, setMode] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    let initial: 'dark' | 'light' = 'dark';
    try {
      const saved = localStorage.getItem('cr-theme');
      if (saved === 'light' || saved === 'dark') {
        initial = saved;
      }
    } catch {
      // ignore
    }
    setMode(initial);
    applyTheme(initial);
  }, []);

  const toggle = () => {
    const next: 'dark' | 'light' = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    applyTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={mode === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
      title={mode === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
      style={{
        backgroundColor: mode === 'dark' ? '#132638' : '#f1f5f9',
        color: mode === 'dark' ? '#f5ad42' : '#0f172a',
        borderColor: mode === 'dark' ? '#334155' : '#cbd5e1',
      }}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition shrink-0 hover:scale-105"
    >
      {mode === 'dark' ? (
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
