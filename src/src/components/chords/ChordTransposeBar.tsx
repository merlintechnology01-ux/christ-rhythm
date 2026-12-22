'use client';

import React, { useMemo, useState } from 'react';

const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_TO_SHARP: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

function transposeNote(note: string, semitones: number): string {
  const normalized = FLAT_TO_SHARP[note] || note;
  const idx = NOTES_SHARP.indexOf(normalized);
  if (idx === -1) return note;
  const nextIdx = (idx + semitones + 120) % 12;
  return NOTES_SHARP[nextIdx];
}

export function transposeChordText(text: string, semitones: number): string {
  if (!text || semitones === 0) return text;
  // Matches standalone chords inside brackets [G] or [C#m7/F#] or chord-like tokens
  return text.replace(/\[([A-G][#b]?)(m|maj|min|dim|aug|sus|add|\d)*(\/[A-G][#b]?)?\]/g, (_m, root, suffix = '', bass = '') => {
    const newRoot = transposeNote(root, semitones);
    const newBass = bass ? '/' + transposeNote(bass.slice(1), semitones) : '';
    return `[${newRoot}${suffix}${newBass}]`;
  });
}

export default function ChordTransposeBar({
  content,
  title,
}: {
  content: string;
  title?: string;
}) {
  const [semitones, setSemitones] = useState(0);
  const [fontSize, setFontSize] = useState(16);
  const [copied, setCopied] = useState(false);

  const transposed = useMemo(
    () => transposeChordText(content || '', semitones),
    [content, semitones]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transposed);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted browsers
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200"
        style={{ backgroundColor: '#0c2748', color: '#ffffff' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#f5ad42]">
            Transpose
          </span>
          <button
            type="button"
            onClick={() => setSemitones((s) => s - 1)}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-bold"
            aria-label="Transpose down"
          >
            −
          </button>
          <span className="min-w-[3.2rem] text-center text-sm font-extrabold">
            {semitones > 0 ? `+${semitones}` : semitones}
          </span>
          <button
            type="button"
            onClick={() => setSemitones((s) => s + 1)}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-bold"
            aria-label="Transpose up"
          >
            +
          </button>
          {semitones !== 0 && (
            <button
              type="button"
              onClick={() => setSemitones(0)}
              className="text-xs font-semibold text-amber-200 hover:underline ml-1"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFontSize((f) => Math.max(13, f - 2))}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold"
          >
            A−
          </button>
          <button
            type="button"
            onClick={() => setFontSize((f) => Math.min(26, f + 2))}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold"
          >
            A+
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg text-xs font-extrabold transition"
            style={{ backgroundColor: '#f5ad42', color: '#071930' }}
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="p-5">
        {title && (
          <h3 className="text-base font-extrabold text-[#0c2748] mb-3">{title}</h3>
        )}
        <pre
          className="whitespace-pre-wrap font-mono leading-relaxed text-slate-800"
          style={{ fontSize: `${fontSize}px` }}
        >
          {transposed}
        </pre>
      </div>
    </div>
  );
}
