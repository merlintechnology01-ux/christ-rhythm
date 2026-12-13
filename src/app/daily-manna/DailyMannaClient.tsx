'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

interface DbVerse {
  id: number | string;
  verse: string;
  reference: string;
  devotional?: string | null;
  verseDate?: string | null;
  category?: string;
  status?: 'PUBLISHED' | 'HIDDEN';
}

interface StoredCalendarVerse {
  id: string;
  date: string;
  category?: string;
  reference: string;
  verse: string;
  status?: 'PUBLISHED' | 'HIDDEN';
}

const DAILY_MANNA_STORAGE_KEY = 'cr_daily_manna_365_v1';
const PAGE_SIZE = 20;

const CATEGORIES = [
  { id: 'Popular', label: 'All / Popular' },
  { id: 'Birthday', label: 'Birthday பிறந்தநாள்' },
  { id: 'Love', label: 'Love அன்பு' },
  { id: 'Comfort', label: 'Comfort ஆறுதல்' },
  { id: 'Strength', label: 'Strength பெலன்' },
  { id: 'Blessing', label: 'Blessing ஆசீர்வாதம்' },
  { id: 'Wedding', label: 'Wedding திருமணம்' },
  { id: 'Peace', label: 'Peace சமாதானம்' },
];

const BUILTIN_VERSES = [
  {
    category: 'Popular',
    reference: 'எரேமியா 17:7-8',
    verse: 'கர்த்தர்மேல் நம்பிக்கைவைத்து, கர்த்தரைத் தன் நம்பிக்கையாகக்கொண்டிருக்கிற மனுஷன் பாக்கியவான். அவன் தண்ணீரண்டையிலே நாட்டப்பட்டதும், கால்வாய் ஓரமாகத் தன்வேர்களை விடுகிறதுமான மரத்தைப்போலிருப்பான்.',
  },
  {
    category: 'Popular',
    reference: 'யோவான் 3:16',
    verse: 'தேவன், தம்முடைய ஒரேபேறான குமாரனை விசுவாசிக்கிறவன் எவனோ அவன் கெட்டுப்போகாமல் நித்தியஜீவனை அடையும்படிக்கு, அவரைத் தந்தருளி, இவ்வளவாய் உலகத்தில் அன்புகூர்ந்தார்.',
  },
  {
    category: 'Comfort',
    reference: 'சங்கீதம் 23:1',
    verse: 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.',
  },
  {
    category: 'Birthday',
    reference: 'எண்ணாகமம் 6:24-25',
    verse: 'கர்த்தர் உன்னை ஆசீர்வதித்து, உன்னைக் காக்கக்கடவர்; கர்த்தர் தம்முடைய முகத்தை உன்மேல் பிரகாசிக்கப்பண்ணி, உன்மேல் கிருபையாயிருக்கக்கடவர்.',
  },
  {
    category: 'Love',
    reference: '1 கொரிந்தியர் 13:4',
    verse: 'அன்பு நீடிய சாந்தமும் தயவுமுள்ளது; அன்புக்குப் பொறாமையில்லை; அன்பு தன்னைப் புகழாது, இறுமாப்பாயிராது.',
  },
  {
    category: 'Strength',
    reference: 'பிலிப்பியர் 4:13',
    verse: 'என்னைப் பெலப்படுத்துகிற கிறிஸ்துவினாலே எல்லாவற்றையுஞ்செய்ய எனக்குப் பெலனுண்டு.',
  },
  {
    category: 'Blessing',
    reference: 'சங்கீதம் 121:8',
    verse: 'கர்த்தர் உன் போக்கையும் உன் வரத்தையும் இதுமுதற்கொண்டு என்றைக்கும் காப்பார்.',
  },
  {
    category: 'Wedding',
    reference: 'பிரசங்கி 4:9',
    verse: 'ஒண்டியாயிருப்பதிலும் இருவர் கூடியிருப்பது நலம்; அவர்களுடைய பிரயாசத்தினால் அவர்களுக்கு நல்ல பலனுண்டாகும்.',
  },
  {
    category: 'Peace',
    reference: 'யோவான் 14:27',
    verse: 'சமாதானத்தை உங்களுக்கு வைத்துப்போகிறேன், என்னுடைய சமாதானத்தையே உங்களுக்குக் கொடுக்கிறேன்.',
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

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function splitBilingual(text: string): string[] {
  return (text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default function DailyMannaClient({ initialVerses }: { initialVerses: DbVerse[] }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackFirst = initialVerses[0] || BUILTIN_VERSES[0];

  const [tab, setTab] = useState<'verses' | 'image'>('verses');
  const [dayMode, setDayMode] = useState(false);
  const [calendarVerses, setCalendarVerses] = useState<DbVerse[]>([]);
  const [selectedCat, setSelectedCat] = useState('Popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [verseText, setVerseText] = useState(fallbackFirst.verse);
  const [verseRef, setVerseRef] = useState(fallbackFirst.reference);
  const [customInput, setCustomInput] = useState('');
  const [themeId, setThemeId] = useState('indigo');
  const [ratio, setRatio] = useState<'1:1' | '9:16'>('1:1');
  const [fontSize, setFontSize] = useState(38);
  const [showWatermark, setShowWatermark] = useState(true);

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  // Sync theme + 365 calendar verses from localStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('cr-theme');
      if (savedTheme === 'light') setDayMode(true);
    } catch {}

    const loadCalendar = () => {
      try {
        const raw = localStorage.getItem(DAILY_MANNA_STORAGE_KEY);
        if (!raw) {
          setCalendarVerses([]);
          return;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
          setCalendarVerses([]);
          return;
        }
        const published = (parsed as StoredCalendarVerse[])
          .filter((item) => item && item.status !== 'HIDDEN' && item.verse && item.verse.trim())
          .map((item) => ({
            id: item.id,
            verse: item.verse.trim(),
            reference: (item.reference || '').trim(),
            verseDate: item.date || null,
            category: item.category || 'Popular',
            status: item.status || 'PUBLISHED',
          }));

        setCalendarVerses(published);

        if (published.length > 0) {
          const today = getTodayIso();
          const match = published.find((v) => v.verseDate === today) || published[0];
          setVerseText(match.verse);
          setVerseRef(match.reference);
        }
      } catch {
        setCalendarVerses([]);
      }
    };

    loadCalendar();
    window.addEventListener('storage', loadCalendar);
    return () => window.removeEventListener('storage', loadCalendar);
  }, []);

  const allDisplayVerses = useMemo<DbVerse[]>(() => {
    if (calendarVerses.length > 0) return calendarVerses;
    if (initialVerses.length > 0) return initialVerses;
    return BUILTIN_VERSES.map((v, i) => ({
      id: `builtin-${i}`,
      verse: v.verse,
      reference: v.reference,
      category: v.category,
    }));
  }, [calendarVerses, initialVerses]);

  const filteredVerses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDisplayVerses.filter((v) => {
      const catOk =
        selectedCat === 'Popular' ||
        !v.category ||
        v.category.toLowerCase() === selectedCat.toLowerCase();
      if (!catOk) return false;
      if (!q) return true;
      return (
        (v.reference || '').toLowerCase().includes(q) ||
        (v.verse || '').toLowerCase().includes(q) ||
        (v.verseDate || '').toLowerCase().includes(q)
      );
    });
  }, [allDisplayVerses, selectedCat, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredVerses.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedVerses = filteredVerses.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [selectedCat, searchQuery]);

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
    if (tab !== 'image') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 1080;
    const height = ratio === '1:1' ? 1080 : 1920;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = theme.accent + '55';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    ctx.fillStyle = theme.text;
    ctx.font = `700 ${fontSize}px system-ui, "Noto Sans Tamil", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxWidth = width - 170;
    const paragraphs = splitBilingual(verseText);
    const lines: string[] = [];

    paragraphs.forEach((para, pIdx) => {
      if (pIdx > 0) lines.push('');
      const words = para.split(/\s+/);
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
    });

    const lh = fontSize * 1.48;
    const startY = height / 2 - ((lines.length - 1) * lh) / 2 - 28;
    lines.forEach((line, i) => {
      if (line) ctx.fillText(line, width / 2, startY + i * lh);
    });

    ctx.fillStyle = theme.accent;
    ctx.font = `800 30px system-ui, "Noto Sans Tamil", sans-serif`;
    ctx.fillText(`— ${verseRef}`, width / 2, startY + lines.length * lh + 34);

    if (showWatermark) {
      ctx.fillStyle = theme.text + 'AA';
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.fillText('✝ Christ Rhythm · Daily Manna', width / 2, height - 90);
    }
  }, [tab, verseText, verseRef, theme, ratio, fontSize, showWatermark]);

  const openInMaker = (text: string, ref: string) => {
    setVerseText(text);
    setVerseRef(ref);
    setTab('image');
  };

  const handleOpenCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const val = customInput.trim();
    if (!val) return;
    if (val.length > 40) {
      openInMaker(val, 'Holy Bible');
    } else {
      setVerseRef(val);
      setTab('image');
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `daily-manna-${verseRef.replace(/[^a-zA-Z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const todayParts = splitBilingual(verseText);
  const pageBg = dayMode ? 'bg-[#f8f9fb] text-[#111827]' : 'bg-[#0f1115] text-white';
  const cardBg = dayMode ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#14161c] border-slate-800';
  const inputBg = dayMode
    ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
    : 'bg-[#14161c] border-slate-800 text-white placeholder:text-slate-500';
  const subText = dayMode ? 'text-slate-500' : 'text-slate-400';

  return (
    <div className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 transition-colors ${pageBg}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header + Tabs + Day/Night Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">Daily Manna</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Daily Manna</h1>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`inline-flex rounded-xl p-1 border ${
                dayMode ? 'bg-slate-100 border-slate-200' : 'bg-[#171a21] border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => setTab('verses')}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                  tab === 'verses' ? 'bg-[#3b2a82] text-white' : subText
                }`}
              >
                📖 Daily Verses
              </button>
              <button
                type="button"
                onClick={() => setTab('image')}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                  tab === 'image' ? 'bg-[#3b2a82] text-white' : subText
                }`}
              >
                🖼️ Verse Image Maker
              </button>
            </div>

            <button
              type="button"
              onClick={toggleMode}
              aria-label="Toggle Day / Night Mode"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
                dayMode
                  ? 'border-slate-300 bg-white text-slate-800'
                  : 'border-slate-700 bg-[#14161c] text-slate-200'
              }`}
            >
              {dayMode ? '🌙' : '☀️'}
            </button>
          </div>
        </div>

        {/* Today's Verse Card */}
        <div className={`rounded-2xl border p-6 sm:p-8 space-y-4 ${cardBg}`}>
          <p className={`text-xs font-bold tracking-wider uppercase ${subText}`}>
            TODAY&apos;S MANNA · <span className="text-[#f5ad42] whitespace-nowrap">{verseRef}</span>
          </p>
          {todayParts.length > 1 ? (
            <div className="space-y-3">
              <p className="text-lg sm:text-2xl font-extrabold leading-relaxed">{todayParts[0]}</p>
              <p className={`text-sm sm:text-base font-medium leading-relaxed ${subText}`}>
                {todayParts.slice(1).join(' ')}
              </p>
            </div>
          ) : (
            <p className="text-lg sm:text-2xl font-extrabold leading-relaxed">{verseText}</p>
          )}
          <button
            type="button"
            onClick={() => setTab('image')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3b2a82] hover:bg-[#4c37a3] px-5 py-2.5 text-sm font-bold text-white transition"
          >
            🖼️ Open in Verse Image Maker
          </button>
        </div>

        {tab === 'verses' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold">
                {calendarVerses.length > 0
                  ? `365 Calendar Verses (${filteredVerses.length})`
                  : 'Daily Verses'}
              </h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Tamil, English, or date..."
                className={`w-full sm:w-72 rounded-xl border px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#3b2a82] ${inputBg}`}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCat(c.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold border transition ${
                    selectedCat === c.id
                      ? dayMode
                        ? 'bg-[#3b2a82]/10 border-[#3b2a82] text-[#3b2a82]'
                        : 'bg-indigo-600/30 border-indigo-400 text-white'
                      : dayMode
                      ? 'bg-white border-slate-200 text-slate-700'
                      : 'bg-[#14161c] border-slate-800 text-slate-300'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pagedVerses.map((v) => {
                const parts = splitBilingual(v.verse);
                return (
                  <div key={String(v.id)} className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 ${cardBg}`}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#f5ad42]">{v.reference}</span>
                        {v.verseDate && (
                          <span className={`text-[11px] font-semibold whitespace-nowrap ${subText}`}>
                            {v.verseDate}
                          </span>
                        )}
                      </div>
                      {parts.length > 1 ? (
                        <div className="space-y-1.5">
                          <p className="text-sm font-semibold leading-relaxed">{parts[0]}</p>
                          <p className={`text-xs leading-relaxed ${subText}`}>
                            {parts.slice(1).join(' ')}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm font-semibold leading-relaxed">{v.verse}</p>
                      )}
                      {v.devotional && <p className={`text-xs leading-relaxed ${subText}`}>{v.devotional}</p>}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openInMaker(v.verse, v.reference)}
                        className="rounded-lg bg-[#3b2a82]/15 hover:bg-[#3b2a82]/25 border border-[#3b2a82]/40 px-3 py-1.5 text-xs font-bold text-indigo-400 transition"
                      >
                        🖼️ Make Image
                      </button>
                      {v.category && (
                        <span className={`text-[11px] font-medium ${subText}`}>{v.category}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={`rounded-lg border px-4 py-1.5 text-xs font-bold disabled:opacity-40 ${cardBg}`}
                >
                  ← Prev
                </button>
                <span className={`text-xs font-semibold ${subText}`}>
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={`rounded-lg border px-4 py-1.5 text-xs font-bold disabled:opacity-40 ${cardBg}`}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <form onSubmit={handleOpenCustom} className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Any verse: John 3:16, சங்கீதம் 23:1... or paste full verse"
                className={`flex-1 min-w-[240px] rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3b2a82] ${inputBg}`}
              />
              <button
                type="submit"
                className="rounded-xl bg-[#3b2a82] hover:bg-[#4c37a3] px-6 py-3 text-sm font-bold text-white transition"
              >
                🔍 Open
              </button>
            </form>

            <div className={`rounded-2xl border p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start ${cardBg}`}>
              <div className="flex flex-col items-center gap-4">
                <canvas
                  ref={canvasRef}
                  className="w-full max-w-[380px] rounded-xl border border-slate-300/40 shadow-xl"
                />
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full max-w-[380px] rounded-xl bg-[#f5ad42] hover:bg-amber-400 text-[#0f1115] font-extrabold text-sm py-3 transition"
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
                    rows={5}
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
                      min={24}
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
                  Show &quot;✝ Christ Rhythm · Daily Manna&quot; watermark
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
