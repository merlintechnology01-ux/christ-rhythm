'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

type Lang = 'Tamil' | 'Malayalam' | 'Telugu' | 'Hindi' | 'English';

function detectLanguageFromText(text: string): Lang {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  return 'English';
}

const UI_CHROME_RE =
  /^(holy bible|switch|tamil|english|malayalam|telugu|hindi|old testament|new testament|audio|play|stop|chapters?|books?|verses?|search|daily bible plans?|365-day plan|90-day plan|prev|next|previous)$/i;

function extractReadableBibleText(): string {
  const root = document.querySelector('main') || document.body;
  if (!root) return '';

  const clone = root.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll(
      'nav, header, footer, aside, button, select, input, textarea, [data-cr-audio-bar], [role="navigation"], [role="tablist"]'
    )
    .forEach((el) => el.remove());

  // Prefer verse blocks (lines/paragraphs starting with verse numbers like "1 ", "2.")
  const allBlocks = Array.from(clone.querySelectorAll<HTMLElement>('h1, h2, h3, p, li, div'));
  const verseLines: string[] = [];
  const seen = new Set<string>();

  for (const el of allBlocks) {
    // Only inspect leaf-like text blocks to avoid duplicating parent containers
    if (el.querySelector('p, li, h1, h2, h3')) continue;
    const txt = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!txt || txt.length < 2) continue;
    if (UI_CHROME_RE.test(txt)) continue;
    if (seen.has(txt)) continue;

    const isHeading = /^H[1-3]$/.test(el.tagName);
    const isVerse = /^\d+[\s.:)]+\S+/.test(txt) || (el.tagName === 'P' && txt.length > 20);
    if (isHeading || isVerse) {
      seen.add(txt);
      verseLines.push(txt);
    }
  }

  if (verseLines.length >= 2) {
    return verseLines.join('. ');
  }

  // Fallback: clean full main text without UI chrome words
  const fallback = (clone.innerText || clone.textContent || '')
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 1 && !UI_CHROME_RE.test(line))
    .join('. ');

  return fallback;
}

function splitIntoBatches(text: string, batchSize = 1800): string[] {
  const batches: string[] = [];
  let remaining = text.trim();
  while (remaining.length > 0) {
    if (remaining.length <= batchSize) {
      batches.push(remaining);
      break;
    }
    let cut = remaining.lastIndexOf('.', batchSize);
    if (cut < batchSize * 0.5) cut = remaining.lastIndexOf(' ', batchSize);
    if (cut <= 0) cut = batchSize;
    batches.push(remaining.slice(0, cut + 1).trim());
    remaining = remaining.slice(cut + 1).trim();
  }
  return batches;
}

export default function BibleAudioBar() {
  const pathname = usePathname();
  const isTargetPage = Boolean(pathname && pathname.startsWith('/bible'));

  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRef = useRef(false);

  const stopAudio = useCallback(() => {
    stopRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioState('idle');
  }, []);

  useEffect(() => {
    stopAudio();
    return () => stopAudio();
  }, [pathname, stopAudio]);

  const handlePlay = async () => {
    stopAudio();
    stopRef.current = false;

    const fullText = extractReadableBibleText();
    if (!fullText) return;

    const activeLang = detectLanguageFromText(fullText.slice(0, 1000));
    setAudioState('loading');
    const batches = splitIntoBatches(fullText, 1800);

    try {
      for (const batch of batches) {
        if (stopRef.current) break;
        const res = await fetch('/api/bible/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: batch, language: activeLang }),
        });
        const data = await res.json();
        const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks : [];

        if (chunks.length === 0) continue;
        if (!stopRef.current) setAudioState('playing');

        for (const src of chunks) {
          if (stopRef.current) break;
          await new Promise<void>((resolve) => {
            const audio = new Audio(src);
            audioRef.current = audio;
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
      }
    } catch {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && !stopRef.current) {
        const u = new SpeechSynthesisUtterance(fullText.slice(0, 3000));
        const codeMap: Record<Lang, string> = {
          Tamil: 'ta-IN',
          Malayalam: 'ml-IN',
          Telugu: 'te-IN',
          Hindi: 'hi-IN',
          English: 'en-US',
        };
        u.lang = codeMap[activeLang];
        u.onend = () => setAudioState('idle');
        u.onerror = () => setAudioState('idle');
        setAudioState('playing');
        window.speechSynthesis.speak(u);
        return;
      }
    } finally {
      if (!stopRef.current) setAudioState('idle');
    }
  };

  if (!isTargetPage) return null;

  return (
    <div
      data-cr-audio-bar="1"
      className="bg-[#06295c] text-white border-b border-blue-900/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-end gap-2">
        <span className="text-xs font-extrabold text-amber-300 mr-1">
          🎧 Audio
        </span>
        <button
          type="button"
          onClick={handlePlay}
          className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition ${
            audioState !== 'idle'
              ? 'bg-emerald-500 text-white'
              : 'bg-amber-400 text-[#06295c] hover:bg-amber-300'
          }`}
        >
          {audioState === 'loading'
            ? '⏳ Loading...'
            : audioState === 'playing'
            ? '🔊 Playing...'
            : '▶️ Play'}
        </button>
        <button
          type="button"
          disabled={audioState === 'idle'}
          onClick={stopAudio}
          className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition ${
            audioState !== 'idle'
              ? 'bg-rose-500 text-white hover:bg-rose-600'
              : 'bg-white/10 text-slate-400 cursor-not-allowed'
          }`}
        >
          ⏹️ Stop
        </button>
      </div>
    </div>
  );
}
