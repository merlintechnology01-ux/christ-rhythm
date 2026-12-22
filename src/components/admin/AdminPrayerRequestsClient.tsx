'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import AdminSubNav from './AdminSubNav';

export interface PrayerRequestItem {
  id: number;
  name: string | null;
  message: string;
  isPrivate: boolean;
  createdAt: string;
}

interface Props {
  initialItems: PrayerRequestItem[];
  setupRequired: boolean;
  errorMessage?: string | null;
}

export default function AdminPrayerRequestsClient({
  initialItems,
  setupRequired,
  errorMessage,
}: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'private' | 'shared'>('all');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((item) => {
      if (filter === 'private' && !item.isPrivate) return false;
      if (filter === 'shared' && item.isPrivate) return false;
      if (!q) return true;
      return (
        (item.name || 'anonymous').toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [initialItems, query, filter]);

  const privateCount = initialItems.filter((i) => i.isPrivate).length;
  const sharedCount = initialItems.length - privateCount;

  async function handleCopy(item: PrayerRequestItem) {
    const label = item.name ? item.name : 'Anonymous';
    const text = [
      'Prayer Request from: ' + label,
      'Privacy: ' + (item.isPrivate ? 'Private' : 'Team Shareable'),
      'Date: ' + new Date(item.createdAt).toLocaleString('en-IN'),
      '',
      item.message,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard error
    }
  }

  return (
    <div className="min-h-screen bg-[#071930] text-slate-100 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="text-sm font-medium text-[#f5ad42] hover:underline"
            >
              ← Back to Admin Dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">
              Prayer Requests
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Admin-only inbox for submitted prayer requests.
            </p>
          </div>
          <Link
            href="/prayer-request"
            className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/20"
          >
            Open Public Form
          </Link>
        </div>

        <AdminSubNav />

        {setupRequired && (
          <div className="mb-6 rounded-xl border border-amber-400/50 bg-amber-950/40 p-5 text-amber-100">
            <h2 className="text-base font-semibold text-amber-300">
              Database table setup required
            </h2>
            <p className="mt-1 text-sm leading-relaxed">
              {errorMessage ||
                'The PrayerRequest table is not created in your database yet.'}
            </p>
            <p className="mt-2 text-xs text-amber-200/90">
              Add <code>model PrayerRequest</code> to{' '}
              <code>prisma/schema.prisma</code> and run{' '}
              <code>npx prisma db push && npx prisma generate</code>.
            </p>
          </div>
        )}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Total Requests
            </div>
            <div className="mt-1 text-2xl font-bold text-white">
              {initialItems.length}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Private (Admin Only)
            </div>
            <div className="mt-1 text-2xl font-bold text-[#f5ad42]">
              {privateCount}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Marked Non-Private
            </div>
            <div className="mt-1 text-2xl font-bold text-emerald-300">
              {sharedCount}
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or prayer text..."
            className="w-full rounded-lg border border-white/15 bg-[#0d2240] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#f5ad42] focus:outline-none sm:max-w-sm"
          />
          <div className="flex gap-2">
            {(['all', 'private', 'shared'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={
                  'rounded-lg px-3.5 py-2 text-xs font-semibold capitalize transition ' +
                  (filter === tab
                    ? 'bg-[#f5ad42] text-[#071930]'
                    : 'border border-white/15 bg-[#0d2240] text-slate-300 hover:bg-white/10')
                }
              >
                {tab === 'all' ? 'All' : tab === 'private' ? 'Private' : 'Shared'}
              </button>
            ))}
          </div>
        </div>

        {!setupRequired && filtered.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0d2240] p-8 text-center text-slate-300">
            No prayer requests found.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-white/10 bg-[#0d2240] p-5 shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-white">
                      {item.name || 'Anonymous'}
                    </span>
                    <span
                      className={
                        'rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
                        (item.isPrivate
                          ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                          : 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30')
                      }
                    >
                      {item.isPrivate ? 'Private' : 'Non-Private'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
                    >
                      {copiedId === item.id ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-100">
                  {item.message}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
