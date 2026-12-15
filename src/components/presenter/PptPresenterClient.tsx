'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type PresenterSong = {
  id: number | string;
  title: string;
  tamilTitle?: string | null;
  lyrics: string;
  tamilLyrics?: string | null;
  tanglishLyrics?: string | null;
  englishLyrics?: string | null;
  language?: string | null;
  slug?: string;
};

type ContentFormat = 'primary' | 'translit' | 'both';

const SYNC_KEY = 'cr_presenter_state_v1';
const BRAND_DOMAIN = 'www.christ-rhythm.com';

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
  { label: 'Noto Sans Telugu', value: '"Noto Sans Telugu", sans-serif' },
  { label: 'Noto Sans Malayalam', value: '"Noto Sans Malayalam", sans-serif' },
  { label: 'Noto Sans Devanagari', value: '"Noto Sans Devanagari", sans-serif' },
  { label: 'Noto Sans Kannada', value: '"Noto Sans Kannada", sans-serif' },
];

function splitLines(text?: string | null): string[] {
  if (!text) return [];
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function buildCues(
  song: PresenterSong | null,
  format: ContentFormat,
  linesPerScreen: number
): Array<{ primary: string; secondary: string }> {
  if (!song) return [];
  const primaryLines = splitLines(song.tamilLyrics || song.lyrics);
  const translitLines = splitLines(song.tanglishLyrics || song.englishLyrics || song.lyrics);

  const sourcePrimary = primaryLines.length > 0 ? primaryLines : translitLines;
  const maxLen = Math.max(sourcePrimary.length, format === 'primary' ? 0 : translitLines.length);
  const cues: Array<{ primary: string; secondary: string }> = [];

  for (let i = 0; i < maxLen; i += linesPerScreen) {
    const pSlice = sourcePrimary.slice(i, i + linesPerScreen).join('\n');
    const tSlice = translitLines.slice(i, i + linesPerScreen).join('\n');

    if (format === 'primary') {
      cues.push({ primary: pSlice || tSlice, secondary: '' });
    } else if (format === 'translit') {
      cues.push({ primary: tSlice || pSlice, secondary: '' });
    } else {
      cues.push({ primary: pSlice || tSlice, secondary: tSlice !== pSlice ? tSlice : '' });
    }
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

export default function PptPresenterClient({ songs = [] }: { songs?: PresenterSong[] }) {
  const safeSongs = Array.isArray(songs) ? songs : [];
  const [search, setSearch] = useState('');
  const [queue, setQueue] = useState<PresenterSong[]>(safeSongs.slice(0, 1));
  const [activeSongId, setActiveSongId] = useState<string | number>(safeSongs[0]?.id ?? '');
  const [cueIndex, setCueIndex] = useState(0);
  const [blank, setBlank] = useState(false);

  // Display & Content Settings
  const [format, setFormat] = useState<ContentFormat>('primary');
  const [linesPerScreen, setLinesPerScreen] = useState(4);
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

  const activeSong = useMemo(
    () => queue.find((s) => String(s.id) === String(activeSongId)) || queue[0] || null,
    [queue, activeSongId]
  );

  const cues = useMemo(
    () => buildCues(activeSong, format, linesPerScreen),
    [activeSong, format, linesPerScreen]
  );

  const safeCueIdx = Math.min(cueIndex, Math.max(0, cues.length - 1));
  const currentCue = cues[safeCueIdx] || { primary: activeSong?.title || 'Christ Rhythm Presenter', secondary: '' };

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return safeSongs.slice(0, 30);
    return safeSongs
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          (s.tamilTitle && s.tamilTitle.toLowerCase().includes(q)) ||
          (s.language && s.language.toLowerCase().includes(q))
      )
      .slice(0, 30);
  }, [safeSongs, search]);

  const broadcastState = useCallback(() => {
    const payload = {
      primaryText: currentCue.primary,
      secondaryText: currentCue.secondary,
      songTitle: activeSong?.title || '',
      cueIndex: safeCueIdx,
      totalCues: cues.length,
      blank,
      fontFamily,
      fontSize,
      textColor,
      bgColor,
      bgGradient: useCustomColor ? '' : BG_TEMPLATES[bgTemplateIdx]?.gradient || '',
      bgImage,
      dimPercent,
    };
    try {
      localStorage.setItem(SYNC_KEY, JSON.stringify(payload));
    } catch {}
    channelRef.current?.postMessage({ type: 'STATE', payload });
  }, [
    currentCue,
    activeSong,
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
    broadcastState();
  }, [broadcastState]);

  useEffect(() => {
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel('cr-presenter-sync');
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        if (ev?.data?.type === 'CMD') {
          if (ev.data.cmd === 'NEXT') {
            setCueIndex((prev) => Math.min(prev + 1, Math.max(0, cues.length - 1)));
          } else if (ev.data.cmd === 'PREV') {
            setCueIndex((prev) => Math.max(prev - 1, 0));
          } else if (ev.data.cmd === 'BLANK') {
            setBlank((prev) => !prev);
          }
        }
      };
    } catch {}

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
    return () => {
      window.removeEventListener('keydown', onKey);
      ch?.close();
    };
  }, [cues.length]);

  const openPresenterWindow = () => {
    broadcastState();
    window.open(
      '/ppt-presenter/screen',
      'ChristRhythmPresenterScreen',
      'width=1280,height=720,menubar=no,toolbar=no,location=no,status=no'
    );
  };

  const addSongToQueue = (song: PresenterSong) => {
    setQueue((prev) => {
      if (prev.some((s) => String(s.id) === String(song.id))) return prev;
      return [...prev, song];
    });
    setActiveSongId(song.id);
    setCueIndex(0);
    setBlank(false);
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
      language: 'Custom',
    };
    addSongToQueue(newSong);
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
    if (!activeSong) return;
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

      // Title Slide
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

      // Cue slides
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Top Header Bar */}
      <div
        data-keep-dark="true"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#07131c] border border-teal-500/30 px-5 py-4 text-white shadow-lg"
      >
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#f5ad42]">
            Christ Rhythm Live Presenter
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold">
            {activeSong?.title || 'Church Projector Console'}
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Drag the Presenter window to your LCD/Projector &amp; press <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">F</kbd> for fullscreen •{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">←</kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">→</kbd> slides •{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-700 font-bold">B</kbd> blank
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            disabled={buildingPpt || !activeSong}
            onClick={handleDownloadPptx}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-500 disabled:opacity-50 transition"
          >
            {buildingPpt ? 'Building...' : '⬇ Download PPT'}
          </button>
        </div>
      </div>

      {/* Main 3-Column Presenter Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: Songs Queue + Add Song */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#06295c]">
              Songs Queue ({queue.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-2.5 py-1 rounded-lg bg-[#06295c] text-white text-[11px] font-bold hover:opacity-90"
            >
              + Add Song
            </button>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {queue.map((s) => {
              const isActive = String(s.id) === String(activeSong?.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveSongId(s.id);
                    setCueIndex(0);
                    setBlank(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${
                    isActive
                      ? 'bg-[#06295c] text-white'
                      : 'bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="line-clamp-1">{s.title}</div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search library songs..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <div className="max-h-56 overflow-y-auto space-y-1">
              {filteredSongs.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => addSongToQueue(s)}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-xs text-slate-700 flex items-center justify-between gap-2"
                >
                  <span className="line-clamp-1">{s.title}</span>
                  <span className="text-[10px] font-bold text-blue-600 shrink-0">+ Add</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER: Live Preview + Cue List */}
        <div className="lg:col-span-5 space-y-4">
          {/* Live Output Preview */}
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

          {/* Cue List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-2.5">
            <h2 className="text-sm font-extrabold text-[#06295c]">
              Cue List ({cues.length} cues)
            </h2>
            <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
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
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Format, Lines, Font, Background & Dim Controls */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-5">
          {/* Format */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Content Format
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['primary', 'Primary'],
                  ['translit', 'Translit'],
                  ['both', 'Both'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setFormat(k);
                    setCueIndex(0);
                  }}
                  className={`py-2 rounded-xl text-xs font-bold border transition ${
                    format === k
                      ? 'bg-[#06295c] text-white border-[#06295c]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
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
                Add to Queue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
