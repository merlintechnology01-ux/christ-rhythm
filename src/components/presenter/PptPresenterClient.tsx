'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type PresenterSong = {
  id: number | string;
  title: string;
  tamilTitle?: string | null;
  lyrics: string;
  tamilLyrics?: string | null;
  tanglishLyrics?: string | null;
  tamilTanglishLyrics?: string | null;
  tamilEnglishLyrics?: string | null;
  englishLyrics?: string | null;
  language?: string | null;
  slug?: string;
};

type FormatMode = 'primary' | 'translit' | 'bilingual_translit' | 'bilingual_english' | 'english';

const SYNC_KEY = 'cr_presenter_state_v1';
const BRAND_DOMAIN = 'www.christ-rhythm.com';
const PRESENTER_LANGS = ['All', 'Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi', 'Kannada'] as const;

const MODE_LABELS: Record<string, Record<FormatMode, string>> = {
  Tamil: {
    primary: 'Tamil',
    translit: 'Tanglish',
    bilingual_translit: 'Tamil + Tanglish',
    bilingual_english: 'Tamil + English',
    english: 'English',
  },
  Malayalam: {
    primary: 'Malayalam',
    translit: 'Manglish',
    bilingual_translit: 'Malayalam + Manglish',
    bilingual_english: 'Malayalam + English',
    english: 'English',
  },
  Telugu: {
    primary: 'Telugu',
    translit: 'Telugish',
    bilingual_translit: 'Telugu + Telugish',
    bilingual_english: 'Telugu + English',
    english: 'English',
  },
  Hindi: {
    primary: 'Hindi',
    translit: 'Hindish',
    bilingual_translit: 'Hindi + Hindish',
    bilingual_english: 'Hindi + English',
    english: 'English',
  },
  Kannada: {
    primary: 'Kannada',
    translit: 'Kannadish',
    bilingual_translit: 'Kannada + Kannadish',
    bilingual_english: 'Kannada + English',
    english: 'English',
  },
  English: {
    primary: 'English',
    translit: 'English',
    bilingual_translit: 'English',
    bilingual_english: 'English',
    english: 'English',
  },
};

const BG_TEMPLATES = [
  { name: 'Teal Worship', gradient: 'linear-gradient(135deg, #07131c 0%, #0b2230 55%, #134e4a 100%)', hex: '071E29' },
  { name: 'Royal Navy', gradient: 'linear-gradient(135deg, #06295c 0%, #0f172a 100%)', hex: '06295C' },
  { name: 'Violet Glory', gradient: 'linear-gradient(135deg, #2e1065 0%, #4c1d95 55%, #0f172a 100%)', hex: '2E1065' },
  { name: 'Crimson Cross', gradient: 'linear-gradient(135deg, #450a0a 0%, #7f1d1d 60%, #1c1917 100%)', hex: '450A0A' },
  { name: 'Midnight Gold', gradient: 'linear-gradient(135deg, #09090b 0%, #1c1917 65%, #78350f 100%)', hex: '1C1917' },
  { name: 'Deep Emerald', gradient: 'linear-gradient(135deg, #022c22 0%, #065f46 60%, #0f172a 100%)', hex: '065F46' },
];

const FONT_OPTIONS = [
  { label: 'Default Sans', value: 'system-ui, -apple-system, sans-serif' },
  { label: 'Classic Serif', value: 'Georgia, Cambria, serif' },
  { label: 'Noto Sans Tamil', value: '"Noto Sans Tamil", sans-serif' },
  { label: 'Noto Sans Malayalam', value: '"Noto Sans Malayalam", sans-serif' },
  { label: 'Noto Sans Telugu', value: '"Noto Sans Telugu", sans-serif' },
  { label: 'Noto Sans Devanagari', value: '"Noto Sans Devanagari", sans-serif' },
  { label: 'Noto Sans Kannada', value: '"Noto Sans Kannada", sans-serif' },
];

const DEFAULT_SAMPLE_SONG: PresenterSong = {
  id: 'welcome',
  title: 'Christ Rhythm Presenter',
  lyrics: 'Search any song above by Tamil, English, Malayalam, Telugu, Hindi, or Kannada\nClick a song to load lyrics into Presenter',
  language: 'Tamil',
};

function splitLines(text?: string | null): string[] {
  if (!text) return [];
  return String(text)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function getRawTextForMode(song: PresenterSong, mode: FormatMode): string {
  if (mode === 'primary') return song.tamilLyrics || song.lyrics || '';
  if (mode === 'translit') return song.tanglishLyrics || song.lyrics || '';
  if (mode === 'english') return song.englishLyrics || song.tanglishLyrics || song.lyrics || '';
  if (mode === 'bilingual_translit') {
    if (song.tamilTanglishLyrics) return song.tamilTanglishLyrics;
    const p = splitLines(song.tamilLyrics || song.lyrics);
    const t = splitLines(song.tanglishLyrics);
    if (t.length === 0) return p.join('\n');
    return p.map((line, i) => (t[i] ? `${line}\n${t[i]}` : line)).join('\n');
  }
  if (mode === 'bilingual_english') {
    if (song.tamilEnglishLyrics) return song.tamilEnglishLyrics;
    const p = splitLines(song.tamilLyrics || song.lyrics);
    const e = splitLines(song.englishLyrics || song.tanglishLyrics);
    if (e.length === 0) return p.join('\n');
    return p.map((line, i) => (e[i] ? `${line}\n${e[i]}` : line)).join('\n');
  }
  return song.lyrics || '';
}

function buildCues(
  song: PresenterSong,
  mode: FormatMode,
  linesPerScreen: number,
  editedOverride?: string | null
): Array<{ primary: string; secondary: string }> {
  const safeLines = Math.max(1, Math.min(8, Number(linesPerScreen) || 4));

  if (editedOverride && editedOverride.trim().length > 0) {
    const manualLines = splitLines(editedOverride);
    const cues: Array<{ primary: string; secondary: string }> = [];
    for (let i = 0; i < manualLines.length; i += safeLines) {
      cues.push({ primary: manualLines.slice(i, i + safeLines).join('\n'), secondary: '' });
    }
    return cues.length > 0 ? cues : [{ primary: song.title, secondary: '' }];
  }

  if (mode === 'bilingual_translit' || mode === 'bilingual_english') {
    const primaryLines = splitLines(song.tamilLyrics || song.lyrics);
    const secondLines = splitLines(
      mode === 'bilingual_translit'
        ? song.tanglishLyrics || ''
        : song.englishLyrics || song.tanglishLyrics || ''
    );

    if (primaryLines.length > 0 && secondLines.length > 0) {
      const cues: Array<{ primary: string; secondary: string }> = [];
      const maxLen = Math.max(primaryLines.length, secondLines.length);
      for (let i = 0; i < maxLen; i += safeLines) {
        cues.push({
          primary: primaryLines.slice(i, i + safeLines).join('\n'),
          secondary: secondLines.slice(i, i + safeLines).join('\n'),
        });
      }
      return cues.length > 0 ? cues : [{ primary: song.title, secondary: '' }];
    }
  }

  const singleLines = splitLines(getRawTextForMode(song, mode));
  const cues: Array<{ primary: string; secondary: string }> = [];
  for (let i = 0; i < singleLines.length; i += safeLines) {
    cues.push({ primary: singleLines.slice(i, i + safeLines).join('\n'), secondary: '' });
  }
  return cues.length > 0 ? cues : [{ primary: song.title, secondary: '' }];
}

async function getBrandLogoPng(): Promise<string> {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  for (const src of ['/logo.png', '/logo.svg', '/favicon.svg']) {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = src;
    });
    if (img) {
      ctx.drawImage(img, 0, 0, size, size);
      try {
        return canvas.toDataURL('image/png');
      } catch {
        break;
      }
    }
  }

  ctx.fillStyle = '#06295c';
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, 52);
  ctx.fill();
  ctx.strokeStyle = '#f8c146';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = '#f8c146';
  ctx.fillRect(112, 42, 32, 172);
  ctx.fillRect(62, 88, 132, 32);
  return canvas.toDataURL('image/png');
}

export default function PptPresenterClient(_props: { songs?: PresenterSong[] } = {}) {
  const [selectedLang, setSelectedLang] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<PresenterSong[]>([]);
  const [searching, setSearching] = useState(false);

  const [activeSong, setActiveSong] = useState<PresenterSong>(DEFAULT_SAMPLE_SONG);
  const [cueIndex, setCueIndex] = useState(0);
  const [blank, setBlank] = useState(false);

  // Format & Lines & Align Editor
  const [format, setFormat] = useState<FormatMode>('primary');
  const [linesPerScreen, setLinesPerScreen] = useState(4);
  const [showAlignEditor, setShowAlignEditor] = useState(false);
  const [manualText, setManualText] = useState('');
  const [manualOverride, setManualOverride] = useState<string | null>(null);

  // Typography & Background
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value);
  const [fontSize, setFontSize] = useState(40);
  const [textColor, setTextColor] = useState('#ffffff');
  const [bgTemplateIdx, setBgTemplateIdx] = useState(0);
  const [useCustomColor, setUseCustomColor] = useState(false);
  const [bgColor, setBgColor] = useState('#07131c');
  const [bgImage, setBgImage] = useState('');
  const [dimPercent, setDimPercent] = useState(35);

  // Add Custom Song modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customPrimary, setCustomPrimary] = useState('');
  const [customTranslit, setCustomTranslit] = useState('');
  const [buildingPpt, setBuildingPpt] = useState(false);

  const channelRef = useRef<BroadcastChannel | null>(null);

  const effectiveLang =
    selectedLang !== 'All' && MODE_LABELS[selectedLang]
      ? selectedLang
      : activeSong.language && MODE_LABELS[activeSong.language]
        ? activeSong.language
        : 'Tamil';

  const activeLangLabels = useMemo(() => {
    return MODE_LABELS[effectiveLang] || MODE_LABELS.Tamil;
  }, [effectiveLang]);

  const cues = useMemo(
    () => buildCues(activeSong, format, linesPerScreen, manualOverride),
    [activeSong, format, linesPerScreen, manualOverride]
  );

  const safeCueIdx = Math.min(cueIndex, Math.max(0, cues.length - 1));
  const currentCue = cues[safeCueIdx] || {
    primary: activeSong.title,
    secondary: '',
  };

  // Search All Songs (/api/songs) ONLY when user types in the search box
  useEffect(() => {
    const q = search.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (selectedLang !== 'All') params.set('language', selectedLang);
        const res = await fetch(`/api/songs?${params.toString()}`, { cache: 'no-store' });
        if (!cancelled && res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setSearchResults(data.slice(0, 24));
          }
        }
      } catch {
        // keep current results
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, selectedLang]);

  const syncToPresenterScreen = useCallback(() => {
    try {
      const payload = {
        primaryText: currentCue.primary,
        secondaryText: currentCue.secondary,
        songTitle: activeSong.title,
        cueIndex: safeCueIdx,
        totalCues: cues.length,
        blank,
        fontFamily,
        fontSize,
        textColor,
        bgColor,
        bgGradient: useCustomColor ? '' : BG_TEMPLATES[bgTemplateIdx]?.gradient || '',
        bgImage: bgImage && bgImage.length < 400000 ? bgImage : '',
        dimPercent,
      };
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SYNC_KEY, JSON.stringify(payload));
      }
      if (channelRef.current) {
        channelRef.current.postMessage({ type: 'STATE', payload });
      }
    } catch {
      // Ignore storage quota errors safely
    }
  }, [
    currentCue.primary,
    currentCue.secondary,
    activeSong.title,
    safeCueIdx,
    cues.length,
    blank,
    fontFamily,
    fontSize,
    textColor,
    bgColor,
    useCustomColor,
    bgTemplateIdx,
    bgImage,
    dimPercent,
  ]);

  useEffect(() => {
    syncToPresenterScreen();
  }, [syncToPresenterScreen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCueIndex((prev) => Math.min(prev + 1, Math.max(0, cues.length - 1)));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCueIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        setBlank((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cues.length]);

  const openPresenterWindow = () => {
    try {
      if (!channelRef.current && typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('cr-presenter-sync');
        ch.onmessage = (ev) => {
          if (ev?.data?.type === 'CMD') {
            if (ev.data.cmd === 'NEXT') {
              setCueIndex((prev) => prev + 1);
            } else if (ev.data.cmd === 'PREV') {
              setCueIndex((prev) => Math.max(prev - 1, 0));
            } else if (ev.data.cmd === 'BLANK') {
              setBlank((prev) => !prev);
            }
          }
        };
        channelRef.current = ch;
      }
    } catch {}
    syncToPresenterScreen();
    window.open(
      '/ppt-presenter/screen',
      'ChristRhythmPresenterScreen',
      'width=1280,height=720,menubar=no,toolbar=no,location=no,status=no'
    );
  };

  const selectSongIntoPresenter = (song: PresenterSong) => {
    setActiveSong(song);
    setManualOverride(null);
    setManualText(getRawTextForMode(song, format));
    setCueIndex(0);
    setBlank(false);
    setSearch('');
    setSelectedLang('All');
    setSearchResults([]);
  };

  const handleAddCustomSong = () => {
    if (!customPrimary.trim()) return;
    const firstLine = customPrimary.trim().split(/\r?\n/)[0] || 'Custom Song';
    const newSong: PresenterSong = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim() || firstLine,
      lyrics: customPrimary.trim(),
      tamilLyrics: customPrimary.trim(),
      tanglishLyrics: customTranslit.trim(),
      englishLyrics: customTranslit.trim(),
      language: selectedLang !== 'All' ? selectedLang : 'Tamil',
    };
    selectSongIntoPresenter(newSong);
    setCustomTitle('');
    setCustomPrimary('');
    setCustomTranslit('');
    setShowAddModal(false);
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setBgImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPptx = async () => {
    setBuildingPpt(true);
    try {
      const PptxGenJS = (await import('pptxgenjs')).default;
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';
      pptx.title = activeSong.title;
      pptx.author = `Christ Rhythm (${BRAND_DOMAIN})`;

      const bgHex = useCustomColor
        ? bgColor.replace('#', '').toUpperCase()
        : BG_TEMPLATES[bgTemplateIdx]?.hex || '071E29';
      const txtHex = textColor.replace('#', '').toUpperCase();
      const logoData = await getBrandLogoPng();

      const titleSlide = pptx.addSlide();
      titleSlide.background = { color: bgHex };
      if (logoData) {
        titleSlide.addImage({ data: logoData, x: 4.55, y: 0.75, w: 0.9, h: 0.9 });
      }
      titleSlide.addText(activeSong.title, {
        x: 0.7,
        y: 1.85,
        w: 8.6,
        h: 1.9,
        align: 'center',
        valign: 'middle',
        fontSize: 38,
        bold: true,
        color: txtHex,
      });
      titleSlide.addText(`CHRIST RHYTHM  •  ${BRAND_DOMAIN}`, {
        x: 0.5,
        y: 5.1,
        w: 9.0,
        h: 0.35,
        align: 'center',
        fontSize: 11,
        bold: true,
        color: 'F5AD42',
      });

      cues.forEach((cue, i) => {
        const s = pptx.addSlide();
        s.background = { color: bgHex };
        if (logoData) {
          s.addImage({ data: logoData, x: 0.35, y: 0.25, w: 0.42, h: 0.42 });
        }
        s.addText(`${i + 1} / ${cues.length}`, {
          x: 8.1,
          y: 0.25,
          w: 1.55,
          h: 0.4,
          align: 'right',
          fontSize: 12,
          color: 'F5AD42',
        });
        const body = cue.secondary ? `${cue.primary}\n\n${cue.secondary}` : cue.primary;
        s.addText(body, {
          x: 0.75,
          y: 0.9,
          w: 8.5,
          h: 3.85,
          align: 'center',
          valign: 'middle',
          fontSize: body.length > 180 ? 22 : 28,
          bold: true,
          color: txtHex,
          lineSpacingMultiple: 1.28,
        });
        s.addText(`CHRIST RHYTHM  •  ${BRAND_DOMAIN}`, {
          x: 0.5,
          y: 5.1,
          w: 9.0,
          h: 0.35,
          align: 'center',
          fontSize: 11,
          bold: true,
          color: 'F5AD42',
        });
      });

      const slug =
        activeSong.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'christ-rhythm-presenter';
      await pptx.writeFile({ fileName: `${slug}.pptx` });
    } catch (err) {
      console.error('PPTX error:', err);
      alert('Could not build .pptx file.');
    } finally {
      setBuildingPpt(false);
    }
  };

  const previewBg: React.CSSProperties = bgImage
    ? { backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : useCustomColor
      ? { backgroundColor: bgColor }
      : { background: BG_TEMPLATES[bgTemplateIdx]?.gradient };

  const formatButtons: FormatMode[] =
    effectiveLang === 'English'
      ? ['english']
      : ['primary', 'translit', 'bilingual_translit', 'bilingual_english', 'english'];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Top Header + 6-Language Touch Selector + All Songs Search Bar */}
      <div
        data-keep-dark="true"
        className="rounded-2xl bg-[#07131c] border border-teal-500/30 px-5 py-4 text-white shadow-lg space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#f5ad42]">
              Christ Rhythm Live Presenter
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold">
              {activeSong.title}
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Search any song below, align lines, &amp; click Open Presenter Screen (press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">F</kbd> fullscreen,{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">←</kbd>{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">→</kbd> slides,{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">B</kbd> blank)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-700 text-white text-xs font-bold hover:bg-slate-600 transition"
            >
              + Custom Song
            </button>
            <button
              type="button"
              onClick={openPresenterWindow}
              className="px-4 py-2.5 rounded-xl bg-[#f5ad42] text-[#07131c] text-xs font-extrabold hover:brightness-105 transition shadow"
            >
              🖥 Open Presenter Screen
            </button>
            <button
              type="button"
              onClick={() => setBlank((b) => !b)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                blank ? 'bg-rose-600 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
              }`}
            >
              {blank ? 'Restore Screen' : 'Blank (B)'}
            </button>
            <button
              type="button"
              disabled={buildingPpt}
              onClick={handleDownloadPptx}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-500 disabled:opacity-50 transition"
            >
              {buildingPpt ? 'Building...' : '⬇ Download PPT'}
            </button>
          </div>
        </div>

        {/* 6 Language Touch Buttons + All Songs Search Bar */}
        <div className="pt-3 border-t border-slate-700/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESENTER_LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => {
                  setSelectedLang(l);
                  if (l === 'English') setFormat('english');
                  else if (l !== 'All' && format === 'english') setFormat('primary');
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  selectedLang === l
                    ? 'bg-[#f5ad42] text-[#07131c]'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${selectedLang === 'All' ? 'All Songs' : selectedLang + ' songs'}...`}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-600 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[#f5ad42]"
            />
          </div>
        </div>

        {/* Search Results Dropdown — ONLY appears when searching or picking a language */}
        {search.trim() !== '' && (
          <div className="rounded-xl bg-slate-900/95 border border-slate-700 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span className="font-bold">
                {searching
                  ? 'Searching All Songs...'
                  : `Search Results (${selectedLang})`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedLang('All');
                  setSearchResults([]);
                }}
                className="text-amber-400 font-bold hover:underline"
              >
                Close
              </button>
            </div>
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto">
                {searchResults.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectSongIntoPresenter(s)}
                    className="text-left px-3 py-2 rounded-lg bg-slate-800 hover:bg-[#06295c] border border-slate-700 hover:border-[#f5ad42] transition flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{s.title}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {s.language || 'Song'}
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold text-[#f5ad42] shrink-0">
                      Load →
                    </span>
                  </button>
                ))}
              </div>
            ) : !searching ? (
              <p className="text-xs text-slate-400">
                No matching songs found. Try another keyword or click + Custom Song.
              </p>
            ) : null}
          </div>
        )}
      </div>

      {/* Clean 2-Column Presenter Workspace (Preview + Cues | Design & Align Controls) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT (7 cols): Live Preview + Cue List + Inline Line Alignment */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-slate-300 shadow-md">
            <div
              style={previewBg}
              className="relative aspect-video flex flex-col items-center justify-center p-6 text-center overflow-hidden"
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ backgroundColor: `rgba(0,0,0,${dimPercent / 100})` }}
              />
              {blank ? (
                <div className="absolute inset-0 bg-black flex items-center justify-center text-xs font-bold text-white/40">
                  BLANK SCREEN (Press B to restore)
                </div>
              ) : (
                <div className="relative z-10 space-y-2 max-w-full">
                  <div
                    style={{
                      fontFamily,
                      fontSize: `${Math.max(12, Math.round(fontSize * 0.45))}px`,
                      color: textColor,
                      lineHeight: 1.32,
                      textShadow: '0 2px 10px rgba(0,0,0,0.65)',
                    }}
                    className="font-extrabold whitespace-pre-wrap"
                  >
                    {currentCue.primary}
                  </div>
                  {currentCue.secondary && (
                    <div
                      style={{
                        fontFamily,
                        fontSize: `${Math.max(10, Math.round(fontSize * 0.32))}px`,
                        color: textColor,
                        opacity: 0.9,
                      }}
                      className="font-semibold whitespace-pre-wrap"
                    >
                      {currentCue.secondary}
                    </div>
                  )}
                </div>
              )}
              <div className="absolute bottom-2 right-3 z-10 text-[10px] font-bold text-white/70">
                {cues.length > 0 ? `${safeCueIdx + 1} / ${cues.length}` : ''}
              </div>
            </div>
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCueIndex((p) => Math.max(0, p - 1))}
                className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold"
              >
                ← Prev
              </button>
              <span className="text-xs font-bold text-[#f5ad42]">
                Cue {safeCueIdx + 1} of {cues.length}
              </span>
              <button
                type="button"
                onClick={() => setCueIndex((p) => Math.min(cues.length - 1, p + 1))}
                className="px-3 py-1 rounded-lg bg-[#f5ad42] text-[#07131c] hover:brightness-105 text-xs font-extrabold"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Cue List + Edit / Align Lines */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#06295c]">
                Cue List ({cues.length} slides)
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (!showAlignEditor) {
                    setManualText(manualOverride ?? getRawTextForMode(activeSong, format));
                  }
                  setShowAlignEditor((v) => !v);
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-bold transition"
              >
                {showAlignEditor ? 'Close Editor' : '✎ Edit / Align Lines'}
              </button>
            </div>

            {showAlignEditor ? (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-500">
                  Adjust line breaks below, then click Apply Lines to update slides immediately.
                </p>
                <textarea
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium leading-relaxed"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setManualOverride(null);
                      setShowAlignEditor(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualOverride(manualText);
                      setCueIndex(0);
                      setShowAlignEditor(false);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-[#06295c] text-white text-xs font-extrabold"
                  >
                    Apply Lines
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
                {cues.map((cue, idx) => {
                  const active = idx === safeCueIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCueIndex(idx);
                        setBlank(false);
                      }}
                      className={`w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl border transition text-xs ${
                        active
                          ? 'bg-[#06295c] text-white border-[#06295c]'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-[#f5ad42]'
                      }`}
                    >
                      <span
                        className={`font-extrabold shrink-0 ${
                          active ? 'text-[#f5ad42]' : 'text-slate-400'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="whitespace-pre-wrap line-clamp-3 font-medium">
                        {cue.primary}
                        {cue.secondary ? `\n${cue.secondary}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (5 cols): 5 Language Format Variants, 1-8 Lines, Typography, Background */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-5">
          {/* 5 Language Format Variants */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Content Format
            </label>
            <div className="flex flex-wrap gap-1.5">
              {formatButtons.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setFormat(mode);
                    setManualOverride(null);
                    setCueIndex(0);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    format === mode
                      ? 'bg-[#06295c] text-white border-[#06295c]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {activeLangLabels[mode]}
                </button>
              ))}
            </div>
          </div>

          {/* Lines Per Screen (1-8) */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Lines Per Screen ({linesPerScreen})
            </label>
            <div className="grid grid-cols-8 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setLinesPerScreen(n);
                    setCueIndex(0);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                    linesPerScreen === n
                      ? 'bg-[#f5ad42] text-[#07131c] border-[#f5ad42]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Font & Size & Color */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Typography
            </label>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.label} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-600 w-16">Size {fontSize}</span>
              <input
                type="range"
                min={20}
                max={72}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="flex-1"
              />
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                title="Text color"
                className="h-8 w-10 rounded cursor-pointer border border-slate-300"
              />
            </div>
          </div>

          {/* Screen Background */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Screen Background
              </label>
              {bgImage && (
                <button
                  type="button"
                  onClick={() => setBgImage('')}
                  className="text-[11px] font-bold text-rose-600 hover:underline"
                >
                  Remove image
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {BG_TEMPLATES.map((tpl, i) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => {
                    setBgImage('');
                    setUseCustomColor(false);
                    setBgTemplateIdx(i);
                  }}
                  style={{ background: tpl.gradient }}
                  className={`h-11 rounded-xl text-[10px] font-bold text-white border-2 transition ${
                    !bgImage && !useCustomColor && bgTemplateIdx === i
                      ? 'border-[#f5ad42]'
                      : 'border-transparent'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                Solid Color
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    setUseCustomColor(true);
                    setBgImage('');
                  }}
                  className="h-8 w-10 rounded cursor-pointer border border-slate-300"
                />
              </label>

              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 border border-slate-300">
                🖼 Upload Image
                <input type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />
              </label>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-600 w-16">Dim {dimPercent}%</span>
              <input
                type="range"
                min={0}
                max={85}
                value={dimPercent}
                onChange={(e) => setDimPercent(Number(e.target.value))}
                className="flex-1"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Song Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#06295c]">Add Custom Song</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-500 hover:text-slate-800 font-bold text-lg"
              >
                ×
              </button>
            </div>
            <input
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Title (optional — uses first line if empty)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <textarea
              value={customPrimary}
              onChange={(e) => setCustomPrimary(e.target.value)}
              rows={5}
              placeholder="Primary lyrics (required — Tamil / Telugu / Malayalam / Hindi / Kannada / English)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <textarea
              value={customTranslit}
              onChange={(e) => setCustomTranslit(e.target.value)}
              rows={4}
              placeholder="Transliteration / English lyrics (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCustomSong}
                className="px-5 py-2 rounded-xl bg-[#06295c] text-white text-xs font-extrabold"
              >
                Add to Presenter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
