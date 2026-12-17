'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AutoFixBulkSongsButton() {
  const router = useRouter();
  const [running, setRunning] = useState<'fix' | 'publish' | null>(null);
  const [msg, setMsg] = useState('');

  const handlePublishAll = async () => {
    setRunning('publish');
    setMsg('');
    try {
      const res = await fetch('/api/admin/songs/publish-all', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || 'Publish failed');
      } else {
        setMsg(`Published ${data.published} draft song(s)!`);
        router.refresh();
      }
    } catch {
      setMsg('Network error');
    } finally {
      setRunning(null);
    }
  };

  const handleRun = async () => {
    setRunning('fix');
    setMsg('');
    try {
      const res = await fetch('/api/admin/songs/autofix', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || 'Auto-fix failed');
      } else {
        setMsg(`Fixed & published ${data.fixed} song(s)!`);
        router.refresh();
      }
    } catch {
      setMsg('Network error');
    } finally {
      setRunning(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={running !== null}
        onClick={handlePublishAll}
        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-sm disabled:opacity-60"
      >
        {running === 'publish' ? 'Publishing...' : 'Publish All Drafts'}
      </button>
      <button
        type="button"
        disabled={running !== null}
        onClick={handleRun}
        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-sm disabled:opacity-60"
      >
        {running === 'fix' ? 'Fixing...' : 'Auto-Fix Bulk Songs'}
      </button>
      {msg && <span className="text-xs font-bold text-emerald-700">{msg}</span>}
    </div>
  );
}
