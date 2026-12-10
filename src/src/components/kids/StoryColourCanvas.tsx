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
      <div className="relative w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
        <img
          src={imageUrl}
          alt={scene.title}
          className={`w-full object-cover ${compact ? 'h-48' : 'h-72'}`}
        />
        <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 text-white text-xs font-bold px-3 py-1.5 rounded-xl truncate">
          #{scene.id} {scene.title}
        </div>
      </div>
    );
  }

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

  const stroke = coloringMode ? '#1e293b' : 'rgba(15,23,42,0.25)';
  const strokeW = coloringMode ? 2.2 : 1;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 240"
      className={`w-full h-auto rounded-2xl select-none ${
        compact ? 'max-h-48' : 'max-h-80'
      } ${coloringMode ? 'cursor-crosshair border-2 border-slate-800 bg-white shadow-inner' : ''}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sky */}
      <rect x="0" y="0" width="400" height="240" fill={skyColor} onClick={() => paint('sky')} />

      {/* Stars for night/star scenes */}
      {!coloringMode && (scene.motif === 'star' || scene.motif === 'creation') && (
        <g fill="#fef08a" opacity="0.85">
          <circle cx="42" cy="32" r="2" />
          <circle cx="130" cy="24" r="2.5" />
          <circle cx="245" cy="36" r="2" />
          <circle cx="360" cy="28" r="2.2" />
          <circle cx="185" cy="20" r="1.8" />
        </g>
      )}

      {/* Sun / Moon */}
      <circle
        cx="330"
        cy="48"
        r="26"
        fill={sunColor}
        stroke={stroke}
        strokeWidth={strokeW}
        onClick={() => paint('sun')}
      />

      {/* Clouds */}
      <g onClick={() => paint('clouds')}>
        <path
          d="M48 64 Q58 44 78 48 Q92 36 108 48 Q122 50 120 64 Z"
          fill={cloudColor}
          stroke={stroke}
          strokeWidth={strokeW}
        />
        <path
          d="M250 56 Q258 42 274 45 Q286 38 296 48 Q304 50 302 58 Z"
          fill={cloudColor}
          stroke={stroke}
          strokeWidth={strokeW}
        />
      </g>

      {/* Rolling Hills / Water */}
      {scene.motif === 'sea' || scene.motif === 'ark' ? (
        <g onClick={() => paint('hills')}>
          <path
            d="M0 164 Q 40 148 80 164 T 160 164 T 240 164 T 320 164 T 400 164 L 400 240 L 0 240 Z"
            fill={hillsColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <path
            d="M0 185 Q 50 172 100 185 T 200 185 T 300 185 T 400 185 L 400 240 L 0 240 Z"
            fill={accentColor}
            opacity={coloringMode ? 1 : 0.4}
            stroke={stroke}
            strokeWidth={strokeW}
          />
        </g>
      ) : (
        <g onClick={() => paint('hills')}>
          <path
            d="M0 172 Q 100 128 210 172 T 400 162 L 400 240 L 0 240 Z"
            fill={hillsColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <path
            d="M140 184 Q 260 144 400 178 L 400 240 L 140 240 Z"
            fill={accentColor}
            opacity={coloringMode ? 1 : 0.35}
            stroke={stroke}
            strokeWidth={strokeW}
          />
        </g>
      )}

      {/* Scene-Specific Detailed Illustration */}
      {scene.motif === 'creation' && (
        <g onClick={() => paint('subject')}>
          {/* Planet Earth */}
          <circle cx="200" cy="118" r="48" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M172 95 Q190 88 202 102 Q194 120 178 118 Z" fill={hillsColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M210 108 Q232 102 238 124 Q224 142 208 134 Z" fill={hillsColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M168 130 Q184 128 190 148 Q174 152 164 140 Z" fill={hillsColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'ark' && (
        <g onClick={() => paint('subject')}>
          {/* Rainbow */}
          <path d="M55 160 A 145 118 0 0 1 345 160" fill="none" stroke={accentColor} strokeWidth="5" />
          <path d="M65 160 A 135 108 0 0 1 335 160" fill="none" stroke={sunColor} strokeWidth="5" />
          {/* Wooden Ark */}
          <path d="M98 150 L302 150 L276 188 L124 188 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="144" y="116" width="112" height="34" rx="4" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="134,116 200,88 266,116" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="164" y="126" width="16" height="14" rx="2" fill={skyColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="220" y="126" width="16" height="14" rx="2" fill={skyColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'cross' && (
        <g onClick={() => paint('subject')}>
          {/* Calvary Cross with sunrise */}
          <circle cx="200" cy="145" r="56" fill={sunColor} opacity={coloringMode ? 1 : 0.35} stroke={stroke} strokeWidth={strokeW} />
          <rect x="186" y="54" width="28" height="132" rx="4" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="142" y="88" width="116" height="24" rx="4" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'star' && (
        <g onClick={() => paint('subject')}>
          {/* Star of Bethlehem + Manger */}
          <polygon
            points="200,40 212,78 250,78 220,100 232,138 200,116 168,138 180,100 150,78 188,78"
            fill={sunColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <rect x="152" y="142" width="96" height="40" rx="6" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="142,144 200,116 258,144" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="200" cy="164" r="10" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'shepherd' && (
        <g onClick={() => paint('subject')}>
          {/* Fluffy Sheep & Shepherd Staff */}
          <circle cx="170" cy="148" r="18" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="188" cy="142" r="20" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="206" cy="148" r="18" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="224" cy="142" r="12" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="172" y="164" width="6" height="16" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="202" y="164" width="6" height="16" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M126 178 L126 92 Q126 74 144 74 Q156 74 156 88" fill="none" stroke={subjectColor} strokeWidth="7" strokeLinecap="round" />
        </g>
      )}

      {scene.motif === 'david' && (
        <g onClick={() => paint('subject')}>
          {/* Harp / Sling & 5 Smooth Stones */}
          <path d="M168 176 L168 88 Q210 88 228 118 L216 176 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <line x1="180" y1="98" x2="180" y2="172" stroke={sunColor} strokeWidth="2.5" />
          <line x1="192" y1="102" x2="192" y2="172" stroke={sunColor} strokeWidth="2.5" />
          <line x1="204" y1="110" x2="204" y2="172" stroke={sunColor} strokeWidth="2.5" />
          <circle cx="255" cy="166" r="8" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="274" cy="169" r="7" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'lion' && (
        <g onClick={() => paint('subject')}>
          {/* Lion Mane & Face */}
          <circle cx="200" cy="126" r="44" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="200" cy="126" r="30" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="188" cy="120" r="4" fill="#1e293b" />
          <circle cx="212" cy="120" r="4" fill="#1e293b" />
          <polygon points="194,130 206,130 200,138" fill="#1e293b" />
        </g>
      )}

      {scene.motif === 'crown' && (
        <g onClick={() => paint('subject')}>
          <polygon
            points="125,172 135,100 172,135 200,82 228,135 265,100 275,172"
            fill={subjectColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <circle cx="200" cy="78" r="8" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="135" cy="96" r="7" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="265" cy="96" r="7" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'dove' && (
        <g onClick={() => paint('subject')}>
          {/* Olive branch & Dove */}
          <ellipse cx="200" cy="134" rx="42" ry="24" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M180 120 Q 145 72 118 104 Q 145 130 180 132 Z" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="236" cy="122" r="15" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="250,120 264,125 250,130" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'sea' && (
        <g onClick={() => paint('subject')}>
          {/* Sailboat / Big Fish */}
          <path d="M128 148 L272 148 L250 176 L150 176 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <line x1="200" y1="84" x2="200" y2="148" stroke="#1e293b" strokeWidth="4" />
          <polygon points="202,86 254,136 202,136" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {/* Story Number Pill */}
      <g>
        <rect x="14" y="14" width="54" height="26" rx="13" fill="rgba(15,23,42,0.82)" />
        <text x="41" y="31" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="bold" fontFamily="sans-serif">
          #{scene.id}
        </text>
      </g>

      {/* Title Banner */}
      <g>
        <rect x="16" y="198" width="368" height="30" rx="10" fill="rgba(15,23,42,0.85)" />
        <text x="200" y="218" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="sans-serif">
          {scene.title}
        </text>
      </g>
    </svg>
  );
}
