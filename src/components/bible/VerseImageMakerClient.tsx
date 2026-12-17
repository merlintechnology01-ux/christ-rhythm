'use client';

import { useEffect, useRef, useState } from 'react';

interface VerseItem {
  category: string;
  ref: string;
  text: string;
}

const CATEGORIES = [
  { id: 'Popular', label: 'Popular' },
  { id: 'Birthday', label: 'Birthday பிறந்தநாள்' },
  { id: 'Love', label: 'Love அன்பு' },
  { id: 'Comfort', label: 'Comfort ஆறுதல்' },
  { id: 'Strength', label: 'Strength பெலன்' },
  { id: 'Blessing', label: 'Blessing ஆசீர்வாதம்' },
  { id: 'Wedding', label: 'Wedding திருமணம்' },
  { id: 'Peace', label: 'Peace சமாதானம்' },
];

const VERSES: VerseItem[] = [
  {
    category: 'Popular',
    ref: 'எரேமியா 17:7-8',
    text: 'கர்த்தர்மேல் நம்பிக்கைவைத்து, கர்த்தரைத் தன் நம்பிக்கையாகக்கொண்டிருக்கிற மனுஷன் பாக்கியவான். அவன் தண்ணீரண்டையிலே நாட்டப்பட்டதும், கால்வாய் ஓரமாகத் தன்வேர்களை விடுகிறதுமான, உஷ்ணம் வருகிறதைக் காணாமல் இலை பச்சையாயிருக்கிறதும், மழைத்தாழ்ச்சியான வருஷத்திலும் வருத்தமின்றித் தப்பாமல் கனி கொடுக்கிறதுமான மரத்தைப்போலிருப்பான்.',
  },
  {
    category: 'Popular',
    ref: 'யோவான் 3:16',
    text: 'தேவன், தம்முடைய ஒரேபேறான குமாரனை விசுவாசிக்கிறவன் எவனோ அவன் கெட்டுப்போகாமல் நித்தியஜீவனை அடையும்படிக்கு, அவரைத் தந்தருளி, இவ்வளவாய் உலகத்தில் அன்புகூர்ந்தார்.',
  },
  {
    category: 'Comfort',
    ref: 'சங்கீதம் 23:1',
    text: 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.',
  },
  {
    category: 'Birthday',
    ref: 'எண்ணாகமம் 6:24-25',
    text: 'கர்த்தர் உன்னை ஆசீர்வதித்து, உன்னைக் காக்கக்கடவர்; கர்த்தர் தம்முடைய முகத்தை உன்மேல் பிரகாசிக்கப்பண்ணி, உன்மேல் கிருபையாயிருக்கக்கடவர்.',
  },
  {
    category: 'Love',
    ref: '1 கொரிந்தியர் 13:4',
    text: 'அன்பு நீடிய சாந்தமும் தயவுமுள்ளது; அன்புக்குப் பொறாமையில்லை; அன்பு தன்னைப் புகழாது, இறுமாப்பாயிராது.',
  },
  {
    category: 'Strength',
    ref: 'பிலிப்பியர் 4:13',
    text: 'என்னைப் பெலப்படுத்துகிற கிறிஸ்துவினாலே எல்லாவற்றையுஞ்செய்ய எனக்குப் பெலனுண்டு.',
  },
  {
    category: 'Blessing',
    ref: 'சங்கீதம் 121:8',
    text: 'கர்த்தர் உன் போக்கையும் உன் வரத்தையும் இதுமுதற்கொண்டு என்றைக்கும் காப்பார்.',
  },
  {
    category: 'Wedding',
    ref: 'பிரசங்கி 4:9',
    text: 'ஒண்டியாயிருப்பதிலும் இருவர் கூடியிருப்பது நலம்; அவர்களுடைய பிரயாசத்தினால் அவர்களுக்கு நல்ல பலனுண்டாகும்.',
  },
  {
    category: 'Peace',
    ref: 'யோவான் 14:27',
    text: 'சமாதானத்தை உங்களுக்கு வைத்துப்போகிறேன், என்னுடைய சமாதானத்தையே உங்களுக்குக் கொடுக்கிறேன்.',
  },
];

const THEMES = [
  { id: 'indigo', name: 'Royal Purple', bg1: '#1e1b4b', bg2: '#3730a3', text: '#ffffff', accent: '#f5ad42' },
  { id: 'daylight', name: 'Clean Day', bg1: '#ffffff', bg2: '#f1f5f9', text: '#0f172a', accent: '#3b2a82' },
  { id: 'obsidian', name: 'Night Dark', bg1: '#0f1115', bg2: '#1f2937', text: '#ffffff', accent: '#f5ad42' },
  { id: 'gold', name: 'Sunset Gold', bg1: '#451a03', bg2: '#92400e', text: '#fef3c7', accent: '#fde68a' },
  { id: 'emerald', name: 'Emerald', bg1: '#022c22', bg2: '#065f46', text: '#ecfdf5', accent: '#6ee7b7' },
  { id: 'rose', name: 'Warm Rose', bg1: '#4c0519', bg2: '#881337', text: '#fff1f2', accent: '#fda4af' },
];

type SceneType = 'sunrise' | 'cross' | 'mountain' | 'water' | 'meadow' | 'night';

function detectVerseScene(text: string): SceneType {
  const s = (text || '').toLowerCase();
  if (/cross|love|jesus|grace|salvation|pray|faith|சிலுவை|அன்பு|இயேசு|கிருபை|இரட்சிப்பு|ஜெபம்/.test(s)) return 'cross';
  if (/mountain|rock|strength|shield|refuge|fortress|மலை|கன்மலை|பலன்|கேடகம்|அடைக்கலம்/.test(s)) return 'mountain';
  if (/water|river|rain|sea|spirit|living|தண்ணீர்|நதி|மழை|கடல்|ஆவி/.test(s)) return 'water';
  if (/shepherd|pasture|green|rest|field|மேய்ப்பன்|புல்வெளி|இளைப்பாறுதல்/.test(s)) return 'meadow';
  if (/night|star|fear|comfort|dark|moon|இரவு|நட்சத்திரம்|பயம்|ஆறுதல்|இருள்/.test(s)) return 'night';
  return 'sunrise';
}

function drawVerseScene(ctx: CanvasRenderingContext2D, w: number, h: number, scene: SceneType) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (scene === 'cross') {
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.55, '#7c2d12');
    sky.addColorStop(1, '#f59e0b');
  } else if (scene === 'mountain') {
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.55, '#334155');
    sky.addColorStop(1, '#94a3b8');
  } else if (scene === 'water') {
    sky.addColorStop(0, '#0c4a6e');
    sky.addColorStop(0.55, '#0284c7');
    sky.addColorStop(1, '#38bdf8');
  } else if (scene === 'meadow') {
    sky.addColorStop(0, '#064e3b');
    sky.addColorStop(0.55, '#047857');
    sky.addColorStop(1, '#fbbf24');
  } else if (scene === 'night') {
    sky.addColorStop(0, '#020617');
    sky.addColorStop(0.6, '#0f172a');
    sky.addColorStop(1, '#1e293b');
  } else {
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.45, '#b45309');
    sky.addColorStop(1, '#fde68a');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Atmospheric glow / sun / moon
  const glowX = scene === 'night' ? w * 0.78 : w * 0.5;
  const glowY = scene === 'night' ? h * 0.18 : h * 0.62;
  const glow = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, w * 0.55);
  glow.addColorStop(0, scene === 'night' ? 'rgba(226,232,240,0.45)' : 'rgba(254,243,199,0.55)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  if (scene === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 197) % w);
      const sy = ((i * 131) % Math.floor(h * 0.55));
      const r = (i % 3) + 1;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(glowX, glowY, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
  }

  // Rolling hills / peaks / water horizon
  if (scene === 'water') {
    ctx.fillStyle = 'rgba(12,74,110,0.65)';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    for (let y = h * 0.71; y < h; y += 34) {
      ctx.beginPath();
      ctx.moveTo(w * 0.15, y);
      ctx.lineTo(w * 0.85, y);
      ctx.stroke();
    }
  } else if (scene === 'mountain') {
    ctx.fillStyle = 'rgba(15,23,42,0.7)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.72);
    ctx.lineTo(w * 0.28, h * 0.52);
    ctx.lineTo(w * 0.55, h * 0.68);
    ctx.lineTo(w * 0.82, h * 0.48);
    ctx.lineTo(w, h * 0.66);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = scene === 'meadow' ? 'rgba(6,78,59,0.78)' : 'rgba(15,23,42,0.62)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.76);
    ctx.quadraticCurveTo(w * 0.5, h * 0.63, w, h * 0.78);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  if (scene === 'cross') {
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    const cx = w * 0.5;
    const baseY = h * 0.73;
    ctx.fillRect(cx - 10, baseY - 190, 20, 200);
    ctx.fillRect(cx - 65, baseY - 140, 130, 18);
  }

  // Soft dark readability scrim so Tamil & English text pops cleanly
  ctx.fillStyle = 'rgba(2,6,23,0.38)';
  ctx.fillRect(0, 0, w, h);
}

export default function VerseImageMakerClient() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dayMode, setDayMode] = useState(true);
  const [selectedCat, setSelectedCat] = useState('Popular');
  const [verseText, setVerseText] = useState(VERSES[0].text);
  const [verseRef, setVerseRef] = useState(VERSES[0].ref);
  const [customInput, setCustomInput] = useState('');
  const [themeId, setThemeId] = useState('indigo');
  const [ratio, setRatio] = useState<'1:1' | '9:16'>('1:1');
  const [fontSize, setFontSize] = useState(40);
  const [showWatermark, setShowWatermark] = useState(true);
  const [showEditor, setShowEditor] = useState(false);

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const [bgMode, setBgMode] = useState<'plain' | 'scene'>('plain');
  const activeScene = detectVerseScene(verseText);
  const filteredVerses = VERSES.filter((v) => selectedCat === 'Popular' || v.category === selectedCat);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cr-theme');
      if (saved === 'dark') setDayMode(false);
    } catch {}
  }, []);

  const toggleMode = () => {
    const next = !dayMode;
    setDayMode(next);
    document.documentElement.classList.toggle('cr-light', next);
    document.documentElement.classList.toggle('cr-dark', !next);
    try {
      localStorage.setItem('cr-theme', next ? 'light' : 'dark');
    } catch {}
  };

  useEffect(() => {
    if (!showEditor) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 1080;
    const height = ratio === '1:1' ? 1080 : 1920;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (bgMode === 'scene') {
      drawVerseScene(ctx, width, height, activeScene);
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, theme.bg1);
      grad.addColorStop(1, theme.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.strokeStyle = theme.accent + '55';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    ctx.fillStyle = bgMode === 'scene' ? '#ffffff' : theme.text;
    ctx.font = `700 ${fontSize}px system-ui, "Noto Sans Tamil", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxWidth = width - 170;
    const words = verseText.trim().split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lh = fontSize * 1.5;
    const startY = height / 2 - ((lines.length - 1) * lh) / 2 - 28;
    lines.forEach((line, i) => ctx.fillText(line, width / 2, startY + i * lh));

    ctx.fillStyle = theme.accent;
    ctx.font = `800 32px system-ui, "Noto Sans Tamil", sans-serif`;
    ctx.fillText(`— ${verseRef}`, width / 2, startY + lines.length * lh + 36);

    if (showWatermark) {
      ctx.fillStyle = theme.text + 'AA';
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.fillText('✝ Christ Rhythm', width / 2, height - 90);
    }
  }, [showEditor, verseText, verseRef, theme, ratio, fontSize, showWatermark, bgMode, activeScene]);

  const handleOpenCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const val = customInput.trim();
    if (!val) return;
    if (val.length > 40) {
      setVerseText(val);
      setVerseRef('Holy Bible');
    } else {
      setVerseRef(val);
    }
    setShowEditor(true);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `christ-rhythm-${verseRef.replace(/[^a-zA-Z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Exact Day & Night palette matching reference screenshots
  const pageBg = dayMode ? 'bg-[#f8f9fb] text-[#111827]' : 'bg-[#0f1115] text-white';
  const cardBg = dayMode ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#14161c] border-slate-800';
  const inputBg = dayMode ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400' : 'bg-[#14161c] border-slate-800 text-white placeholder:text-slate-500';
  const subText = dayMode ? 'text-slate-500' : 'text-slate-400';

  return (
    <div className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 transition-colors ${pageBg}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Day/Night Moon Toggle Row */}
        <div className="flex items-center justify-between">
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">Verse Images</h1>
          <button
            type="button"
            onClick={toggleMode}
            aria-label="Toggle Day / Night Mode"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
              dayMode ? 'border-slate-300 bg-white text-slate-800 hover:border-[#3b2a82]' : 'border-slate-700 bg-[#14161c] text-slate-200 hover:border-[#f5ad42]'
            }`}
          >
            {dayMode ? (
              <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            )}
          </button>
        </div>

        {/* Today's Verse Card (exact match to Day/Night screenshots) */}
        <div className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${cardBg}`}>
          <p className={`text-xs font-bold tracking-wider uppercase ${subText}`}>
            TODAY&apos;S VERSE · {verseRef}
          </p>
          <p className="text-lg sm:text-2xl font-extrabold leading-relaxed">
            {verseText}
          </p>
          <button
            type="button"
            onClick={() => setShowEditor(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3b2a82] hover:bg-[#4c37a3] px-5 py-3 text-sm font-bold text-white transition shadow-sm"
          >
            🖼️ Make an image of this verse
          </button>
        </div>

        {/* Custom Verse Input */}
        <form onSubmit={handleOpenCustom} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Any verse: John 3:16, சங்கீதம் 23:1..."
            className={`flex-1 min-w-[240px] rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3b2a82] ${inputBg}`}
          />
          <button
            type="submit"
            className="rounded-xl bg-[#3b2a82] hover:bg-[#4c37a3] px-6 py-3 text-sm font-bold text-white transition"
          >
            🔍 Open
          </button>
        </form>

        {/* Or pick a verse */}
        <div className="space-y-3">
          <h2 className="text-base font-extrabold">Or pick a verse</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const active = selectedCat === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCat(c.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold border transition ${
                    active
                      ? dayMode
                        ? 'bg-[#3b2a82]/10 border-[#3b2a82] text-[#3b2a82]'
                        : 'bg-indigo-600/30 border-indigo-400 text-white'
                      : dayMode
                      ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                      : 'bg-[#14161c] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {filteredVerses.map((v) => (
              <button
                key={v.ref}
                type="button"
                onClick={() => {
                  setVerseText(v.text);
                  setVerseRef(v.ref);
                  setShowEditor(true);
                }}
                className={`text-left rounded-2xl border p-5 transition hover:border-[#3b2a82] ${cardBg}`}
              >
                <p className="text-xs font-bold text-[#3b2a82] dark:text-[#f5ad42]">{v.ref}</p>
                <p className="text-sm font-semibold mt-1.5 leading-relaxed">{v.text}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Image Generator */}
        {showEditor && (
          <div className={`rounded-2xl border p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start ${cardBg}`}>
            <div className="flex flex-col items-center gap-4">
              <canvas
                ref={canvasRef}
                className="w-full max-w-[380px] rounded-xl border border-slate-300/40 shadow-xl"
              />
              <button
                type="button"
                onClick={handleDownload}
                className="w-full max-w-[380px] rounded-xl bg-[#3b2a82] hover:bg-[#4c37a3] text-white font-extrabold text-sm py-3 transition"
              >
                ⬇ Download PNG Image
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={`text-xs font-bold uppercase ${subText}`}>Verse Text</label>
                <textarea
                  value={verseText}
                  onChange={(e) => setVerseText(e.target.value)}
                  rows={4}
                  className={`mt-1 w-full rounded-xl border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3b2a82] ${inputBg}`}
                />
              </div>

              <div>
                <label className={`text-xs font-bold uppercase ${subText}`}>Reference</label>
                <input
                  type="text"
                  value={verseRef}
                  onChange={(e) => setVerseRef(e.target.value)}
                  className={`mt-1 w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3b2a82] ${inputBg}`}
                />
              </div>

              <div>
                <label className={`text-xs font-bold uppercase ${subText}`}>Background Style</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBgMode('plain')}
                    className={`rounded-lg px-3 py-2 text-xs font-bold border transition ${
                      bgMode === 'plain'
                        ? 'border-[#3b2a82] bg-[#3b2a82] text-white'
                        : dayMode
                        ? 'border-slate-200 bg-slate-50 text-slate-700'
                        : 'border-slate-800 bg-[#0f1115] text-slate-300'
                    }`}
                  >
                    Plain Gradient
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgMode('scene')}
                    className={`rounded-lg px-3 py-2 text-xs font-bold border transition ${
                      bgMode === 'scene'
                        ? 'border-amber-500 bg-amber-500 text-[#0f1115]'
                        : dayMode
                        ? 'border-slate-200 bg-slate-50 text-slate-700'
                        : 'border-slate-800 bg-[#0f1115] text-slate-300'
                    }`}
                  >
                    Verse Scene (Auto)
                  </button>
                </div>
                {bgMode === 'scene' && (
                  <p className={`mt-1 text-[11px] ${subText}`}>
                    Auto-selected scene for this verse: <strong>{activeScene}</strong>
                  </p>
                )}
              </div>

              <div>
                <label className={`text-xs font-bold uppercase ${subText}`}>Theme</label>
                <div className="mt-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`rounded-lg px-3 py-2 text-xs font-bold border transition ${
                        themeId === t.id
                          ? 'border-[#3b2a82] bg-[#3b2a82] text-white'
                          : dayMode
                          ? 'border-slate-200 bg-slate-50 text-slate-700'
                          : 'border-slate-800 bg-[#0f1115] text-slate-300'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-xs font-bold uppercase ${subText}`}>Size</label>
                  <div className="mt-1 flex gap-2">
                    {(['1:1', '9:16'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRatio(r)}
                        className={`flex-1 rounded-lg py-2 text-xs font-bold border ${
                          ratio === r
                            ? 'bg-[#3b2a82] border-[#3b2a82] text-white'
                            : dayMode
                            ? 'bg-slate-50 border-slate-200 text-slate-700'
                            : 'bg-[#0f1115] border-slate-800 text-slate-300'
                        }`}
                      >
                        {r === '1:1' ? '1:1 Post' : '9:16 Story'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={`text-xs font-bold uppercase ${subText}`}>Font ({fontSize}px)</label>
                  <input
                    type="range"
                    min={28}
                    max={64}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-[#3b2a82] mt-3"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={showWatermark}
                  onChange={(e) => setShowWatermark(e.target.checked)}
                  className="accent-[#3b2a82]"
                />
                Show &quot;✝ Christ Rhythm&quot; watermark
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
