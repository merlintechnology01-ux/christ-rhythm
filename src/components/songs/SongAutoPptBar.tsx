'use client';

import { useState } from 'react';
import PptxGenJS from 'pptxgenjs';

type SlideTheme = 'teal' | 'navy' | 'purple' | 'light';

const THEMES: Record<SlideTheme, { label: string; bg: string; text: string; accent: string }> = {
  teal: { label: 'Teal Gold', bg: '071E29', text: 'FFFFFF', accent: 'F5AD42' },
  navy: { label: 'Royal Navy', bg: '06295C', text: 'FFFFFF', accent: 'F8C146' },
  purple: { label: 'Violet', bg: '2E1065', text: 'FFFFFF', accent: 'FBBF24' },
  light: { label: 'Clean White', bg: 'FFFFFF', text: '0F172A', accent: '06295C' },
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
      pptx.author = 'Christ Rhythm';

      const th = THEMES[theme];

      slides.forEach((content, idx) => {
        const slide = pptx.addSlide();
        slide.background = { color: th.bg };

        if (idx === 0) {
          // Title Slide
          slide.addText(displayTitle, {
            x: 0.7,
            y: 1.6,
            w: 8.6,
            h: 2.2,
            align: 'center',
            valign: 'middle',
            fontSize: 40,
            bold: true,
            color: th.text,
          });
          slide.addText(`${label || 'Worship'} · ${slides.length - 1} Slides`, {
            x: 1,
            y: 3.7,
            w: 8.0,
            h: 0.6,
            align: 'center',
            fontSize: 18,
            color: th.accent,
          });
        } else {
          // Lyric Stanza Slide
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
            w: 1.6,
            h: 0.4,
            align: 'right',
            fontSize: 12,
            color: th.accent,
          });
        }

        // Brand footer
        slide.addText('CHRIST RHYTHM', {
          x: 0.5,
          y: 5.15,
          w: 9.0,
          h: 0.35,
          align: 'center',
          fontSize: 11,
          bold: true,
          charSpacing: 3,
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
            Automatically builds a real PowerPoint (.pptx) from this song&apos;s {label || 'lyrics'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as SlideTheme)}
            data-keep-dark="true"
            style={{ backgroundColor: '#ffffff', color: '#0f172a', borderColor: '#94a3b8' }}
            className="px-2.5 py-1.5 rounded-lg border text-xs font-bold shadow-sm cursor-pointer"
          >
            {Object.entries(THEMES).map(([k, v]) => (
              <option key={k} value={k} style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>
                {v.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={building}
            onClick={handleDownloadPptx}
            data-keep-dark="true"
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
