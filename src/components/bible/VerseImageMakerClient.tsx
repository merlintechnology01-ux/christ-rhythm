'use client';

import { useEffect, useRef, useState } from 'react';

interface VersePreset {
  category: string;
  label: string;
  ref: string;
  text: string;
}

const CATEGORIES = [
  { key: 'Popular', label: 'Popular' },
  { key: 'Birthday', label: 'Birthday பிறந்தநாள்' },
  { key: 'Love', label: 'Love அன்பு' },
  { key: 'Comfort', label: 'Comfort ஆறுதல்' },
  { key: 'Strength', label: 'Strength பெலன்' },
  { key: 'Blessing', label: 'Blessing ஆசீர்வாதம்' },
  { key: 'Wedding', label: 'Wedding திருமணம்' },
  { key: 'Peace', label: 'Peace சமாதானம்' },
] as const;

const VERSES: VersePreset[] = [
  {
    category: 'Popular',
    label: 'எரேமியா 17:7-8',
    ref: 'எரேமியா 17:7-8',
    text: 'கர்த்தர்மேல் நம்பிக்கைவைத்து, கர்த்தரைத் தன் நம்பிக்கையாகக்கொண்டிருக்கிற மனுஷன் பாக்கியவான். அவன் தண்ணீரண்டையிலே நாட்டப்பட்டதும், கால்வாய் ஓரமாகத்தன்வேர்களை விடுகிறதும், உஷ்ணம் வருகிறதைக் காணாமல் இலை பச்சையாயிருக்கிறதும், மழைத்தாழ்ச்சியான வருஷத்திலும் வருத்தமின்றித் தப்பாமல் கனி கொடுக்கிறதுமான மரத்தைப்போலிருப்பான்.',
  },
  {
    category: 'Popular',
    label: 'சங்கீதம் 23:1',
    ref: 'சங்கீதம் 23:1',
    text: 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.',
  },
  {
    category: 'Birthday',
    label: 'எண்ணாகமம் 6:24',
    ref: 'எண்ணாகமம் 6:24-25',
    text: 'கர்த்தர் உன்னை ஆசீர்வதித்து, உன்னைக் காக்கக்கடவர்; கர்த்தர் தம்முடைய முகத்தை உன்மேல் பிரகாசிக்கப்பண்ணி, உன்மேல் கிருபையாயிருக்கக்கடவர்.',
  },
  {
    category: 'Love',
    label: 'யோவான் 3:16',
    ref: 'யோவான் 3:16',
    text: 'தேவன், தம்முடைய ஒரேபேறான குமாரனை விசுவாசிக்கிறவன் எவனோ அவன் கெட்டுப்போகாமல் நித்தியஜீவனை அடையும்படிக்கு, அவரைத் தந்தருளி, இவ்வளவாய் உலகத்தில் அன்புகூர்ந்தார்.',
  },
  {
    category: 'Comfort',
    label: 'மத்தேயு 11:28',
    ref: 'மத்தேயு 11:28',
    text: 'வருத்தப்பட்டுப் பாரஞ்சுமக்கிறவர்களே! நீங்கள் எல்லாரும் என்னிடத்தில் வாருங்கள்; நான் உங்களுக்கு இளைப்பாறுதல் தருவேன்.',
  },
  {
    category: 'Strength',
    label: 'பிலிப்பியர் 4:13',
    ref: 'பிலிப்பியர் 4:13',
    text: 'என்னைப் பெலப்படுத்துகிற கிறிஸ்துவினாலே எல்லாவற்றையுஞ்செய்ய எனக்குப் பெலனுண்டு.',
  },
  {
    category: 'Blessing',
    label: 'சங்கீதம் 91:11',
    ref: 'சங்கீதம் 91:11',
    text: 'உன் வழிகளிலெல்லாம் உன்னைக் காக்கும்படி, உனக்காகத் தம்முடைய தூதர்களுக்குக் கட்டளையிடுவார்.',
  },
  {
    category: 'Wedding',
    label: '1 கொரிந்தியர் 13:4',
    ref: '1 கொரிந்தியர் 13:4',
    text: 'அன்பு நீடிய சாந்தமும் தயவுமுள்ளது; அன்புக்குப் பொறாமையில்லை; அன்பு தன்னைப் புகழாது, இறுமாப்பாயிராது.',
  },
  {
    category: 'Peace',
    label: 'யோவான் 14:27',
    ref: 'யோவான் 14:27',
    text: 'சமாதானத்தை உங்களுக்கு வைத்துப்போகிறேன், என்னுடைய சமாதானத்தையே உங்களுக்குக் கொடுக்கிறேன்.',
  },
];

const BG_THEMES = [
  { key: 'purple', label: 'Royal Purple', c1: '#2e2269', c2: '#5639a6' },
  { key: 'navy', label: 'Deep Navy', c1: '#06295c', c2: '#0f172a' },
  { key: 'gold', label: 'Warm Gold', c1: '#78350f', c2: '#1c1917' },
  { key: 'emerald', label: 'Forest Green', c1: '#064e3b', c2: '#022c22' },
  { key: 'dark', label: 'Pure Black', c1: '#18181b', c2: '#09090b' },
] as const;

export default function VerseImageMakerClient() {
  const [activeCat, setActiveCat] = useState<string>('Popular');
  const [selectedRef, setSelectedRef] = useState(VERSES[0].ref);
  const [selectedText, setSelectedText] = useState(VERSES[0].text);
  const [customInput, setCustomInput] = useState('');
  const [showMaker, setShowMaker] = useState(false);
  const [bgKey, setBgKey] = useState<string>('purple');
  const [fontSize, setFontSize] = useState(34);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const visibleVerses = VERSES.filter((v) => v.category === activeCat);
  const bg = BG_THEMES.find((t) => t.key === bgKey) || BG_THEMES[0];

  const handleOpenCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const q = customInput.trim();
    if (!q) return;
    const match = VERSES.find(
      (v) =>
        v.ref.toLowerCase().includes(q.toLowerCase()) ||
        v.text.toLowerCase().includes(q.toLowerCase())
    );
    if (match) {
      setSelectedRef(match.ref);
      setSelectedText(match.text);
    } else {
      setSelectedRef(q);
      setSelectedText(q);
    }
    setShowMaker(true);
  };

  useEffect(() => {
    if (!showMaker || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, bg.c1);
    grad.addColorStop(1, bg.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle inner border
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 4;
    ctx.strokeRect(54, 54, W - 108, H - 108);

    // Brand label
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("TODAY'S VERSE", W / 2, 140);

    // Word-wrap verse text
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${fontSize}px sans-serif`;
    const maxWidth = W - 180;
    const words = selectedText.split(/\s+/);
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    const lineHeight = fontSize * 1.55;
    const startY = H / 2 - (lines.length * lineHeight) / 2 + 20;
    lines.forEach((l, i) => {
      ctx.fillText(l, W / 2, startY + i * lineHeight);
    });

    // Reference
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(`— ${selectedRef}`, W / 2, Math.min(H - 170, startY + lines.length * lineHeight + 50));

    // Footer watermark
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Christ Rhythm', W / 2, H - 96);
  }, [showMaker, selectedRef, selectedText, bg, fontSize]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `christ-rhythm-verse-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#16171a] text-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Today's Verse Card */}
        <div className="rounded-2xl bg-[#111214] border border-slate-800 p-6 sm:p-8 space-y-5 shadow-lg">
          <div className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">
            TODAY&apos;S VERSE • <span className="text-slate-200">{selectedRef}</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-white leading-relaxed">
            {selectedText}
          </p>
          <button
            type="button"
            onClick={() => setShowMaker(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4c3b8e] hover:bg-[#5c48aa] px-5 py-3 text-sm font-bold text-white transition"
          >
            🖼️ Make an image of this verse
          </button>
        </div>

        {/* Search / Custom Verse Input */}
        <form onSubmit={handleOpenCustom} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Any verse: John 3:16, சங்கீதம் 23:1..."
            className="w-full sm:w-[400px] rounded-xl bg-[#111214] border border-slate-700 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#4c3b8e] hover:bg-[#5c48aa] px-5 py-3 text-sm font-bold text-white transition"
          >
            🔍 Open
          </button>
        </form>

        {/* Or pick a verse */}
        <div className="space-y-3 pt-2">
          <h2 className="text-lg font-extrabold text-white">Or pick a verse</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setActiveCat(c.key)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition border ${
                  activeCat === c.key
                    ? 'bg-[#2a2242] border-[#6b52c7] text-[#c4b5fd]'
                    : 'bg-[#111214] border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {visibleVerses.map((v) => (
              <button
                key={v.ref}
                type="button"
                onClick={() => {
                  setSelectedRef(v.ref);
                  setSelectedText(v.text);
                }}
                className="text-left rounded-xl bg-[#111214] border border-slate-800 hover:border-purple-500/70 p-4 space-y-1.5 transition"
              >
                <div className="text-xs font-extrabold text-amber-400">{v.label}</div>
                <p className="text-sm text-slate-200 line-clamp-2">{v.text}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Image Generator Drawer */}
        {showMaker && (
          <div className="rounded-2xl bg-[#111214] border border-purple-500/50 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold text-white">Verse Image Generator</h3>
              <button
                type="button"
                onClick={() => setShowMaker(false)}
                className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-bold text-slate-300 hover:bg-slate-700"
              >
                Close
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {BG_THEMES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setBgKey(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    bgKey === t.key
                      ? 'bg-amber-400 text-[#06295c]'
                      : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFontSize((f) => Math.max(22, f - 4))}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontSize((f) => Math.min(54, f + 4))}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold"
              >
                A+
              </button>
              <button
                type="button"
                onClick={downloadPng}
                className="ml-auto px-5 py-2 rounded-xl bg-amber-400 text-[#06295c] hover:bg-amber-300 text-xs font-extrabold"
              >
                ⬇️ Download PNG
              </button>
            </div>

            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                className="w-full max-w-[480px] aspect-square rounded-2xl border border-slate-700 shadow-2xl"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
