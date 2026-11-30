'use client';

import { useRouter } from 'next/navigation';

export default function SongFilters({ categories }: { categories: { name: string; slug: string }[] }) {
  const router = useRouter();
  return (
    <select
      onChange={(e) => router.push(e.target.value ? `/songs?category=${e.target.value}` : '/songs')}
      className="px-4 py-2 rounded-xl border border-slate-300 text-sm bg-white"
    >
      <option value="">All Categories</option>
      {categories.map((c) => (
        <option key={c.slug} value={c.slug}>{c.name}</option>
      ))}
    </select>
  );
}
