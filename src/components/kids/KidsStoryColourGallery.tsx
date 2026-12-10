'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { STORY_SCENES, StoryArtScene, StoryMotif } from '@/lib/kidsStoryArt';
import StoryColourCanvas from './StoryColourCanvas';
import type { DbKidsItem } from './KidsPuzzleGames';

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

interface SceneWithImage extends StoryArtScene {
  imageUrl?: string | null;
}

interface Props {
  dbColours?: DbKidsItem[];
  language?: string;
  translateTexts?: (texts: string[]) => Promise<string[]>;
}

export default function KidsStoryColourGallery({
  dbColours = [],
  language = 'English',
  translateTexts,
}: Props) {
  const scenes = useMemo<SceneWithImage[]>(() => {
    if (dbColours.length === 0) return STORY_SCENES;
    return dbColours.map((d, idx) => {
      let extra: any = {};
      try {
        if (d.extra) extra = JSON.parse(d.extra);
      } catch {
        extra = {};
      }
      return {
        id: d.answerIndex || idx + 1,
        title: d.title,
        motif: (extra.motif || d.content || 'creation') as StoryMotif,
        sky: extra.sky || '#38bdf8',
        sun: extra.sun || '#fde047',
        hills: extra.hills || '#22c55e',
        subject: extra.subject || '#f97316',
        accent: extra.accent || '#ec4899',
        imageUrl: extra.imageUrl || null,
      };
    });
  }, [dbColours]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [brush, setBrush] = useState('#f59e0b');
  const [resetTick, setResetTick] = useState(0);
  const [search, setSearch] = useState('');
  const [translatedTitles, setTranslatedTitles] = useState<Record<string, string>>({});
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!translateTexts || language === 'English') {
      setTranslatedTitles({});
      return;
    }
    let cancelled = false;
    const titles = scenes.map((s) => s.title);
    translateTexts(titles).then((out) => {
      if (cancelled) return;
      const map: Record<string, string> = {};
      titles.forEach((t, i) => {
        map[t] = out[i] || t;
      });
      setTranslatedTitles(map);
    });
    return () => {
      cancelled = true;
    };
  }, [language, scenes, translateTexts]);

  const selected = scenes[selectedIdx] || scenes[0];

  const filtered = scenes
    .map((scene, idx) => ({ scene, idx }))
    .filter(({ scene }) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      const trTitle = translatedTitles[scene.title] || scene.title;
      return (
        scene.title.toLowerCase().includes(q) ||
        trTitle.toLowerCase().includes(q) ||
        String(scene.id) === search.trim()
      );
    });

  const handleDownloadSvg = () => {
    if (!svgRef.current || !selected) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christ-kids-colouring-${selected.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!selected) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 border border-slate-200">
        No story colour images found. Add or restore them in Admin Dashboard.
      </div>
    );
  }

  const displaySelectedTitle = translatedTitles[selected.title] || selected.title;

  return (
    <div className="space-y-6">
      {/* Main White Paper Coloring Studio + Bottom Reference Guide */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              White Paper Colouring Sheet ({language})
            </span>
            <h2 className="text-xl font-extrabold text-[#06295c]">
              #{selected.id}. {displaySelectedTitle}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setResetTick((t) => t + 1)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
            >
              ↺ Clear White Paper
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#06295c] text-white hover:bg-blue-900 transition"
            >
              ⬇️ Download My Painting
            </button>
          </div>
        </div>

        {/* Crayon Palette */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
          <span className="text-xs font-bold text-slate-700 mr-1">
            1. Pick a Crayon &amp; Tap the White Paper:
          </span>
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

        {/* Empty White Paper Canvas */}
        <div className="max-w-2xl mx-auto">
          <StoryColourCanvas
            key={`${selected.id}-${resetTick}`}
            scene={{ ...selected, title: displaySelectedTitle }}
            coloringMode={true}
            activeBrush={brush}
            svgRef={svgRef}
          />
        </div>

        {/* Bottom Reference Color Guide */}
        <div className="max-w-md mx-auto bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
              🎨 Colour Reference Guide (Color like this!)
            </span>
            <div className="flex items-center gap-1">
              {[selected.sky, selected.sun, selected.hills, selected.subject, selected.accent].map(
                (hex, i) => (
                  <span
                    key={i}
                    style={{ backgroundColor: hex }}
                    className="w-4 h-4 rounded-full border border-white shadow-sm"
                  />
                )
              )}
            </div>
          </div>
          <StoryColourCanvas
            scene={{ ...selected, title: displaySelectedTitle }}
            imageUrl={selected.imageUrl}
            coloringMode={false}
            compact
          />
        </div>
      </div>

      {/* 50-Scene Gallery */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-[#06295c]">
            Choose from {filtered.length} Christian Story Colouring Pages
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
          {filtered.map(({ scene, idx }) => {
            const trTitle = translatedTitles[scene.title] || scene.title;
            return (
              <button
                key={`${scene.id}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setResetTick((t) => t + 1);
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className={`text-left rounded-2xl p-2 border transition hover:shadow-md ${
                  selectedIdx === idx
                    ? 'border-amber-500 ring-2 ring-amber-300 bg-amber-50/40'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <StoryColourCanvas
                  scene={{ ...scene, title: trTitle }}
                  imageUrl={scene.imageUrl}
                  compact
                />
                <div className="px-1.5 pt-2 pb-1 text-xs font-bold text-[#06295c] truncate">
                  #{scene.id} {trTitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
