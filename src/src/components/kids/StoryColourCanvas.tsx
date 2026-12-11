'use client';

import React, { useId, useState } from 'react';
import type { StoryArtScene } from '@/lib/kidsStoryArt';
import { getRealStoryImage } from '@/lib/kidsStoryRealArt';

interface Props {
  scene: StoryArtScene;
  imageUrl?: string | null;
  coloringMode?: boolean;
  activeBrush?: string;
  compact?: boolean;
  hero?: boolean;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

export default function StoryColourCanvas({
  scene,
  imageUrl,
  coloringMode = false,
  activeBrush = '#f59e0b',
  compact = false,
  hero = false,
  svgRef,
}: Props) {
  const [customColors, setCustomColors] = useState<Record<string, string>>({});
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/:/g, '');
  const resolvedSrc = imageUrl || getRealStoryImage(scene.id);

  if (resolvedSrc && !coloringMode && !imgFailed) {
    return (
      <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
        <img
          src={resolvedSrc}
          alt={scene.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full object-cover object-top ${
            hero ? 'h-72 sm:h-96' : compact ? 'h-52' : 'h-72'
          }`}
        />
        <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-950/75 backdrop-blur-sm text-white text-xs font-bold px-3.5 py-1.5 rounded-xl truncate">
          {scene.title}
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

  const stroke = coloringMode ? '#1e293b' : 'rgba(15,23,42,0.18)';
  const strokeW = coloringMode ? 2.2 : 0.8;

  const skyGradId = `sky-${uid}`;
  const sunGlowId = `sunglow-${uid}`;
  const hillGradId = `hill-${uid}`;
  const waterGradId = `water-${uid}`;
  const lightRayId = `ray-${uid}`;

  const heightCls = hero ? 'h-72 sm:h-96 w-full object-cover' : compact ? 'max-h-52' : 'max-h-80';

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 240"
      className={`w-full h-auto rounded-2xl select-none ${heightCls} ${
        coloringMode
          ? 'cursor-crosshair border-2 border-slate-800 bg-white shadow-inner'
          : 'shadow-sm border border-slate-200'
      }`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {!coloringMode && (
        <defs>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" stopOpacity="0.45" />
            <stop offset="55%" stopColor={skyColor} stopOpacity="0.92" />
            <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.85" />
          </linearGradient>
          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="35%" stopColor={sunColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor={sunColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={hillGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hillsColor} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={waterGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hillsColor} />
            <stop offset="50%" stopColor={accentColor} stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={lightRayId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}

      {/* Sky Backdrop */}
      <rect
        x="0"
        y="0"
        width="400"
        height="240"
        fill={coloringMode ? skyColor : skyColor}
        onClick={() => paint('sky')}
      />
      {!coloringMode && (
        <rect x="0" y="0" width="400" height="240" fill={`url(#${skyGradId})`} pointerEvents="none" />
      )}

      {/* Atmospheric Sunbeams */}
      {!coloringMode && (
        <g pointerEvents="none">
          <polygon points="330,48 190,220 265,220" fill={`url(#${lightRayId})`} />
          <polygon points="330,48 95,220 155,220" fill={`url(#${lightRayId})`} opacity="0.65" />
        </g>
      )}

      {/* Stars for night/star/creation scenes */}
      {!coloringMode && (scene.motif === 'star' || scene.motif === 'creation') && (
        <g fill="#fef9c3" opacity="0.9">
          <circle cx="42" cy="32" r="1.8" />
          <circle cx="130" cy="24" r="2.2" />
          <circle cx="245" cy="36" r="1.6" />
          <circle cx="360" cy="28" r="2" />
          <circle cx="185" cy="20" r="1.5" />
          <circle cx="88" cy="52" r="1.3" />
          <circle cx="290" cy="48" r="1.4" />
        </g>
      )}

      {/* Sun / Halo */}
      {!coloringMode && (
        <circle cx="330" cy="48" r="62" fill={`url(#${sunGlowId})`} pointerEvents="none" />
      )}
      <circle
        cx="330"
        cy="48"
        r="24"
        fill={sunColor}
        stroke={stroke}
        strokeWidth={strokeW}
        onClick={() => paint('sun')}
      />

      {/* Soft Layered Clouds */}
      <g onClick={() => paint('clouds')} opacity={coloringMode ? 1 : 0.88}>
        <path
          d="M44 68 Q56 44 78 49 Q94 35 112 49 Q128 51 125 68 Z"
          fill={cloudColor}
          stroke={stroke}
          strokeWidth={strokeW}
        />
        <path
          d="M242 58 Q252 43 270 46 Q284 38 296 49 Q306 51 304 60 Z"
          fill={cloudColor}
          stroke={stroke}
          strokeWidth={strokeW}
        />
      </g>

      {/* Distant Mountain Ridge for Depth */}
      {!coloringMode && (
        <path
          d="M0 154 L58 118 L122 142 L195 108 L268 138 L340 115 L400 140 L400 240 L0 240 Z"
          fill="#1e293b"
          opacity="0.22"
          pointerEvents="none"
        />
      )}

      {/* Rolling Hills or Shimmering Sea */}
      {scene.motif === 'sea' || scene.motif === 'ark' ? (
        <g onClick={() => paint('hills')}>
          <path
            d="M0 164 Q 40 148 80 164 T 160 164 T 240 164 T 320 164 T 400 164 L 400 240 L 0 240 Z"
            fill={coloringMode ? hillsColor : `url(#${waterGradId})`}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <path
            d="M0 188 Q 50 175 100 188 T 200 188 T 300 188 T 400 188 L 400 240 L 0 240 Z"
            fill={accentColor}
            opacity={coloringMode ? 1 : 0.32}
          />
          {!coloringMode && (
            <g stroke="#ffffff" strokeWidth="1.2" opacity="0.45">
              <line x1="295" y1="176" x2="345" y2="176" />
              <line x1="305" y1="186" x2="352" y2="186" />
              <line x1="312" y1="196" x2="342" y2="196" />
            </g>
          )}
        </g>
      ) : (
        <g onClick={() => paint('hills')}>
          <path
            d="M0 162 Q 110 128 220 156 T 400 148 L 400 240 L 0 240 Z"
            fill={coloringMode ? hillsColor : `url(#${hillGradId})`}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <path
            d="M0 192 Q 140 168 270 192 T 400 185 L 400 240 L 0 240 Z"
            fill={hillsColor}
            opacity={coloringMode ? 1 : 0.78}
            stroke={stroke}
            strokeWidth={strokeW}
          />
        </g>
      )}

      {/* Motif Subject Artwork */}
      {scene.motif === 'creation' && (
        <g onClick={() => paint('subject')}>
          <circle cx="200" cy="126" r="46" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M168 112 Q188 98 206 116 T234 128 Q214 148 182 140 Z" fill={hillsColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M126 112 Q200 72 274 112" fill="none" stroke={accentColor} strokeWidth="6" strokeLinecap="round" opacity={coloringMode ? 1 : 0.85} />
        </g>
      )}

      {scene.motif === 'ark' && (
        <g onClick={() => paint('subject')}>
          <path d="M115 102 Q200 42 285 102" fill="none" stroke={accentColor} strokeWidth="7" strokeLinecap="round" opacity={coloringMode ? 1 : 0.85} />
          <path d="M98 150 L302 150 L276 188 L124 188 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="148" y="118" width="104" height="32" rx="6" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="140,118 200,92 260,118" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="190" y="128" width="20" height="22" rx="3" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'shepherd' && (
        <g onClick={() => paint('subject')}>
          <path d="M142 182 L142 104 Q142 86 156 88" fill="none" stroke={subjectColor} strokeWidth="6" strokeLinecap="round" />
          <circle cx="176" cy="112" r="14" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M160 128 Q176 124 192 128 L198 182 L154 182 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <ellipse cx="238" cy="166" rx="22" ry="15" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="258" cy="160" r="8" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <ellipse cx="282" cy="172" rx="16" ry="11" fill={cloudColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'star' && (
        <g onClick={() => paint('subject')}>
          <polygon
            points="200,40 212,78 250,78 220,100 232,138 200,116 168,138 180,100 150,78 188,78"
            fill={sunColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <rect x="155" y="150" width="90" height="44" rx="6" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="145,150 200,118 255,150" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="200" cy="176" r="10" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'david' && (
        <g onClick={() => paint('subject')}>
          <circle cx="145" cy="122" r="13" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M130 138 L160 138 L166 184 L124 184 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="258" cy="94" r="18" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="234" y="114" width="48" height="72" rx="8" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <line x1="292" y1="82" x2="292" y2="188" stroke={subjectColor} strokeWidth="6" strokeLinecap="round" />
        </g>
      )}

      {scene.motif === 'sea' && (
        <g onClick={() => paint('subject')}>
          <path d="M70 100 Q130 112 130 180 L40 180 Z" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M330 100 Q270 112 270 180 L360 180 Z" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <polygon points="155,180 245,180 220,122 180,122" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="200" cy="116" r="11" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'lion' && (
        <g onClick={() => paint('subject')}>
          <circle cx="200" cy="130" r="42" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="200" cy="130" r="28" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="190" cy="124" r="3.5" fill="#1e293b" />
          <circle cx="210" cy="124" r="3.5" fill="#1e293b" />
          <polygon points="195,134 205,134 200,140" fill="#1e293b" />
        </g>
      )}

      {scene.motif === 'crown' && (
        <g onClick={() => paint('subject')}>
          <polygon
            points="126,166 138,104 172,134 200,90 228,134 262,104 274,166"
            fill={sunColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <rect x="126" y="164" width="148" height="18" rx="4" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <circle cx="200" cy="144" r="7" fill={accentColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'cross' && (
        <g onClick={() => paint('subject')}>
          <rect x="188" y="62" width="24" height="128" rx="4" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
          <rect x="148" y="96" width="104" height="22" rx="4" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {scene.motif === 'dove' && (
        <g onClick={() => paint('subject')}>
          <path
            d="M142 134 Q172 98 206 118 Q232 94 260 112 Q240 132 224 140 Q218 164 186 164 Q162 162 142 134 Z"
            fill={cloudColor}
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon points="250,120 264,125 250,130" fill={sunColor} stroke={stroke} strokeWidth={strokeW} />
          <path d="M128 148 L272 148 L250 176 L150 176 Z" fill={subjectColor} stroke={stroke} strokeWidth={strokeW} />
        </g>
      )}

      {/* Subtle Bottom Vignette & Title Banner on Story Cards */}
      {!coloringMode && (
        <>
          <rect x="0" y="206" width="400" height="34" fill="#0f172a" opacity="0.62" pointerEvents="none" />
          <text
            x="16"
            y="227"
            fontSize="12"
            fontWeight="700"
            fill="#ffffff"
            fontFamily="sans-serif"
            pointerEvents="none"
          >
            {scene.title}
          </text>
        </>
      )}
    </svg>
  );
}
