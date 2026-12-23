'use client';

import { useState } from 'react';
import Link from 'next/link';

export interface DailyVerseRow {
  id: number;
  verse: string;
  reference: string;
  devotional: string | null;
  verseDate: string;
}

interface Props {
  initialVerses: DailyVerseRow[];
}

export default function AdminDailyMannaClient({ initialVerses }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const [verses, setVerses] = useState<DailyVerseRow[]>(initialVerses);
  const [verseDate, setVerseDate] = useState(today);
  const [reference, setReference] = useState('');
  const [verse, setVerse] = useState('');
  const [devotional, setDevotional] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function loadForEdit(item: DailyVerseRow) {
    setVerseDate(item.verseDate);
    setReference(item.reference);
    setVerse(item.verse);
    setDevotional(item.devotional || '');
    setMessage(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/daily-verse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verseDate, reference, verse, devotional }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data?.error || 'Could not save verse.');
        return;
      }
      const saved: DailyVerseRow = data.item;
      setVerses((prev) => {
        const without = prev.filter((v) => v.verseDate !== saved.verseDate);
        return [saved, ...without].sort((a, b) =>
          b.verseDate.localeCompare(a.verseDate)
        );
      });
      setMessage('Saved daily verse for ' + saved.verseDate + '.');
    } catch {
      setMessage('Network error while saving daily verse.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#071930] px-4 py-8 text-slate-100 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">
              Daily Manna Editor
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Add or update the daily Bible verse and devotional shown on the homepage and /daily-manna.
            </p>
          </div>
          <Link
            href="/daily-manna"
            className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/20"
          >
            View Live Daily Manna
          </Link>
        </div>

        <div className="mb-6">
          <Link
            href="/admin"
            className="text-sm font-semibold text-[#f5ad42] hover:underline"
          >
            ← Back to Admin Dashboard
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-white/10 bg-[#0d2240] p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Date
              </label>
              <input
                type="date"
                required
                value={verseDate}
                onChange={(e) => setVerseDate(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#071930] px-3 py-2 text-sm text-white focus:border-[#f5ad42] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Bible Reference
              </label>
              <input
                type="text"
                required
                placeholder="Psalm 23:1"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#071930] px-3 py-2 text-sm text-white focus:border-[#f5ad42] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Verse Text
            </label>
            <textarea
              required
              rows={3}
              value={verse}
              onChange={(e) => setVerse(e.target.value)}
              placeholder="Enter the Bible verse..."
              className="w-full rounded-lg border border-white/15 bg-[#071930] px-3 py-2 text-sm text-white focus:border-[#f5ad42] focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Short Devotional (Optional)
            </label>
            <textarea
              rows={3}
              value={devotional}
              onChange={(e) => setDevotional(e.target.value)}
              placeholder="Write a brief devotional thought..."
              className="w-full rounded-lg border border-white/15 bg-[#071930] px-3 py-2 text-sm text-white focus:border-[#f5ad42] focus:outline-none"
            />
          </div>

          {message && (
            <div className="mt-4 rounded-lg border border-amber-400/40 bg-amber-950/40 px-4 py-2 text-sm text-amber-100">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded-lg bg-[#f5ad42] px-5 py-2.5 text-sm font-bold text-[#071930] hover:bg-amber-300 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Daily Verse'}
          </button>
        </form>

        <h2 className="mb-3 text-lg font-bold text-white">Recent Daily Verses</h2>
        <div className="space-y-3">
          {verses.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-white/10 bg-[#0d2240] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-bold text-[#f5ad42]">
                    {item.reference}
                  </span>
                  <span className="ml-3 text-xs text-slate-400">
                    {item.verseDate}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => loadForEdit(item)}
                  className="rounded-md border border-white/20 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  Edit
                </button>
              </div>
              <p className="mt-2 text-sm text-white">{item.verse}</p>
              {item.devotional && (
                <p className="mt-1 text-xs text-slate-300">{item.devotional}</p>
              )}
            </article>
          ))}
          {verses.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-[#0d2240] p-6 text-center text-sm text-slate-300">
              No daily verses saved yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
