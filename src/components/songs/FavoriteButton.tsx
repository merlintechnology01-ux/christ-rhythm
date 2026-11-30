'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function FavoriteButton({ songId, initialFavorited = false }: { songId: number; initialFavorited?: boolean }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!session) {
      router.push('/auth/login');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/user/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId }),
      });
      if (res.ok) {
        const data = await res.json();
        setFavorited(Boolean(data.favorited));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`px-4 py-2 rounded-full text-xs font-bold transition border ${
        favorited
          ? 'bg-amber-100 border-amber-300 text-[#06295c]'
          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
      }`}
    >
      {favorited ? '★ Saved' : '☆ Save Favorite'}
    </button>
  );
}
