'use client';

import { useRef, useState } from 'react';
import { STORY_SCENES, StoryArtScene } from '@/lib/kidsStoryArt';
import StoryColourCanvas from './StoryColourCanvas';

const CRAYONS = [
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Sky', hex: '#38bdf8' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Rose', hex: '#f43f5e' },
  { name: 'Violet', hex: '#8b5cf6' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Yellow', hex: '#fde047' },
  { name: 'Indigo', hex: '#3730a3' },
  { name: 'Brown', hex: '#b45309' },
  { name: 'White', hex: '#ffffff' },
];

export default function KidsStoryColourGallery() {
  const [selected, setSelected] = useState<StoryArtScene>(STORY_SCENES[0]);
  const [coloringMode, setColoringMode] = useState(false);
  const [brush, setBrush] = useState('#f59e0b');
  const [search, setSearch] = useState('');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const filtered = STORY_SCENES.filter(
    (s) =>
      !search.trim() ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      String(s.id) === search.trim()
  );

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christ-kids-story-${selected.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Featured Studio Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              50 Story Colour Images
            </span>
            <h2 className="text-xl font-extrabold text-[#06295c]">
              #{selected.id}. {selected.title}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setColoringMode((v) => !v)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                coloringMode
                  ? 'bg-pink-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {coloringMode ? '🎨 Coloring Mode: ON' : '🖌️ Tap-to-Colour Mode'}
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#06295c] text-white hover:bg-blue-900 transition"
            >
              ⬇️ Download Picture
            </button>
          </div>
        </div>

        {coloringMode && (
          <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold text-slate-600 mr-1">Pick Crayon &amp; Tap Picture:</span>
            {CRAYONS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                onClick={() => setBrush(c.hex)}
                style={{ backgroundColor: c.hex }}
                className={`w-7 h-7 rounded-full border-2 transition ${
                  brush === c.hex ? 'border-[#06295c] scale-110 ring-2 ring-amber-400' : 'border-slate-300'
                }`}
              />
            ))}
          </div>
        )}

        <div className="max-w-2xl mx-auto">
          <StoryColourCanvas
            key={`${selected.id}-${coloringMode}`}
            scene={selected}
            coloringMode={coloringMode}
            activeBrush={brush}
            svgRef={svgRef}
          />
        </div>
      </div>

      {/* 50-Scene Gallery Grid */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-[#06295c]">
            All 50 Christian Story Colour Pictures ({filtered.length})
          </h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search story # or title..."
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((scene) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => {
                setSelected(scene);
                window.scrollTo({ top: 180, behavior: 'smooth' });
              }}
              className={`text-left rounded-2xl p-2 border transition hover:shadow-md ${
                selected.id === scene.id
                  ? 'border-amber-500 ring-2 ring-amber-300 bg-amber-50/40'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <StoryColourCanvas scene={scene} compact />
              <div className="px-1.5 pt-2 pb-1 text-xs font-bold text-[#06295c] truncate">
                #{scene.id} {scene.title}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
