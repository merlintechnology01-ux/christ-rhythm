'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type SongForThumb = {
  id: number;
  title: string;
  tamilTitle?: string | null;
  slug: string;
  lyrics?: string | null;
  tamilLyrics?: string | null;
  tanglishLyrics?: string | null;
  tamilTanglishLyrics?: string | null;
  tamilEnglishLyrics?: string | null;
  englishLyrics?: string | null;
  languageTypes?: string | null;
  language?: string | null;
  tags?: string | null;
  thumbnail?: string | null;
  pptUrl?: string | null;
  presenterUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  status?: string | null;
  section?: string | null;
  artist?: { name: string } | null;
  category?: { name: string } | null;
};

function drawBadgeFallback(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const r = size * 0.22;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + size, y, x + size, y + size, r);
  ctx.arcTo(x + size, y + size, x, y + size, r);
  ctx.arcTo(x, y + size, x, y, r);
  ctx.arcTo(x, y, x + size, y, r);
  ctx.closePath();
  ctx.fillStyle = '#06295c';
  ctx.fill();
  ctx.strokeStyle = '#f8c146';
  ctx.lineWidth = Math.max(2, size * 0.045);
  ctx.stroke();
  ctx.fillStyle = '#f8c146';
  const cw = size * 0.14;
  const ch = size * 0.62;
  ctx.fillRect(x + (size - cw) / 2, y + (size - ch) / 2, cw, ch);
  const bw = size * 0.48;
  const bh = size * 0.14;
  ctx.fillRect(x + (size - bw) / 2, y + size * 0.36, bw, bh);
  ctx.restore();
}

async function loadLogoImg(): Promise<HTMLImageElement | null> {
  const candidates = ['/logo.png', '/logo.svg', '/favicon.svg'];
  for (const src of candidates) {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = src;
    });
    if (img) return img;
  }
  return null;
}

async function renderBrandedThumbnail(
  song: SongForThumb,
  logoImg: HTMLImageElement | null
): Promise<string> {
  const rawLyrics = (
    song.tamilLyrics ||
    song.lyrics ||
    song.englishLyrics ||
    song.tanglishLyrics ||
    song.title ||
    ''
  ).replace(/<br\s*\/?>/gi, '\n');

  const stanzaLines = rawLyrics
    .split(/\n\s*\n/)[0]
    ?.split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 4);

  const lines = stanzaLines && stanzaLines.length > 0 ? stanzaLines : [song.title];

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Deep Teal-Navy background
  const grad = ctx.createLinearGradient(0, 0, 1280, 720);
  grad.addColorStop(0, '#07131c');
  grad.addColorStop(0.55, '#0b2230');
  grad.addColorStop(1, '#134e4a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Subtle gold glow
  const glow = ctx.createRadialGradient(1050, 140, 40, 1050, 140, 420);
  glow.addColorStop(0, 'rgba(245, 173, 66, 0.25)');
  glow.addColorStop(1, 'rgba(245, 173, 66, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 720);

  // Border frame
  ctx.strokeStyle = 'rgba(245, 173, 66, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 1208, 648);

  // Top-left logo + brand mark
  if (logoImg) {
    ctx.drawImage(logoImg, 64, 58, 56, 56);
  } else {
    drawBadgeFallback(ctx, 64, 58, 56);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Christ Rhythm', 132, 94);

  // Top badge (Category + Language)
  const catLabel = (song.category?.name || 'WORSHIP').toUpperCase();
  const langLabel = (song.language || 'TAMIL').toUpperCase();
  ctx.fillStyle = '#f5ad42';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${catLabel}  •  ${langLabel}`, 640, 140);

  // First stanza lines centered
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px sans-serif';
  const startY = lines.length <= 2 ? 320 : 265;
  const lineHeight = 76;
  lines.forEach((line, i) => {
    const clipped = line.length > 42 ? `${line.slice(0, 40)}...` : line;
    ctx.fillText(clipped, 640, startY + i * lineHeight, 1100);
  });

  // Bottom dark brand pill: Logo + www.christ-rhythm.com
  ctx.save();
  ctx.fillStyle = 'rgba(6, 41, 92, 0.88)';
  ctx.strokeStyle = 'rgba(248, 193, 70, 0.7)';
  ctx.lineWidth = 2;
  const pillW = 460;
  const pillH = 54;
  const pillX = (1280 - pillW) / 2;
  const pillY = 594;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 27);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (logoImg) {
    ctx.drawImage(logoImg, pillX + 20, pillY + 9, 36, 36);
  } else {
    drawBadgeFallback(ctx, pillX + 20, pillY + 9, 36);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('www.christ-rhythm.com', pillX + pillW / 2 + 18, pillY + 35);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], `song-thumb-${song.id}-${Date.now()}.jpg`, { type: 'image/jpeg' });
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (res.ok) {
      const up = await res.json();
      if (up?.url) return up.url;
    }
  } catch {
    // fallback to data URL
  }
  return dataUrl;
}

export default function BulkThumbnailReapplyButton({ songs }: { songs: SongForThumb[] }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState('');

  const handleReapplyAll = async () => {
    if (!songs || songs.length === 0) return;
    if (
      !window.confirm(
        `Re-apply Christ Rhythm Logo + www.christ-rhythm.com thumbnail to all ${songs.length} existing songs?`
      )
    ) {
      return;
    }

    setRunning(true);
    let updated = 0;
    let failed = 0;

    try {
      const logoImg = await loadLogoImg();

      for (let i = 0; i < songs.length; i++) {
        const song = songs[i];
        setProgress(`Updating ${i + 1} / ${songs.length}...`);

        const newThumb = await renderBrandedThumbnail(song, logoImg);
        if (!newThumb) {
          failed += 1;
          continue;
        }

        // Preserve every existing field when calling PATCH /api/songs/[id]
        const res = await fetch(`/api/songs/${song.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: song.title,
            tamilTitle: song.tamilTitle || '',
            slug: song.slug,
            lyrics: song.lyrics || '',
            tamilLyrics: song.tamilLyrics || '',
            tanglishLyrics: song.tanglishLyrics || '',
            tamilTanglishLyrics: song.tamilTanglishLyrics || '',
            tamilEnglishLyrics: song.tamilEnglishLyrics || '',
            englishLyrics: song.englishLyrics || '',
            languageTypes: song.languageTypes || '',
            tags: song.tags || '',
            thumbnail: newThumb,
            pptUrl: song.pptUrl || '',
            presenterUrl: song.presenterUrl || '',
            seoTitle: song.seoTitle || '',
            seoDescription: song.seoDescription || '',
            seoKeywords: song.seoKeywords || '',
            category: song.category?.name || 'Worship',
            artistName: song.artist?.name || 'Christ Rhythm',
            status: song.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
            section: song.section || 'Recent',
          }),
        });

        if (res.ok) updated += 1;
        else failed += 1;
      }

      setProgress(`Done! Updated ${updated}${failed ? `, Failed ${failed}` : ''}`);
      router.refresh();
    } catch {
      setProgress(`Stopped (${updated} updated, ${failed} failed)`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={running || songs.length === 0}
        onClick={handleReapplyAll}
        className="bg-amber-500 text-slate-950 px-4 py-2.5 rounded-xl font-extrabold text-xs hover:bg-amber-400 transition shadow-sm disabled:opacity-60"
      >
        {running ? progress || 'Updating...' : `✨ Re-Apply Logo Thumbnails (${songs.length})`}
      </button>
      {!running && progress && (
        <span className="text-xs font-bold text-emerald-700">{progress}</span>
      )}
    </div>
  );
}
