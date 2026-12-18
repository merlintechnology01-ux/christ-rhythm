'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const LANGS = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'] as const;
type Lang = (typeof LANGS)[number];

const LANG_NATIVE: Record<Lang, string> = {
  Tamil: 'தமிழ்',
  English: 'English',
  Telugu: 'తెలుగు',
  Malayalam: 'മലയാളം',
  Hindi: 'हिन्दी',
  Kannada: 'ಕನ್ನಡ',
  Bengali: 'বাংলা',
  Marathi: 'मराठी',
  Odia: 'ଓଡ଼ିଆ',
  Assamese: 'অসমীয়া',
};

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
  { id: 'Popular', label: 'All' },
  { id: 'Birthday', label: 'Birthday' },
  { id: 'Love', label: 'Love' },
  { id: 'Comfort', label: 'Comfort' },
  { id: 'Strength', label: 'Strength' },
  { id: 'Blessing', label: 'Blessing' },
  { id: 'Wedding', label: 'Wedding' },
  { id: 'Peace', label: 'Peace' },
];

const BUILTIN_VERSES = [
  {
    category: 'Popular',
    reference: 'மத்தேயு 7:11 | Matthew 7:11',
    verse:
      'ஆகையால், பொல்லாதவர்களாகிய நீங்கள் உங்கள் பிள்ளைகளுக்கு நல்ல ஈவுகளைக் கொடுக்க அறிந்திருக்கும்போது, பரலோகத்திலிருக்கிற உங்கள் பிதா தம்மிடத்தில் வேண்டிக்கொள்ளுகிறவர்களுக்கு நன்மையானவைகளைக் கொடுப்பது அதிக நிச்சயம் அல்லவா?\n\nIf you, then, though you are evil, know how to give good gifts to your children, how much more will your Father in heaven give good gifts to those who ask him!',
  },
  {
    category: 'Comfort',
    reference: 'சங்கீதம் 23:1 | Psalm 23:1',
    verse:
      'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.\n\nThe Lord is my shepherd, I lack nothing.',
  },
  {
    category: 'Strength',
    reference: 'பிலிப்பியர் 4:13 | Philippians 4:13',
    verse:
      'என்னைப் பெலப்படுத்துகிற கிறிஸ்துவினாலே எல்லாவற்றையுஞ்செய்ய எனக்குப் பெலனுண்டு.\n\nI can do all this through him who gives me strength.',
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
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

function getDayOfYear(iso: string): number {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const dt = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const start = Date.UTC(parts[0], 0, 1);
  return Math.floor((dt - start) / 86400000);
}

function splitBilingual(text: string): string[] {
  return (text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function pickPartForLang(text: string, ref: string, lang: Lang): { verse: string; ref: string; isNative: boolean } {
  const parts = splitBilingual(text);
  const refParts = (ref || '').split('|').map((s) => s.trim()).filter(Boolean);

  if (lang === 'Tamil' && parts.length >= 1) {
    return { verse: parts[0], ref: refParts[0] || ref, isNative: true };
  }
  if (lang === 'English' && parts.length >= 2) {
    return { verse: parts.slice(1).join(' '), ref: refParts[1] || refParts[0] || ref, isNative: true };
  }
  // Base source text for live translation to Malayalam / Telugu / Hindi / Kannada (use English if present for crisp accuracy!)
  const sourceVerse = parts.length >= 2 ? parts.slice(1).join(' ') : parts[0] || text;
  const sourceRef = refParts.length >= 2 ? refParts[1] : refParts[0] || ref;
  return { verse: sourceVerse, ref: sourceRef, isNative: false };
}

type SceneType = 'sunrise' | 'singing' | 'earth' | 'cross' | 'mountain' | 'water' | 'meadow' | 'night' | 'peace';

const SCENE_OPTIONS: { id: 'auto' | SceneType; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'singing', label: 'Singing' },
  { id: 'earth', label: 'Earth' },
  { id: 'cross', label: 'Cross' },
  { id: 'mountain', label: 'Mountain' },
  { id: 'water', label: 'Water' },
  { id: 'meadow', label: 'Meadow' },
  { id: 'night', label: 'Night' },
  { id: 'sunrise', label: 'Sunrise' },
  { id: 'peace', label: 'Peace' },
];

function detectVerseScene(text: string): SceneType {
  const s = (text || '').toLowerCase();
  if (/sing|song|praise|worship|music|melody|psalm|rejoice|hallelujah|பாட்டு|பாடு|துதி|கீர்த்தனை|ஆராதனை|சங்கீதம்|அல்லேலூயா|மகிழுங்கள்/.test(s)) return 'singing';
  if (/earth|world|creation|created|nations|land|universe|globe|பூமி|உலகம்|சிருஷ்டி|படைப்பு|ஜனங்கள்|தேசங்கள்|வானம்/.test(s)) return 'earth';
  if (/cross|love|jesus|grace|salvation|pray|faith|சிலுவை|அன்பு|இயேசு|கிருபை|இரட்சிப்பு|ஜெபம்/.test(s)) return 'cross';
  if (/mountain|rock|strength|shield|refuge|fortress|மலை|கன்மலை|பலன்|கேடகம்|அடைக்கலம்|அரணு/.test(s)) return 'mountain';
  if (/water|river|rain|sea|spirit|living|தண்ணீர்|நதி|மழை|கடல்|ஆவி/.test(s)) return 'water';
  if (/shepherd|pasture|green|rest|field|மேய்ப்பன்|புல்வெளி|இளைப்பாறுதல்/.test(s)) return 'meadow';
  if (/peace|calm|quiet|still|hope|bless|சமாதானம்|அமைதி|நம்பிக்கை|ஆசீர்வாதம்/.test(s)) return 'peace';
  if (/night|star|fear|comfort|dark|moon|இரவு|நட்சத்திரம்|பயம்|ஆறுதல்|இருள்/.test(s)) return 'night';
  return 'sunrise';
}

function drawVerseScene(ctx: CanvasRenderingContext2D, w: number, h: number, scene: SceneType) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (scene === 'singing') {
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.5, '#581c87');
    sky.addColorStop(1, '#d97706');
  } else if (scene === 'earth') {
    sky.addColorStop(0, '#020617');
    sky.addColorStop(0.5, '#0c4a6e');
    sky.addColorStop(1, '#0284c7');
  } else if (scene === 'cross') {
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
  } else if (scene === 'peace') {
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.55, '#3b82f6');
    sky.addColorStop(1, '#fde68a');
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

  // Soft radiant glow
  const glowX = scene === 'night' ? w * 0.78 : w * 0.5;
  const glowY = scene === 'earth' ? h * 0.76 : scene === 'night' ? h * 0.18 : h * 0.62;
  const glow = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, w * 0.6);
  glow.addColorStop(
    0,
    scene === 'night'
      ? 'rgba(226,232,240,0.45)'
      : scene === 'earth'
      ? 'rgba(56,189,248,0.65)'
      : 'rgba(254,243,199,0.55)'
  );
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  if (scene === 'singing') {
    // Stage spotlight rays + flowing soundwave arcs + subtle musical notes
    ctx.fillStyle = 'rgba(253,230,138,0.14)';
    [0.25, 0.5, 0.75].forEach((pos) => {
      ctx.beginPath();
      ctx.moveTo(w * pos, 0);
      ctx.lineTo(w * pos - 120, h);
      ctx.lineTo(w * pos + 120, h);
      ctx.closePath();
      ctx.fill();
    });
    ctx.strokeStyle = 'rgba(253,230,138,0.38)';
    ctx.lineWidth = 4;
    for (let wave = 0; wave < 3; wave++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 20) {
        const y = h * 0.72 + wave * 28 + Math.sin((x / w) * Math.PI * 4 + wave * 1.1) * 18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(254,243,199,0.55)';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('♪', w * 0.14, h * 0.22);
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('♫', w * 0.80, h * 0.20);
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('♪', w * 0.86, h * 0.62);
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('♫', w * 0.10, h * 0.66);
  } else if (scene === 'earth') {
    // Starfield
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 65; i++) {
      const sx = (i * 197) % w;
      const sy = (i * 131) % Math.floor(h * 0.62);
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Curved glowing Earth horizon
    const r = w * 0.88;
    const cx = w * 0.5;
    const cy = h * 0.76 + r * 0.78;
    const earthGrad = ctx.createRadialGradient(cx, cy - r * 0.65, r * 0.1, cx, cy, r);
    earthGrad.addColorStop(0, '#10b981');
    earthGrad.addColorStop(0.55, '#0284c7');
    earthGrad.addColorStop(1, '#082f49');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = earthGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(186,230,253,0.7)';
    ctx.lineWidth = 10;
    ctx.stroke();
  } else if (scene === 'peace') {
    // Soft sunbeams from above
    ctx.fillStyle = 'rgba(254,249,195,0.16)';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5, -20);
      ctx.lineTo(w * 0.5 + i * 180 - 70, h);
      ctx.lineTo(w * 0.5 + i * 180 + 70, h);
      ctx.closePath();
      ctx.fill();
    }
  } else if (scene === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 65; i++) {
      const sx = (i * 197) % w;
      const sy = (i * 131) % Math.floor(h * 0.55);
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
    ctx.fillStyle = 'rgba(15,23,42,0.72)';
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
  } else if (scene !== 'earth' && scene !== 'singing') {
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

  ctx.fillStyle = 'rgba(2,6,23,0.40)';
  ctx.fillRect(0, 0, w, h);
}

export default function DailyMannaClient({ initialVerses }: { initialVerses: DbVerse[] }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackFirst = initialVerses[0] || BUILTIN_VERSES[0];

  const [tab, setTab] = useState<'verses' | 'makeover'>('verses');
  const [language, setLanguage] = useState<Lang>('Tamil');
  const [translating, setTranslating] = useState(false);
  const [trMap, setTrMap] = useState<Record<string, string>>({});

  const [dayMode, setDayMode] = useState(false);
  const [calendarVerses, setCalendarVerses] = useState<DbVerse[]>([]);
  const [selectedCat, setSelectedCat] = useState('Popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [verseText, setVerseText] = useState(fallbackFirst.verse);
  const [verseRef, setVerseRef] = useState(fallbackFirst.reference);
  const [todayDate, setTodayDate] = useState<string>(() => getTodayIso());
  const [customInput, setCustomInput] = useState('');
  const [themeId, setThemeId] = useState('indigo');
  const [ratio, setRatio] = useState<'1:1' | '9:16'>('1:1');
  const [fontSize, setFontSize] = useState(38);
  const [showWatermark, setShowWatermark] = useState(true);

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const [bgMode, setBgMode] = useState<'plain' | 'scene'>('scene');
  const [sceneOverride, setSceneOverride] = useState<'auto' | SceneType>('auto');
  const detectedScene = detectVerseScene(verseText);
  const activeScene: SceneType = sceneOverride === 'auto' ? detectedScene : sceneOverride;

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'makeover') setTab('makeover');
      const urlLang = params.get('lang');
      if (urlLang) {
        const matched = LANGS.find((l) => l.toLowerCase() === urlLang.toLowerCase());
        if (matched) setLanguage(matched);
      }
    } catch {}

    const syncTheme = () => {
      try {
        const isLight =
          localStorage.getItem('cr-theme') === 'light' ||
          document.documentElement.classList.contains('cr-light');
        setDayMode(isLight);
      } catch {}
    };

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

        const today = getTodayIso();
        setTodayDate(today);
        if (published.length > 0) {
          const exact = published.find((v) => v.verseDate === today);
          const match = exact || published[getDayOfYear(today) % published.length];
          setVerseText(match.verse);
          setVerseRef(match.reference);
        } else if (initialVerses.length > 0) {
          const exactDb = initialVerses.find((v) => v.verseDate === today);
          const dbMatch = exactDb || initialVerses[getDayOfYear(today) % initialVerses.length];
          setVerseText(dbMatch.verse);
          setVerseRef(dbMatch.reference);
        } else {
          const builtinMatch = BUILTIN_VERSES[getDayOfYear(today) % BUILTIN_VERSES.length];
          setVerseText(builtinMatch.verse);
          setVerseRef(builtinMatch.reference);
        }
      } catch {
        setCalendarVerses([]);
      }
    };

    syncTheme();
    loadCalendar();
    const midnightTimer = setInterval(() => {
      if (getTodayIso() !== todayDate) loadCalendar();
    }, 60000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadCalendar();
    };
    document.addEventListener('visibilitychange', onVisible);

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const onStorage = () => {
      syncTheme();
      loadCalendar();
    };
    window.addEventListener('storage', onStorage);

    return () => {
      observer.disconnect();
      clearInterval(midnightTimer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('storage', onStorage);
    };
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

  const translateTexts = useCallback(
    async (pairs: { key: string; text: string }[], targetLang: Lang) => {
      const missing = pairs.filter((p) => p.text.trim() && !trMap[`${targetLang}::${p.key}`]);
      if (missing.length === 0) return;
      setTranslating(true);
      try {
        const res = await fetch('/api/daily-manna/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLanguage: targetLang,
            texts: missing.map((m) => m.text),
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        const results: string[] = Array.isArray(data?.translations) ? data.translations : [];
        setTrMap((prev) => {
          const next = { ...prev };
          missing.forEach((m, idx) => {
            const val = results[idx];
            if (typeof val === 'string' && val.trim() && val.trim() !== m.text.trim()) {
              next[`${targetLang}::${m.key}`] = val.trim();
            }
          });
          return next;
        });
      } catch {
        // Silent fallback to source text
      } finally {
        setTranslating(false);
      }
    },
    [trMap]
  );

  // Auto-translate Today's Manna + visible page when language changes
  useEffect(() => {
    if (language === 'Tamil' || language === 'English') return;
    const pairs: { key: string; text: string }[] = [];

    const todayPick = pickPartForLang(verseText, verseRef, language);
    pairs.push({ key: `today-v-${verseRef}`, text: todayPick.verse });
    pairs.push({ key: `today-r-${verseRef}`, text: todayPick.ref });

    pagedVerses.forEach((v) => {
      const pick = pickPartForLang(v.verse, v.reference, language);
      pairs.push({ key: `v-${v.id}`, text: pick.verse });
      pairs.push({ key: `r-${v.id}`, text: pick.ref });
    });

    translateTexts(pairs, language);
  }, [language, verseText, verseRef, pagedVerses, translateTexts]);

  const getDisplayVerse = (v: { id?: number | string; verse: string; reference: string }, isToday = false) => {
    const pick = pickPartForLang(v.verse, v.reference, language);
    if (language === 'Tamil' || language === 'English') {
      return { verse: pick.verse, ref: pick.ref };
    }
    const vKey = isToday ? `${language}::today-v-${v.reference}` : `${language}::v-${v.id}`;
    const rKey = isToday ? `${language}::today-r-${v.reference}` : `${language}::r-${v.id}`;
    return {
      verse: trMap[vKey] || pick.verse,
      ref: trMap[rKey] || pick.ref,
    };
  };

  const todayDisplay = getDisplayVerse({ verse: verseText, reference: verseRef }, true);

  // Canvas Makeover Drawing in the chosen language
  useEffect(() => {
    if (tab !== 'makeover') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 1080;
    const height = ratio === '1:1' ? 1080 : 1920;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;

    const drawOverlay = () => {
      if (cancelled) return;
      ctx.strokeStyle = theme.accent + '66';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    ctx.fillStyle = bgMode === 'scene' ? '#ffffff' : theme.text;
    ctx.font = `700 ${fontSize}px system-ui, "Noto Sans Tamil", "Noto Sans Malayalam", "Noto Sans Telugu", "Noto Sans Kannada", "Noto Sans Devanagari", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxWidth = width - 170;
    const drawVerse = language === 'Tamil' || language === 'English' ? todayDisplay.verse : todayDisplay.verse;
    const paragraphs = splitBilingual(drawVerse);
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
    ctx.fillText(`— ${todayDisplay.ref}`, width / 2, startY + lines.length * lh + 34);

    if (showWatermark) {
      ctx.fillStyle = theme.text + 'AA';
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.fillText(`✝ Christ Rhythm · Daily Manna (${language})`, width / 2, height - 90);
    }
    };

    const drawFallbackBg = () => {
      if (bgMode === 'scene') {
        drawVerseScene(ctx, width, height, activeScene);
      } else {
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, theme.bg1);
        grad.addColorStop(1, theme.bg2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }
      drawOverlay();
    };

    if (bgMode === 'scene') {
      drawFallbackBg();
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (width - dw) / 2;
        const dy = (height - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.46)';
        ctx.fillRect(0, 0, width, height);
        drawOverlay();
      };
      img.onerror = () => {
        if (!cancelled) drawFallbackBg();
      };
      img.src = `/images/manna/${activeScene}.jpg`;
    } else {
      drawFallbackBg();
    }

    return () => {
      cancelled = true;
    };
  }, [tab, todayDisplay.verse, todayDisplay.ref, language, theme, ratio, fontSize, showWatermark, bgMode, activeScene]);

  const openInMakeover = (text: string, ref: string) => {
    setVerseText(text);
    setVerseRef(ref);
    setTab('makeover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const val = customInput.trim();
    if (!val) return;
    if (val.length > 40) {
      openInMakeover(val, 'Holy Bible');
    } else {
      setVerseRef(val);
      setTab('makeover');
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `daily-manna-${language.toLowerCase()}-${verseRef.replace(/[^a-zA-Z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const pageBg = dayMode ? 'bg-[#f8f9fb] text-[#111827]' : 'bg-[#0f1115] text-white';
  const cardBg = dayMode ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#14161c] border-slate-800';
  const inputBg = dayMode
    ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
    : 'bg-[#14161c] border-slate-800 text-white placeholder:text-slate-500';
  const subText = dayMode ? 'text-slate-500' : 'text-slate-400';

  return (
    <div className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 transition-colors ${pageBg}`}>
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">Daily Manna</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Daily Manna Makeover
            </h1>
          </div>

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
              onClick={() => setTab('makeover')}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                tab === 'makeover' ? 'bg-[#3b2a82] text-white' : subText
              }`}
            >
              🖼️ Daily Manna Makeover
            </button>
          </div>
        </div>

        {/* 6-Language Switcher Bar (Tamil · English · Malayalam · Telugu · Hindi · Kannada) */}
        <div className="flex flex-wrap items-center gap-2">
          {LANGS.map((l) => {
            const active = language === l;
            return (
              <button
                key={l}
                type="button"
                onClick={() => setLanguage(l)}
                style={
                  active
                    ? { backgroundColor: '#f5ad42', color: '#07131c', borderColor: '#f5ad42' }
                    : undefined
                }
                className={`rounded-full px-4 py-1.5 text-xs font-extrabold border transition ${
                  active
                    ? 'shadow-sm'
                    : dayMode
                    ? 'bg-white border-slate-300 text-slate-800 hover:border-[#3b2a82]'
                    : 'bg-[#14161c] border-slate-700 text-slate-200 hover:border-[#f5ad42]'
                }`}
              >
                {LANG_NATIVE[l]} {l !== 'English' ? `(${l})` : ''}
              </button>
            );
          })}
          {translating && (
            <span className="text-xs font-semibold text-[#f5ad42] ml-1">
              Translating to {language}...
            </span>
          )}
        </div>

        {/* Today's Verse Card */}
        <div className={`rounded-2xl border p-6 sm:p-8 space-y-4 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`text-xs font-bold tracking-wider uppercase ${subText}`}>
              TODAY&apos;S MANNA ·{' '}
              <span className="text-[#f5ad42] whitespace-nowrap">{todayDisplay.ref}</span>
            </p>
            {todayDate && (
              <span className={`text-xs font-semibold whitespace-nowrap ${subText}`}>
                {todayDate}
              </span>
            )}
          </div>
          <p className="text-lg sm:text-2xl font-extrabold leading-relaxed">{todayDisplay.verse}</p>
          <button
            type="button"
            onClick={() => setTab('makeover')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3b2a82] hover:bg-[#4c37a3] px-5 py-2.5 text-sm font-bold text-white transition"
          >
            🖼️ Open in Daily Manna Makeover ({language})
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
                placeholder="Search verse, reference, or date..."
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
                const disp = getDisplayVerse(v, false);
                return (
                  <div
                    key={String(v.id)}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 ${cardBg}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#f5ad42]">{disp.ref}</span>
                        {v.verseDate && (
                          <span className={`text-[11px] font-semibold whitespace-nowrap ${subText}`}>
                            {v.verseDate}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold leading-relaxed">{disp.verse}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openInMakeover(v.verse, v.reference)}
                        className="rounded-lg bg-[#3b2a82]/15 hover:bg-[#3b2a82]/25 border border-[#3b2a82]/40 px-3 py-1.5 text-xs font-bold text-indigo-400 transition"
                      >
                        🖼️ Open in Makeover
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
                  ⬇ Download PNG Image ({language})
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`text-xs font-bold uppercase ${subText}`}>Verse Text</label>
                  <textarea
                    value={todayDisplay.verse}
                    onChange={(e) => setVerseText(e.target.value)}
                    rows={5}
                    className={`mt-1 w-full rounded-xl border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3b2a82] ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`text-xs font-bold uppercase ${subText}`}>Reference</label>
                  <input
                    type="text"
                    value={todayDisplay.ref}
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
                    <div className="mt-2 space-y-1.5">
                      <p className={`text-[11px] ${subText}`}>
                        Active scene: <strong className="capitalize">{activeScene}</strong>
                        {sceneOverride === 'auto' ? ' (auto-matched from verse)' : ' (manual)'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {SCENE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSceneOverride(opt.id)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                              sceneOverride === opt.id
                                ? 'border-amber-500 bg-amber-500 text-[#0f1115]'
                                : dayMode
                                ? 'border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400'
                                : 'border-slate-700 bg-[#0f1115] text-slate-300 hover:border-amber-400'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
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
