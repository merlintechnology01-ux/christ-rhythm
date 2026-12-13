'use client';

import { useState } from 'react';
import TopArtistsManager from '@/components/admin/TopArtistsManager';
import SeasonalCollectionsManager from '@/components/admin/SeasonalCollectionsManager';

type DbArtist = {
  id: number;
  name: string;
  slug: string;
  _count?: { songs: number };
};

export default function ArtistsAndCollectionsClient({
  dbArtists,
}: {
  dbArtists: DbArtist[];
}) {
  const [tab, setTab] = useState<'artists' | 'seasonal'>('artists');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('artists')}
          className={`px-4 py-2 rounded-xl text-sm font-extrabold transition ${
            tab === 'artists'
              ? 'bg-[#06295c] text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Top Artists
        </button>
        <button
          type="button"
          onClick={() => setTab('seasonal')}
          className={`px-4 py-2 rounded-xl text-sm font-extrabold transition ${
            tab === 'seasonal'
              ? 'bg-[#06295c] text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Seasonal Collections
        </button>
      </div>

      {tab === 'artists' ? (
        <TopArtistsManager dbArtists={dbArtists} />
      ) : (
        <SeasonalCollectionsManager />
      )}
    </div>
  );
}
