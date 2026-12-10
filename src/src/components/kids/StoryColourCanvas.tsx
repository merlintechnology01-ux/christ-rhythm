'use client';

import React, { useState } from 'react';
import type { StoryArtScene } from '@/lib/kidsStoryArt';

interface Props {
  scene: StoryArtScene;
  imageUrl?: string | null;
  coloringMode?: boolean;
  activeBrush?: string;
  compact?: boolean;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  resetSignal?: number;
}

export default function StoryColourCanvas({
  scene,
  imageUrl,
  coloringMode = false,
  activeBrush = '#f59e0b',
  compact = false,
  svgRef,
}: Props) {
  const [customColors, setCustomColors] = useState<Record<string, string>>({});

  if (imageUrl && !coloringMode) {
    return (
      <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <img
          src={imageUrl}
          alt={scene.title}
          className={`w-full object-cover ${compact ? 'h-44' : 'h-72'}`}
        />
        <div className="absolute bottom-2 left-2 right-2 bg-slate-900/75 text-white text-xs font-bold px-3 py-1.5 rounded-xl truncate">
          #{scene.id} {scene.title}
        </div>
      </div>
    );
  }

  // In coloringMode (Empty White Paper), every region starts pure white (#ffffff) until tapped!
  const pick = (part: string, defaultColor: string) =>
    customColors[part] ?? (coloringMode ? '#ffffff' : defaultColor);

  const paint = (part: string) => {
    if (!coloringMode) return;
    setCustomColors((prev) => ({ ...prev, [part]: activeBrush }));
  };

  const skyColor = pick('sky', scene.sky);
  const sunColor = pick('sun', scene.sun);
  const hillsColor = pick('hills', scene.hills);
  const subjectColor = pick('subject', scene.subject);
  const accentColor = pick('accent', scene.accent);
  const cloudColor = pick('clouds', '#ffffff');

  const stroke = coloringMode ? '#1e293b' : 'rgba(255,255,255,0.28)';
  const strokeW = coloringMode ? 2.4 : 1.2;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 240"
      className={`w-full h-auto rounded-2xl select-none ${
        compact ? 'max-h-44' : 'max-h-80'
      } ${coloringMode ? 'cursor-crosshair border-2 border-slate-800 bg-white shadow-inner' : ''}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sky / Paper Background */}
      <rect
        x="0"
        y="0"
        width="400"
        height="240"
        fill={skyColor}
        onClick={() => paint('sky')}
      />

      {/* Clouds */}
      <g onClick={() => paint('clouds')} opacity={coloringMode ? 1 : 0.85}>
        <ellipse cx="78" cy="52" rx="34" ry="15" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
        <ellipse cx="96" cy="46" rx="22" ry="14" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
        <ellipse cx="315" cy="64" rx="30" ry="13" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
      </g>

      {/* Sun / Star Glow */}
      <circle
        cx="325"
        cy="52"
        r="30"
        fill={sunColor}
        stroke={stroke}
        strokeWidth={strokeW}
        onClick={() => paint('sun')}
      />

      {/* Rainbow arc */}
      {(scene.motif === 'ark' || scene.motif === 'creation' || scene.motif === 'dove') && (
        <g fill="none" strokeWidth="6" opacity={coloringMode ? 0.9 : 0.85}>
          <path d="M 45 170 A 155 135 0 0 1 355 170" stroke={coloringMode ? (customColors['accent'] || '#1e293b') : accentColor} onClick={() => paint('accent')} />
          <path d="M 55 170 A 145 125 0 0 1 345 170" stroke={coloringMode ? (customColors['sun'] || '#475569') : sunColor} onClick={() => paint('sun')} />
          <path d="M 65 170 A 135 115 0 0 1 335 170" stroke={coloringMode ? (customColors['hills'] || '#64748b') : hillsColor} onClick={() => paint('hills')} />
        </g>
      )}

      {/* Hills or Sea */}
      {scene.motif === 'sea' || scene.motif === 'ark' ? (
        <path
          d="M0 165 Q 50 145 100 165 T 200 165 T 300 165 T 400 165 L 400 240 L 0 240 Z"
          fill={hillsColor}
          stroke={stroke}
          strokeWidth={strokeW}
          onClick={() => paint('hills')}
        />
      ) : (
        <>
          <path
            d="M0 175 Q 110 120 220 175 T 400 165 L 400 240 L 0 240 Z"
            fill={hillsColor}
            stroke={stroke}
            strokeWidth={strokeW}
            onClick={() => paint('hills')}
          />
          <path
            d="M150 185 Q 270 138 400 180 L 400 240 L 150 240 Z"
            fill={accentColor}
            opacity={coloringMode ? 1 : 0.45}
            stroke={stroke}
            strokeWidth={strokeW}
            onClick={() => paint('accent')}
          />
        </>
      )}

      {/* Central Story Motif */}
      {scene.motif === 'ark' && (
        <g onClick={() => paint('subject')}>
          <path d="M105 155 L295 155 L268 192 L132 192 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="150" y="122" width="100" height="33" rx="6" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="142,122 200,96 258,122" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'cross' && (
        <g onClick={() => paint('subject')}>
          <rect x="184" y="64" width="32" height="125" rx="6" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="142" y="96" width="116" height="28" rx="6" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'crown' && (
        <g onClick={() => paint('subject')}>
          <polygon
            points="125,172 135,102 172,135 200,85 228,135 265,102 275,172"
            fill={subjectColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <circle cx="200" cy="82" r="8" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="135" cy="98" r="7" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="265" cy="98" r="7" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'star' && (
        <g onClick={() => paint('subject')}>
          <polygon
            points="200,56 218,106 270,106 228,136 244,186 200,156 156,186 172,136 130,106 182,106"
            fill={subjectColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
        </g>
      )}

      {scene.motif === 'dove' && (
        <g onClick={() => paint('subject')}>
          <ellipse cx="200" cy="135" rx="44" ry="26" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M180 120 Q 145 72 118 104 Q 145 130 180 132 Z" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="238" cy="122" r="16" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="252,120 266,125 252,130" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {(scene.motif === 'shepherd' || scene.motif === 'david' || scene.motif === 'lion' || scene.motif === 'creation' || scene.motif === 'sea') && (
        <g onClick={() => paint('subject')}>
          <circle cx="200" cy="130" r="46" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M174 148 Q 200 105 226 148 Z" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="200" cy="112" r="14" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {/* Story Number Pill */}
      <g>
        <rect x="14" y="14" width="54" height="26" rx="13" fill="rgba(15,23,42,0.8)" />
        <text x="41" y="31" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="bold" fontFamily="sans-serif">
          #{scene.id}
        </text>
      </g>

      {/* Title Banner */}
      <g>
        <rect x="16" y="198" width="368" height="30" rx="10" fill="rgba(15,23,42,0.82)" />
        <text x="200" y="218" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="sans-serif">
          {scene.title}
        </text>
      </g>
    </svg>
  );
}
