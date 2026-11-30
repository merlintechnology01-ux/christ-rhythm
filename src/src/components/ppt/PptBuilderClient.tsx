'use client';

import { useEffect, useMemo, useState } from 'react';
import PptxGenJS from 'pptxgenjs';

const TEMPLATES = [
  { id: 'warm-dark', bg: '#1e1612', accent: '#f8c146', text: '#ffffff' },
  { id: 'olive-gold', bg: '#262108', accent: '#fde047', text: '#fef9c3' },
  { id: 'forest', bg: '#172712', accent: '#86efac', text: '#f0fdf4' },
  { id: 'rose', bg: '#501e3a', accent: '#fbcfe8', text: '#ffffff' },
  { id: 'sky-slate', bg: '#3c556e', accent: '#e0f2fe', text: '#ffffff' },
  { id: 'steel', bg: '#272f38', accent: '#cbd5e1', text: '#f8fafc' },
  { id: 'charcoal', bg: '#262626', accent: '#e5e5e5', text: '#ffffff' },
  { id: 'crimson', bg: '#690c0c', accent: '#fecaca', text: '#ffffff' },
  { id: 'navy', bg: '#06295c', accent: '#f8c146', text: '#ffffff' },
  { id: 'purple', bg: '#2e1065', accent: '#ddd6fe', text: '#ffffff' },
  { id: 'emerald', bg: '#064e3b', accent: '#a7f3d0', text: '#ffffff' },
  { id: 'black', bg: '#000000', accent: '#f8c146', text: '#ffffff' },
];

const FONT_COLORS = ['#1e3a8a', '#0f172a', '#991b1b', '#166534', '#6b21a8', '#334155', '#422006'];

const STORAGE_KEY = 'christ_rhythm_ppt_draft_v1';

export default function PptBuilderClient() {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [templateId, setTemplateId] = useState('navy');
  const [customColor, setCustomColor] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(0); // 0 = Auto
  const [currentIdx, setCurrentIdx] = useState(0);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const d = JSON.parse(saved);
        if (d.title) setTitle(d.title);
        if (d.subtitle) setSubtitle(d.subtitle);
        if (d.author) setAuthor(d.author);
        if (d.lyrics) setLyrics(d.lyrics);
        if (d.templateId) setTemplateId(d.templateId);
        if (d.customColor !== undefined) setCustomColor(d.customColor);
        if (d.fontSize !== undefined) setFontSize(d.fontSize);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ title, subtitle, author, lyrics, templateId, customColor, fontSize })
      );
    } catch {}
  }, [title, subtitle, author, lyrics, templateId, customColor, fontSize]);

  const template = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[8];
  const activeTextColor = customColor || template.text;

  const slides = useMemo(() => {
    const out: { type: 'title' | 'verse'; heading?: string; sub?: string; body?: string }[] = [];
    if (title.trim()) {
      out.push({ type: 'title', heading: title.trim(), sub: subtitle.trim() });
    }
    const blocks = lyrics
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);
    for (const b of blocks) {
      out.push({ type: 'verse', body: b });
    }
    return out;
  }, [title, subtitle, lyrics]);

  const safeIdx = slides.length === 0 ? 0 : Math.min(currentIdx, slides.length - 1);
  const activeSlide = slides[safeIdx];

  const resetAll = () => {
    setTitle('');
    setSubtitle('');
    setAuthor('');
    setLyrics('');
    setCurrentIdx(0);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleDownload = async () => {
    if (slides.length === 0) return;
    setDownloading(true);
    try {
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';
      const bgHex = template.bg.replace('#', '');
      const fgHex = activeTextColor.replace('#', '');
      const accentHex = template.accent.replace('#', '');
      const resolvedFont = fontSize === 0 ? 32 : fontSize;

      for (const s of slides) {
        const slide = pptx.addSlide();
        slide.background = { color: bgHex };

        if (s.type === 'title') {
          slide.addText(s.heading || '', {
            x: 0.8,
            y: 1.8,
            w: 8.4,
            h: 1.4,
            fontSize: 40,
            bold: true,
            color: accentHex,
            align: 'center',
            valign: 'middle',
          });
          if (s.sub) {
            slide.addText(s.sub, {
              x: 0.8,
              y: 3.3,
              w: 8.4,
              h: 0.7,
              fontSize: 20,
              color: fgHex,
              align: 'center',
            });
          }
        } else {
          slide.addText(s.body || '', {
            x: 0.7,
            y: 0.6,
            w: 8.6,
            h: 4.2,
            fontSize: resolvedFont,
            bold: true,
            color: fgHex,
            align: 'center',
            valign: 'middle',
          });
        }

        if (author.trim()) {
          slide.addText(author.trim(), {
            x: 0.5,
            y: 5.15,
            w: 9.0,
            h: 0.35,
            fontSize: 12,
            color: accentHex,
            align: 'right',
          });
        }
      }

      const fileName = `${(title.trim() || 'christ-rhythm-song').replace(/[^a-zA-Z0-9_-]+/g, '-')}.pptx`;
      await pptx.writeFile({ fileName });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#06295c]">Christ Rhythm PPT Builder</h1>
        <p className="text-sm text-slate-600 mt-1">
          Paste lyrics (Tamil, Hindi, Malayalam, Telugu, English) &rarr; get a ready-to-project PowerPoint. Enter = new line. Empty line = new slide.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Song title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Song title"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Subtitle (optional — artist, song number)</label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Author Name (optional)</label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Shows small at the bottom of every slide"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              Everything on this page is saved in this browser — refresh keeps it.{' '}
              <button type="button" onClick={resetAll} className="text-blue-600 underline font-semibold">
                Start new song
              </button>
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2">Background template</label>
            <div className="grid grid-cols-6 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplateId(t.id)}
                  style={{ backgroundColor: t.bg, color: t.text }}
                  className={`h-9 rounded-lg text-xs font-bold border-2 transition ${
                    templateId === t.id ? 'border-blue-500 scale-105' : 'border-slate-300'
                  }`}
                >
                  Aa
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <label className="text-xs font-bold text-slate-600">Font colour</label>
              <button type="button" onClick={() => setCustomColor(null)} className="text-xs text-blue-600 underline">
                use template colour
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="color"
                value={customColor || template.text}
                onChange={(e) => setCustomColor(e.target.value)}
                className="w-10 h-8 rounded border border-slate-300 cursor-pointer"
              />
              {FONT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCustomColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full border-2 ${customColor === c ? 'border-blue-500' : 'border-slate-300'}`}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
              <span>Font size</span>
              <span>{fontSize === 0 ? 'Auto' : `${fontSize}px`}</span>
            </div>
            <input
              type="range"
              min={0}
              max={54}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Lyrics (empty line = new slide)</label>
            <textarea
              rows={7}
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder={"Verse 1 line 1\nVerse 1 line 2\n\nVerse 2 line 1\nVerse 2 line 2"}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <button
            type="button"
            disabled={slides.length === 0 || downloading}
            onClick={handleDownload}
            className="w-full bg-[#06295c] text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-900 transition disabled:opacity-50"
          >
            {downloading ? 'Generating PPTX...' : `Download PowerPoint (${slides.length} slides)`}
          </button>
        </div>

        {/* Right Live Preview */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <p className="text-xs font-bold text-slate-600">Preview</p>

          <div
            style={{ backgroundColor: template.bg, color: activeTextColor }}
            className="relative aspect-video w-full rounded-2xl flex flex-col items-center justify-center p-8 text-center overflow-hidden shadow-inner"
          >
            {slides.length === 0 ? (
              <p className="text-sm opacity-60">Paste lyrics to see the slides</p>
            ) : activeSlide?.type === 'title' ? (
              <div>
                <h2 style={{ color: template.accent }} className="text-2xl sm:text-4xl font-extrabold mb-2">
                  {activeSlide.heading}
                </h2>
                {activeSlide.sub && <p className="text-base sm:text-lg opacity-90">{activeSlide.sub}</p>}
              </div>
            ) : (
              <p
                style={{ fontSize: fontSize === 0 ? 'clamp(1rem, 2.4vw, 1.85rem)' : `${fontSize * 0.65}px` }}
                className="font-bold whitespace-pre-line leading-relaxed"
              >
                {activeSlide?.body}
              </p>
            )}

            {author.trim() && slides.length > 0 && (
              <span style={{ color: template.accent }} className="absolute bottom-3 right-5 text-xs opacity-90">
                {author}
              </span>
            )}

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white font-bold hover:bg-black/60"
                >
                  &lt;
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(slides.length - 1, i + 1))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white font-bold hover:bg-black/60"
                >
                  &gt;
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={Math.max(0, slides.length - 1)}
              value={safeIdx}
              onChange={(e) => setCurrentIdx(Number(e.target.value))}
              className="flex-1"
            />
            <span className="text-xs font-bold text-slate-600 w-14 text-right">
              {slides.length === 0 ? '0 / 0' : `${safeIdx + 1} / ${slides.length}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
