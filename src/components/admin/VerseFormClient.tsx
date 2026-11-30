'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function VerseFormClient() {
  const router = useRouter();
  const [reference, setReference] = useState('');
  const [verse, setVerse] = useState('');
  const [devotional, setDevotional] = useState('');
  const [verseDate, setVerseDate] = useState(new Date().toISOString().slice(0, 10));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/daily-manna', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference, verse, devotional, verseDate }),
    });
    if (res.ok) {
      setReference('');
      setVerse('');
      setDevotional('');
      router.refresh();
    }
  };

  return (
    <form onSubmit={submit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input required value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference (e.g., Psalm 96:1)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="date" value={verseDate} onChange={(e) => setVerseDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
      </div>
      <textarea required rows={2} value={verse} onChange={(e) => setVerse(e.target.value)} placeholder="Bible verse text..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
      <input value={devotional} onChange={(e) => setDevotional(e.target.value)} placeholder="Short devotional note (optional)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
      <button type="submit" className="bg-[#06295c] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-blue-900">
        Save Daily Verse
      </button>
    </form>
  );
}
