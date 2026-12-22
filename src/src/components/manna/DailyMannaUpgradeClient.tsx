'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export interface DailyVerseEntry {
  id: number;
  verse: string;
  reference: string;
  devotional: string | null;
  verseDate: string;
}

const FAV_KEY = 'cr_fav_verses_v1';

const BIBLE_LANGUAGES = [
  { name: 'Tamil', native: 'தமிழ்' },
  { name: 'English', native: 'English' },
  { name: 'Telugu', native: 'తెలుగు' },
  { name: 'Malayalam', native: 'മലയാളം' },
  { name: 'Hindi', native: 'हिन्दी' },
  { name: 'Kannada', native: 'ಕನ್ನಡ' },
  { name: 'Bengali', native: 'বাংলা' },
  { name: 'Marathi', native: 'मराठी' },
  { name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { name: 'Assamese', native: 'অসমীয়া' },
];

export default function DailyMannaUpgradeClient({ entries }: { entries: DailyVerseEntry[] }) {
  const [index, setIndex] = useState(0);
  const [favs, setFavs] = useState<DailyVerseEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [showFavs, setShowFavs] = useState(false);
  const [imgStatus, setImgStatus] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setFavs(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const current = entries[index] || null;
  const isFav = current ? favs.some((f) => f.id === current.id) : false;

  const toggleFav = () => {
    if (!current) return;
    const next = isFav ? favs.filter((f) => f.id !== current.id) : [current, ...favs];
    setFavs(next);
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const copyVerse = async () => {
    if (!current) return;
    const text = `"${current.verse}" — ${current.reference}\n(Christ Rhythm Daily Manna)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const shareWhatsApp = () => {
    if (!current) return;
    const url = typeof window !== 'undefined' ? window.location.origin : 'https://christ-rhythm.vercel.app';
    const text = `Daily Manna — Christ Rhythm\n\n"${current.verse}"\n— ${current.reference}\n\nRead more: ${url}/daily-manna`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const downloadVerseImage = () => {
    if (!current) return;
    setImgStatus('Generating...');
    try {
      const size = 1080;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setImgStatus('Error');
        return;
      }

      // Navy -> Deep Purple -> Navy gradient card
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, '#071930');
      grad.addColorStop(0.55, '#2a184a');
      grad.addColorStop(1, '#0b2444');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Subtle gold frame
      ctx.strokeStyle = 'rgba(245, 173, 66, 0.55)';
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, size - 96, size - 96);

      // Header kicker
      ctx.fillStyle = '#f5ad42';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('DAILY MANNA · BIBLE VERSE', size / 2, 165);

      // Wrap verse text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 46px Georgia, serif';
      const words = `"${current.verse}"`.split(/\s+/);
      const maxW = size - 200;
      const lines: string[] = [];
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);

      const lineHeight = 68;
      const startY = Math.max(270, size / 2 - (lines.length * lineHeight) / 2);
      lines.slice(0, 8).forEach((ln, i) => {
        ctx.fillText(ln, size / 2, startY + i * lineHeight);
      });

      // Reference
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText(`— ${current.reference}`, size / 2, Math.min(size - 210, startY + Math.min(lines.length, 8) * lineHeight + 50));

      // Brand footer
      ctx.fillStyle = '#f5ad42';
      ctx.font = 'bold 32px Georgia, serif';
      ctx.fillText('Christ Rhythm', size / 2, size - 115);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '22px sans-serif';
      ctx.fillText('christ-rhythm.vercel.app', size / 2, size - 80);

      const link = document.createElement('a');
      link.download = `christ-rhythm-daily-manna-${current.reference.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setImgStatus('Saved PNG!');
      setTimeout(() => setImgStatus(''), 2500);
    } catch {
      setImgStatus('Failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="cr-heading text-2xl sm:text-4xl font-black" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            Daily Manna &amp; Bible Hub
          </h1>
          <p className="cr-subtext text-xs sm:text-sm mt-1">
            Daily Bible verse, devotional reflection, prayer, favourites &amp; 10-language Bible access
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowFavs((s) => !s)}
            className="px-4 py-2 rounded-full border text-xs font-extrabold cursor-pointer"
            style={{ borderColor: '#f5ad42', color: '#b45309' }}
          >
            {showFavs ? 'Hide Favourites' : `Favourites (${favs.length})`}
          </button>
          <Link
            href="/quiz"
            className="px-4 py-2 rounded-full text-xs font-extrabold"
            style={{ backgroundColor: '#0b2444', color: '#f5ad42' }}
          >
            Bible Quiz →
          </Link>
        </div>
      </div>

      {/* Main Daily Verse Card */}
      {current ? (
        <section
          className="rounded-3xl p-6 sm:p-10 border shadow-xl text-center"
          style={{
            background: 'linear-gradient(135deg, #071930 0%, #2a184a 55%, #0b2444 100%)',
            borderColor: 'rgba(245, 173, 66, 0.45)',
            color: '#ffffff',
          }}
        >
          <span
            className="inline-block px-3.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-4"
            style={{ backgroundColor: '#f5ad42', color: '#071930' }}
          >
            Daily Bible Verse · {current.verseDate}
          </span>
          <blockquote
            className="text-xl sm:text-3xl font-bold leading-relaxed max-w-3xl mx-auto"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif', color: '#ffffff' }}
          >
            &ldquo;{current.verse}&rdquo;
          </blockquote>
          <p className="mt-4 text-base sm:text-lg font-extrabold" style={{ color: '#fde68a' }}>
            — {current.reference}
          </p>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={toggleFav}
              className="px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer"
              style={
                isFav
                  ? { backgroundColor: '#f5ad42', borderColor: '#f5ad42', color: '#071930' }
                  : { borderColor: 'rgba(245, 173, 66, 0.6)', color: '#fef3c7' }
              }
            >
              {isFav ? '★ Saved Favourite' : '☆ Save Favourite'}
            </button>
            <button
              type="button"
              onClick={copyVerse}
              className="px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer"
              style={{ borderColor: 'rgba(255,255,255,0.35)', color: '#ffffff' }}
            >
              {copied ? 'Copied!' : 'Copy Verse'}
            </button>
            <button
              type="button"
              onClick={downloadVerseImage}
              className="px-4 py-2 rounded-full text-xs font-extrabold transition cursor-pointer"
              style={{ backgroundColor: '#f5ad42', color: '#071930' }}
            >
              {imgStatus || 'Share Verse as Image'}
            </button>
            <button
              type="button"
              onClick={shareWhatsApp}
              className="px-4 py-2 rounded-full text-xs font-extrabold transition cursor-pointer"
              style={{ backgroundColor: '#16a34a', color: '#ffffff' }}
            >
              WhatsApp Share
            </button>
          </div>

          {/* Prev / Next Day Navigation */}
          {entries.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => setIndex((i) => Math.min(entries.length - 1, i + 1))}
                disabled={index >= entries.length - 1}
                className="px-3.5 py-1.5 rounded-full border cursor-pointer disabled:opacity-40"
                style={{ borderColor: 'rgba(255,255,255,0.28)', color: '#e2e8f0' }}
              >
                ← Older Verse
              </button>
              <span style={{ color: '#cbd5e1' }}>
                {index + 1} / {entries.length}
              </span>
              <button
                type="button"
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
                className="px-3.5 py-1.5 rounded-full border cursor-pointer disabled:opacity-40"
                style={{ borderColor: 'rgba(255,255,255,0.28)', color: '#e2e8f0' }}
              >
                Newer Verse →
              </button>
            </div>
          )}
        </section>
      ) : (
        <div className="cr-card border rounded-3xl p-8 text-center">
          <p className="cr-heading font-bold">No Daily Manna verses published in the database yet.</p>
          <p className="cr-subtext text-sm mt-1">Add authorized Bible verses through the Admin panel.</p>
        </div>
      )}

      {/* Devotional + Daily Prayer */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="cr-card border rounded-3xl p-6 shadow-sm">
          <h2 className="cr-heading text-lg font-extrabold mb-2">Daily Manna Devotional</h2>
          <p className="cr-subtext text-sm leading-relaxed whitespace-pre-wrap">
            {current?.devotional?.trim()
              ? current.devotional
              : 'Pause and reflect on today’s Scripture verse above. Read it aloud, thank God for His faithfulness, and carry His peace into your day.'}
          </p>
        </div>

        <div className="cr-manna-card border rounded-3xl p-6 shadow-sm">
          <h2 className="cr-manna-kicker text-lg font-extrabold mb-2">Daily Prayer</h2>
          <p className="cr-manna-verse text-sm leading-relaxed">
            Heavenly Father, thank You for Your Word that guides us each day. Give us wisdom, peace, and a grateful heart as we walk in Your light. Bless our families, our churches, and our communities today. In Jesus&apos; name, Amen.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/praises"
              className="px-4 py-1.5 rounded-full text-xs font-extrabold"
              style={{ backgroundColor: '#0b2444', color: '#f5ad42' }}
            >
              1000 Praises →
            </Link>
            <Link
              href="/contact"
              className="px-4 py-1.5 rounded-full text-xs font-bold border"
              style={{ borderColor: '#b45309', color: '#92400e' }}
            >
              Send Prayer Request
            </Link>
          </div>
        </div>
      </section>

      {/* Saved Favourite Verses Drawer */}
      {showFavs && (
        <section className="cr-card border rounded-3xl p-6 shadow-sm">
          <h2 className="cr-heading text-lg font-extrabold mb-3">Saved Favourite Verses ({favs.length})</h2>
          {favs.length === 0 ? (
            <p className="cr-subtext text-sm">Click &ldquo;Save Favourite&rdquo; on any verse to keep it here.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {favs.map((f) => (
                <div key={f.id} className="cr-song-row border rounded-2xl p-4">
                  <p className="cr-heading text-sm font-bold">&ldquo;{f.verse}&rdquo;</p>
                  <p className="cr-subtext text-xs font-semibold mt-1">— {f.reference}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 10-Language Bible Reading Navigation */}
      <section className="cr-card border rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="cr-heading text-lg font-extrabold">Bible Reading Navigation (10 Languages + Romanized)</h2>
            <p className="cr-subtext text-xs mt-0.5">
              Opens your existing authorized Indian Revised Version (IRV) Bible &amp; Romanized reader
            </p>
          </div>
          <Link href="/bible" className="cr-heading text-xs font-extrabold hover:text-amber-500">
            Open Full Bible →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {BIBLE_LANGUAGES.map((l) => (
            <Link
              key={l.name}
              href={`/bible?lang=${encodeURIComponent(l.name)}`}
              className="cr-tool-tile rounded-xl p-3 border text-center hover:-translate-y-0.5 transition"
            >
              <p className="cr-heading text-sm font-black">{l.native}</p>
              <p className="cr-subtext text-[11px]">{l.name} Bible</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
