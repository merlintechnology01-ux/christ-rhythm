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

const LANG_OPTIONS = [
  { id: 'Tamil', native: 'தமிழ்' },
  { id: 'English', native: 'English' },
  { id: 'Telugu', native: 'తెలుగు' },
  { id: 'Malayalam', native: 'മലയാളം' },
  { id: 'Hindi', native: 'हिन्दी' },
  { id: 'Kannada', native: 'ಕನ್ನಡ' },
  { id: 'Bengali', native: 'বাংলা' },
  { id: 'Marathi', native: 'मराठी' },
  { id: 'Odia', native: 'ଓଡ଼ିଆ' },
  { id: 'Assamese', native: 'অসমীয়া' },
];

const WISH_PRESETS = [
  'Happy Birthday',
  'Happy Anniversary',
  'பிறந்தநாள் வாழ்த்துக்கள்',
  'திருமண நாள் வாழ்த்துக்கள்',
  'God Bless You',
];

const VERSES: VerseItem[] = [
  {
    category: 'Popular',
    ref: 'எரேமியா 17:7-8',
    text: 'கர்த்தர்மேல் நம்பிக்கைவைத்து, கர்த்தரைத் தன் நம்பிக்கையாகக்கொண்டிருக்கிற மனுஷன் பாக்கியவான். அவன் தண்ணீரண்டையிலே நாட்டப்பட்டதும், கால்வாய் ஓரமாகத் தன்வேர்களை விடுகிறதுமான மரத்தைப்போலிருப்பான்.',
  },
  {
    category: 'Popular',
    ref: 'யோவான் 3:16',
    text: 'தேவன் தம்முடைய ஒரேபேறான குமாரனை விசுவாசிக்கிறவன் எவனோ அவன் கெட்டுப்போகாமல் நித்தியஜீவனை அடையும்படிக்கு, அவரைத் தந்தருளி, இவ்வளவாய் உலகத்தில் அன்புகூர்ந்தார்.',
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
    category: 'Comfort',
    ref: 'சங்கீதம் 23:4',
    text: 'நான் மரண இருளின் பள்ளத்தாக்கிலே நடந்தாலும் பொல்லாப்புக்குப் பயப்படேன்; தேவரீர் என்னோடேகூட இருக்கிறீர்.',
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
  { id: 'indigo', name: 'Midnight Indigo', bg1: '#1e1b4b', bg2: '#312e81', text: '#ffffff', accent: '#f5ad42' },
  { id: 'obsidian', name: 'Clean Dark', bg1: '#0f1115', bg2: '#1f2937', text: '#ffffff', accent: '#f5ad42' },
  { id: 'gold', name: 'Sunset Gold', bg1: '#451a03', bg2: '#92400e', text: '#fef3c7', accent: '#fde68a' },
  { id: 'emerald', name: 'Royal Emerald', bg1: '#022c22', bg2: '#065f46', text: '#ecfdf5', accent: '#6ee7b7' },
  { id: 'rose', name: 'Warm Rose', bg1: '#4c0519', bg2: '#881337', text: '#fff1f2', accent: '#fda4af' },
  { id: 'daylight', name: 'Daylight Clean', bg1: '#f8fafc', bg2: '#e2e8f0', text: '#0f172a', accent: '#4f46e5' },
];

export default function VerseImageMakerClient() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedCat, setSelectedCat] = useState('Popular');
  const [verseText, setVerseText] = useState(VERSES[0].text);
  const [verseRef, setVerseRef] = useState(VERSES[0].ref);
  const [customInput, setCustomInput] = useState('');
  const [themeId, setThemeId] = useState('indigo');
  const [ratio, setRatio] = useState<'1:1' | '9:16'>('1:1');
  const [fontSize, setFontSize] = useState(44);
  const [showWatermark, setShowWatermark] = useState(true);
  const [selectedLang, setSelectedLang] = useState('Tamil');
  const [wishHeading, setWishHeading] = useState('');
  const [showEditor, setShowEditor] = useState(true);

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const filteredVerses = VERSES.filter((v) => selectedCat === 'Popular' || v.category === selectedCat);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 1080;
    const height = ratio === '1:1' ? 1080 : 1920;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle border frame
    ctx.strokeStyle = theme.accent + '55';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    // Verse text wrap
    ctx.fillStyle = theme.text;
    ctx.font = `700 ${fontSize}px system-ui, "Noto Sans Tamil", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxWidth = width - 180;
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

    if (wishHeading.trim()) {
      ctx.fillStyle = theme.accent;
      ctx.font = '800 38px system-ui, "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif';
      ctx.fillText(wishHeading.trim(), width / 2, 130);
    }

    const lineHeight = fontSize * 1.48;
    const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2 - 30;
    lines.forEach((line, i) => {
      ctx.fillText(line, width / 2, startY + i * lineHeight);
    });

    // Reference
    ctx.fillStyle = theme.accent;
    ctx.font = `800 34px system-ui, "Noto Sans Tamil", sans-serif`;
    ctx.fillText(`— ${verseRef}`, width / 2, startY + lines.length * lineHeight + 36);

    // Watermark
    if (showWatermark) {
      ctx.fillStyle = theme.text + 'AA';
      ctx.font = '600 26px system-ui, sans-serif';
      ctx.fillText('✝ Christ Rhythm', width / 2, height - 95);
    }
  }, [verseText, verseRef, theme, ratio, fontSize, showWatermark, wishHeading]);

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

  return (
    <div className="min-h-screen bg-[#0f1115] text-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Today's Verse Card (matching reference) */}
        <div className="rounded-2xl bg-[#14161c] border border-slate-800 p-6 sm:p-8 space-y-5">
          <p className="text-xs font-bold tracking-wider uppercase text-slate-400">
            TODAY&apos;S VERSE · <span className="text-[#f5ad42]">{verseRef}</span>
          </p>
          <p className="text-lg sm:text-2xl font-extrabold leading-relaxed text-white">
            {verseText}
          </p>
          <button
            type="button"
            onClick={() => setShowEditor(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-bold text-white transition shadow"
          >
            🖼️ Make an image of this verse
          </button>
        </div>

        {/* 10-Language Quick Selector */}
        <div className="rounded-2xl bg-[#14161c] border border-slate-800 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#f5ad42]">
              10 Languages Supported
            </p>
            <p className="text-[11px] text-slate-400">
              Select a language &amp; paste or edit any verse below
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {LANG_OPTIONS.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => {
                  setSelectedLang(lang.id);
                  if (lang.id === 'English') {
                    setVerseRef('John 3:16');
                    setVerseText('For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.');
                  }
                  setShowEditor(true);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                  selectedLang === lang.id
                    ? 'bg-[#f5ad42] border-[#f5ad42] text-[#071930]'
                    : 'bg-[#0f1115] border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                {lang.native}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Verse Input */}
        <form onSubmit={handleOpenCustom} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Any verse: John 3:16, சங்கீதம் 23:1... or paste full verse text"
            className="flex-1 min-w-[240px] rounded-xl bg-[#14161c] border border-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-bold text-white transition"
          >
            🔍 Open
          </button>
        </form>

        {/* Category Pills */}
        <div className="space-y-3">
          <h2 className="text-base font-extrabold text-white">Or pick a verse</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCat(c.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold border transition ${
                  selectedCat === c.id
                    ? 'bg-indigo-600/30 border-indigo-400 text-white'
                    : 'bg-[#14161c] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {filteredVerses.map((v) => (
              <button
                key={v.ref}
                type="button"
                onClick={() => {
                  setVerseText(v.text);
                  setVerseRef(v.ref);
                  setShowEditor(true);
                }}
                className="text-left rounded-xl bg-[#14161c] border border-slate-800 hover:border-indigo-400 p-4 transition"
              >
                <p className="text-xs font-bold text-[#f5ad42]">{v.ref}</p>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">{v.text}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Image Generator */}
        {showEditor && (
          <div className="rounded-2xl bg-[#14161c] border border-slate-800 p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="flex flex-col items-center gap-4">
              <canvas
                ref={canvasRef}
                className="w-full max-w-[380px] rounded-xl border border-slate-700 shadow-2xl"
              />
              <button
                type="button"
                onClick={handleDownload}
                className="w-full max-w-[380px] rounded-xl bg-[#f5ad42] hover:bg-amber-400 text-[#0f1115] font-extrabold text-sm py-3 transition"
              >
                ⬇ Download PNG Image
              </button>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Verse Text</label>
                <textarea
                  value={verseText}
                  onChange={(e) => setVerseText(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl bg-[#0f1115] border border-slate-800 p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Reference</label>
                <input
                  type="text"
                  value={verseRef}
                  onChange={(e) => setVerseRef(e.target.value)}
                  className="w-full rounded-xl bg-[#0f1115] border border-slate-800 px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Wish Heading (Birthday / Anniversary)
                  </label>
                  <input
                    type="text"
                    value={wishHeading}
                    onChange={(e) => setWishHeading(e.target.value)}
                    placeholder="e.g. Happy Anniversary, David & Sarah!"
                    className="w-full rounded-lg bg-[#0f1115] border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {WISH_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setWishHeading(preset)}
                        className="rounded-full bg-[#0f1115] border border-slate-700 px-2.5 py-1 text-[10px] font-semibold text-slate-200 hover:border-[#f5ad42]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="text-xs font-bold text-slate-400 uppercase">Color Theme</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`rounded-lg px-3 py-2 text-xs font-bold border transition ${
                        themeId === t.id
                          ? 'border-[#f5ad42] bg-[#f5ad42]/15 text-white'
                          : 'border-slate-800 bg-[#0f1115] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Size</label>
                  <div className="flex gap-2">
                    {(['1:1', '9:16'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRatio(r)}
                        className={`flex-1 rounded-lg py-2 text-xs font-bold border ${
                          ratio === r
                            ? 'bg-indigo-600 border-indigo-400 text-white'
                            : 'bg-[#0f1115] border-slate-800 text-slate-300'
                        }`}
                      >
                        {r === '1:1' ? '1:1 Post' : '9:16 Story'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Font Size ({fontSize}px)
                  </label>
                  <input
                    type="range"
                    min={28}
                    max={64}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-indigo-500 mt-2"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showWatermark}
                  onChange={(e) => setShowWatermark(e.target.checked)}
                  className="accent-[#f5ad42]"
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
