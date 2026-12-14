'use client';

import { useState } from 'react';
import PptxGenJS from 'pptxgenjs';

type SlideTheme = 'teal' | 'navy' | 'purple' | 'light';

const THEMES: Record<SlideTheme, { label: string; bg: string; text: string; accent: string; sub: string }> = {
  teal: { label: 'Teal Gold', bg: '071E29', text: 'FFFFFF', accent: 'F5AD42', sub: '5EEAD4' },
  navy: { label: 'Royal Navy', bg: '06295C', text: 'FFFFFF', accent: 'F8C146', sub: 'CBD5E1' },
  purple: { label: 'Violet', bg: '2E1065', text: 'FFFFFF', accent: 'FBBF24', sub: 'DDD6FE' },
  light: { label: 'Clean White', bg: 'FFFFFF', text: '0F172A', accent: '06295C', sub: '475569' },
};

const BRAND_DOMAIN = 'www.christ-rhythm.com';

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

async function getBrandLogoPng(): Promise<string> {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const candidates = ['/logo.png', '/logo.svg', '/favicon.svg'];
  for (const src of candidates) {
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

  // Crisp vector fallback matching Christ Rhythm favicon logo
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

export default function SongAutoPptBar({
  title,
  lyrics,
  label,
}: {
  title?: string;
  lyrics: string;
  label?: string;
}) {
  const [theme, setTheme] = useState<SlideTheme>('teal');
  const [building, setBuilding] = useState(false);

  const displayTitle = (title || label || 'Worship Song').trim();
  const slides = buildSlides(displayTitle, lyrics);

  const handleDownloadPptx = async () => {
    setBuilding(true);
    try {
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';
      pptx.title = displayTitle;
      pptx.author = `Christ Rhythm (${BRAND_DOMAIN})`;

      const th = THEMES[theme];
      const logoData = await getBrandLogoPng();

      slides.forEach((content, idx) => {
        const slide = pptx.addSlide();
        slide.background = { color: th.bg };

        if (idx === 0) {
          // Title Slide with centered Logo
          if (logoData) {
            slide.addImage({
              data: logoData,
              x: 4.55,
              y: 0.75,
              w: 0.9,
              h: 0.9,
            });
          }

          slide.addText(displayTitle, {
            x: 0.7,
            y: 1.85,
            w: 8.6,
            h: 1.9,
            align: 'center',
            valign: 'middle',
            fontSize: 38,
            bold: true,
            color: th.text,
          });
          slide.addText(`${label || 'Worship'} · ${slides.length - 1} Slides`, {
            x: 1.0,
            y: 3.85,
            w: 8.0,
            h: 0.55,
            align: 'center',
            fontSize: 17,
            color: th.accent,
          });
        } else {
          // Lyric Stanza Slide with top-left Logo
          if (logoData) {
            slide.addImage({
              data: logoData,
              x: 0.35,
              y: 0.25,
              w: 0.42,
              h: 0.42,
            });
          }
          slide.addText('Christ Rhythm', {
            x: 0.85,
            y: 0.29,
            w: 2.5,
            h: 0.35,
            fontSize: 11,
            bold: true,
            color: th.accent,
          });

          slide.addText(content, {
            x: 0.8,
            y: 0.9,
            w: 8.4,
            h: 3.7,
            align: 'center',
            valign: 'middle',
            fontSize: content.length > 180 ? 24 : 30,
            bold: true,
            lineSpacingMultiple: 1.3,
            color: th.text,
          });
          slide.addText(`${idx} / ${slides.length - 1}`, {
            x: 8.1,
            y: 0.25,
            w: 1.55,
            h: 0.4,
            align: 'right',
            fontSize: 12,
            color: th.accent,
          });
        }

        // Subtle divider line above footer
        slide.addShape(pptx.ShapeType.line, {
          x: 0.6,
          y: 5.02,
          w: 8.8,
          h: 0,
          line: { color: th.accent, width: 0.75, transparency: 55 },
        });

        // Brand footer with domain on EVERY slide
        slide.addText(`CHRIST RHYTHM  •  ${BRAND_DOMAIN}`, {
          x: 0.5,
          y: 5.1,
          w: 9.0,
          h: 0.38,
          align: 'center',
          fontSize: 11,
          bold: true,
          charSpacing: 2,
          color: th.accent,
        });
      });

      const fileSlug =
        displayTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'christ-rhythm-song';

      await pptx.writeFile({ fileName: `${fileSlug}.pptx` });
    } catch (err) {
      console.error('PPTX build error:', err);
      alert('Could not build .pptx file. Please check that pptxgenjs is installed.');
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="mt-6 pt-5 border-t border-slate-200/80">
      <div
        data-keep-dark="true"
        style={{ backgroundColor: '#0b1f2c', borderColor: 'rgba(45,212,191,0.45)', color: '#f8fafc' }}
        className="cr-ppt-bar flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 shadow-md"
      >
        <div>
          <p
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: '#f5ad42' }}
          >
            Auto PPT Builder · {slides.length} Slides
          </p>
          <p className="text-xs mt-0.5" style={{ color: '#cbd5e1' }}>
            Includes Christ Rhythm logo &amp; {BRAND_DOMAIN} on every slide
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
            disabled={building}
            onClick={handleDownloadPptx}
            style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
            className="px-4 py-2 rounded-xl text-xs font-extrabold hover:opacity-90 transition disabled:opacity-60"
          >
            {building ? 'Building .pptx...' : '⬇ Auto Download .pptx'}
          </button>
        </div>
      </div>
    </div>
  );
}
