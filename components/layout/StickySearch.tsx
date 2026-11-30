'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function StickySearch() {
  const [q, setQ] = useState('');
  const router = useRouter();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/songs?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-2 shadow-sm">
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search songs, lyrics, or artists..."
        className="w-full text-sm focus:outline-none text-slate-800"
      />
      <button type="submit" className="bg-[#06295c] text-white px-4 py-1.5 rounded-full text-xs font-bold">
        Search
      </button>
    </form>
  );
}
