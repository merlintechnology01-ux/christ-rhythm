'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';

type Lang = 'Tamil' | 'Malayalam' | 'Telugu' | 'Hindi' | 'English';

function detectLanguageFromText(text: string): Lang {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  return 'English';
}

const SKIP_UI_RE =
  /365\s*day|90\s*day|66\s*book|switch\s*book|holy\s*bible|old\s*testament|new\s*testament|tamil\s*bible|english\s*bible|malayalam\s*bible|telugu\s*bible|hindi\s*bible|daily\s*bible\s*plan|select\s*book|all\s*books/i;

function getCleanText(el: Element): string {
  return (el.textContent || '').replace(/\s+/g, ' ').trim();
}

function findVersesContainer(): HTMLElement | null {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>('div, section, article, ul, ol'));
  let best: HTMLElement | null = null;
  let bestScore = 0;

  for (const container of candidates) {
    if (container.closest('header, nav, footer, aside, [data-cr-audio-bar]')) continue;
    const children = Array.from(container.children);
    if (children.length < 3) continue;

    let hasVerse1 = false;
    let hasVerse2 = false;
    let verseCount = 0;

    for (const ch of children) {
      const t = getCleanText(ch);
      if (!t || SKIP_UI_RE.test(t)) continue;
      if (/^1[\s.:)]+\S{5,}/.test(t)) hasVerse1 = true;
      if (/^2[\s.:)]+\S{5,}/.test(t)) hasVerse2 = true;
      if (/^\d{1,3}[\s.:)]+\S{5,}/.test(t)) verseCount++;
    }

    if (hasVerse1 && hasVerse2 && verseCount > bestScore) {
      bestScore = verseCount;
      best = container;
    }
  }
  return best;
}

function extractChapterAndVerses(): string {
  const container = findVersesContainer();
  if (container) {
    const lines: string[] = [];

    // Find chapter heading just above or inside the same card as the verses container
    const card = container.parentElement;
    if (card) {
      const heading = Array.from(card.querySelectorAll('h1, h2, h3')).find((h) => {
        const t = getCleanText(h);
        return t.length > 1 && t.length < 80 && !SKIP_UI_RE.test(t);
      });
      if (heading) {
        lines.push(getCleanText(heading));
      }
    }

    for (const ch of Array.from(container.children)) {
      const t = getCleanText(ch);
      if (!t || SKIP_UI_RE.test(t)) continue;
      if (/^\d{1,3}[\s.:)]+\S+/.test(t)) {
        lines.push(t);
      }
    }

    if (lines.length > 0) return lines.join('. ');
  }

  // Fallback: collect numbered verse elements anywhere outside nav/header/aside/buttons
  const fallbackLines: string[] = [];
  const seen = new Set<string>();
  const allEls = Array.from(document.querySelectorAll<HTMLElement>('p, li, div'));
  for (const el of allEls) {
    if (el.closest('header, nav, footer, aside, button, [data-cr-audio-bar]')) continue;
    if (el.querySelector('p, li, div')) continue;
    const t = getCleanText(el);
    if (!t || t.length < 15 || seen.has(t) || SKIP_UI_RE.test(t)) continue;
    if (/^\d{1,3}[\s.:)]+\S{5,}/.test(t)) {
      seen.add(t);
      fallbackLines.push(t);
    }
  }
  return fallbackLines.join('. ');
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
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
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
    setMountNode(null);
    if (!isTargetPage) return;

    let slot: HTMLElement | null = null;

    const placeBesideHindiBible = () => {
      // Search anywhere outside header/nav/footer for the "Hindi Bible" button
      const hindiBtn = Array.from(document.querySelectorAll<HTMLElement>('button, a')).find(
        (el) =>
          !el.closest('header, nav, footer, [data-cr-audio-bar]') &&
          /hindi\s*bible/i.test(getCleanText(el))
      );

      if (hindiBtn && hindiBtn.parentElement) {
        const langRow = hindiBtn.parentElement;
        if (!slot) {
          slot = document.createElement('span');
          slot.setAttribute('data-cr-audio-slot', '1');
          slot.className = 'inline-flex items-center ml-2';
        }
        if (slot.parentElement !== langRow) {
          langRow.appendChild(slot);
          setMountNode(slot);
        }
        return;
      }

      // Fallback: place right above the verses container
      const versesBox = findVersesContainer();
      if (versesBox && versesBox.parentElement) {
        if (!slot) {
          slot = document.createElement('div');
          slot.setAttribute('data-cr-audio-slot', '1');
          slot.className = 'mb-3';
        }
        if (slot.parentElement !== versesBox.parentElement) {
          versesBox.parentElement.insertBefore(slot, versesBox);
          setMountNode(slot);
        }
      }
    };

    const timer = setTimeout(placeBesideHindiBible, 200);
    const observer = new MutationObserver(placeBesideHindiBible);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      if (slot && slot.parentElement) slot.parentElement.removeChild(slot);
      stopAudio();
    };
  }, [pathname, isTargetPage, stopAudio]);

  const handlePlay = async () => {
    stopAudio();
    stopRef.current = false;

    const versesText = extractChapterAndVerses();
    if (!versesText) return;

    const activeLang = detectLanguageFromText(versesText.slice(0, 1000));
    setAudioState('loading');
    const batches = splitIntoBatches(versesText, 1800);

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
        const u = new SpeechSynthesisUtterance(versesText.slice(0, 3000));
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

  if (!isTargetPage || !mountNode) return null;

  return createPortal(
    <span
      data-cr-audio-bar="1"
      className="inline-flex items-center gap-2 rounded-full bg-[#06295c] text-white px-3 py-1.5 shadow-sm border border-blue-800"
    >
      <span className="text-xs font-extrabold text-amber-300">
        🎧 Audio
      </span>
      <button
        type="button"
        onClick={handlePlay}
        className={`px-3 py-1 rounded-full text-xs font-extrabold transition ${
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
        className={`px-3 py-1 rounded-full text-xs font-extrabold transition ${
          audioState !== 'idle'
            ? 'bg-rose-500 text-white hover:bg-rose-600'
            : 'bg-white/10 text-slate-400 cursor-not-allowed'
        }`}
      >
        ⏹️ Stop
      </button>
    </span>,
    mountNode
  );
}
