'use client';

import { useState } from 'react';

export default function CopyLyricsButton({
  title,
  lyrics,
}: {
  title: string;
  lyrics: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const clean = (lyrics || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/\\n/g, '\n')
      .trim();
    const payload = clean ? `${title}\n\n${clean}\n\n— Christ Rhythm (www.christ-rhythm.com)` : title;

    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = payload;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy full lyrics"
      className={`px-2.5 py-0.5 rounded-md border text-[11px] font-bold transition ${
        copied
          ? 'bg-emerald-600 border-emerald-600 text-white'
          : 'border-slate-300 text-slate-700 hover:border-[#06295c] hover:text-[#06295c] bg-white'
      }`}
    >
      {copied ? '✓ Copied' : 'Copy Lyrics'}
    </button>
  );
}
