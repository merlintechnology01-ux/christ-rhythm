'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AutoFixBulkSongsButton() {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState('');

  const handleRun = async () => {
    setRunning(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/songs/autofix', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || 'Auto-fix failed');
      } else {
        setMsg(`Fixed ${data.fixed} song(s)!`);
        router.refresh();
      }
    } catch {
      setMsg('Network error');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={running}
        onClick={handleRun}
        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-sm disabled:opacity-60"
      >
        {running ? 'Fixing...' : 'Auto-Fix Bulk Songs'}
      </button>
      {msg && <span className="text-xs font-bold text-emerald-700">{msg}</span>}
    </div>
  );
}
