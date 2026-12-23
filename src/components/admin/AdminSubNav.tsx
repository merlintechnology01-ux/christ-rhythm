'use client';

import Link from 'next/link';

export default function AdminSubNav() {
  return (
    <div className="mb-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-white/10 transition"
      >
        ← Back to Admin Dashboard
      </Link>
    </div>
  );
}
