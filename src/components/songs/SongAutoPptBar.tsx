'use client';

import { useEffect, useState } from 'react';

type SlideTheme = 'teal' | 'navy' | 'purple' | 'light';

const THEMES: Record<SlideTheme, { label: string; bg: string; text: string; accent: string }> = {
  teal: { label: 'Teal Gold', bg: 'linear-gradient(135deg,#07131c,#0f3340)', text: '#ffffff', accent: '#f5ad42' },
  navy: { label: 'Royal Navy', bg: 'linear-gradient(135deg,#06295c,#0b3d85)', text: '#ffffff', accent: '#f8c146' },
  purple: { label: 'Violet', bg: 'linear-gradient(135deg,#2e1065,#4c1d95)', text: '#ffffff', accent: '#fbbf24' },
  light: { label: 'White', bg: '#ffffff', text: '#0f172a', accent: '#06295c' },
};

function buildSlides(title: string, lyrics: string): string[] {
  const cleaned = (lyrics || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .trim();

  const stanzas = cleaned
    .split(/\n\s*\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (stanzas.length === 0) return [title || 'Worship Lyrics'];
  return [title || 'Worship Lyrics', ...stanzas];
}

function downloadSlideDeck(title: string, slides: string[], theme: SlideTheme) {
  const th = THEMES[theme];
  const htmlSlides = slides
    .map(
      (s, i) => `
      <section class="slide">
        <div class="num">${i + 1} / ${slides.length}</div>
        <div class="text">${s.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>
        <div class="brand">Christ Rhythm</div>
      </section>`
    )
    .join('\n');

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${title} — PPT Slides</title>
<style>
  body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#071018; }
  .slide { width:100vw; height:100vh; page-break-after:always; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:6vh 8vw; box-sizing:border-box; background:${th.bg}; color:${th.text}; position:relative; text-align:center; }
  .text { font-size:clamp(24px, 4vw, 52px); font-weight:800; line-height:1.45; max-width:1100px; }
  .num { position:absolute; top:24px; right:32px; font-size:14px; font-weight:700; opacity:0.7; }
  .brand { position:absolute; bottom:24px; font-size:14px; font-weight:700; color:${th.accent}; letter-spacing:1.2px; text-transform:uppercase; }
</style>
</head>
<body>${htmlSlides}</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'song'}-ppt.html`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SongAutoPptBar({
  title,
  lyrics,
  label,
}: {
  title?: string;
  lyrics: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<SlideTheme>('teal');
  const [slideIdx, setSlideIdx] = useState(0);
  const [fontScale, setFontScale] = useState<'md' | 'lg' | 'xl'>('lg');

  const displayTitle = (title || label || 'Worship Song').trim();
  const slides = buildSlides(displayTitle, lyrics);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        setSlideIdx((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, slides.length]);

  const fontClass =
    fontScale === 'xl'
      ? 'text-3xl sm:text-5xl lg:text-6xl'
      : fontScale === 'md'
      ? 'text-xl sm:text-3xl lg:text-4xl'
      : 'text-2xl sm:text-4xl lg:text-5xl';

  return (
    <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/25 bg-[#0b1f2c] px-4 py-3.5" data-keep-dark="true">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#f5ad42]" style={{ color: '#f5ad42' }}>
            Auto PPT Ready · {slides.length} Slides
          </p>
          <p className="text-xs mt-0.5" style={{ color: '#cbd5e1' }}>
            Automatically generated from this song&apos;s {label || 'lyrics'} — no folder needed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as SlideTheme)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-400 text-xs font-bold bg-white text-slate-900"
          >
            {Object.entries(THEMES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setSlideIdx(0);
              setOpen(true);
            }}
            style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
            className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold hover:opacity-90 transition"
          >
            ▶ Present PPT
          </button>

          <button
            type="button"
            onClick={() => downloadSlideDeck(displayTitle, slides, theme)}
            style={{ backgroundColor: '#1e3a52', color: '#ffffff' }}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-white/20 hover:opacity-90 transition"
          >
            ⬇ Download Slides
          </button>
        </div>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center p-8 text-center"
          style={{ background: THEMES[theme].bg, color: THEMES[theme].text }}
        >
          <div className="absolute top-5 left-6 text-xs font-bold opacity-80">
            Slide {slideIdx + 1} / {slides.length}
          </div>

          <div className="absolute top-5 right-6 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFontScale('md')}
              className={`px-2 py-1 rounded text-xs font-bold ${fontScale === 'md' ? 'bg-[#f5ad42] text-[#07131c]' : 'bg-black/30 text-white'}`}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontScale('lg')}
              className={`px-2 py-1 rounded text-xs font-bold ${fontScale === 'lg' ? 'bg-[#f5ad42] text-[#07131c]' : 'bg-black/30 text-white'}`}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontScale('xl')}
              className={`px-2 py-1 rounded text-xs font-bold ${fontScale === 'xl' ? 'bg-[#f5ad42] text-[#07131c]' : 'bg-black/30 text-white'}`}
            >
              A+
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-1 rounded-lg bg-black/30 text-white text-xs font-bold"
            >
              ✕ Exit
            </button>
          </div>

          <p className={`${fontClass} font-extrabold leading-relaxed whitespace-pre-line max-w-5xl`}>
            {slides[slideIdx]}
          </p>

          <div className="absolute bottom-6 flex items-center gap-3">
            <button
              type="button"
              disabled={slideIdx <= 0}
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="px-5 py-2 rounded-xl bg-black/30 text-white text-sm font-bold disabled:opacity-40"
            >
              ← Prev
            </button>
            <button
              type="button"
              disabled={slideIdx >= slides.length - 1}
              onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
              className="px-5 py-2 rounded-xl bg-[#f5ad42] text-[#07131c] text-sm font-bold disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
