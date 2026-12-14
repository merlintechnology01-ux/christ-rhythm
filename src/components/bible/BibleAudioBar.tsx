'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';

type Lang = 'Tamil' | 'Malayalam' | 'Telugu' | 'Hindi' | 'Kannada' | 'English';

declare global {
  interface Window {
    __crBibleAudio?: HTMLAudioElement | null;
    __crBiblePlayId?: number;
  }
}

function detectLanguageFromText(text: string): Lang {
  if (/[஀-௿]/.test(text)) return 'Tamil';
  if (/[ഀ-ൿ]/.test(text)) return 'Malayalam';
  if (/[ఀ-౿]/.test(text)) return 'Telugu';
  if (/[ऀ-ॿ]/.test(text)) return 'Hindi';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'Kannada';
  return 'English';
}

const SKIP_UI_RE =
  /365\s*day|90\s*day|66\s*book|switch\s*book|holy\s*bible|old\s*testament|new\s*testament|tamil\s*bible|english\s*bible|malayalam\s*bible|telugu\s*bible|hindi\s*bible|daily\s*bible\s*plan|select\s*book|all\s*books|previous|next\s*chapter|search\s*a\s*word/i;

// Book-name tokens across all 5 languages — if a container lists 3+ of these, it's a BOOK LIST, NOT verses!
const BOOK_TOKENS = [
  'ஆதியாகமம்', 'யாத்திராகமம்', 'லேவியராகமம்', 'எண்ணாகமம்', 'உபாகமம்', 'யோசுவா', 'நியாயாதிபதிகள்',
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges',
  'उत्पत्ति', 'निर्गमन', 'लैव्यव्यवस्था', 'गिनती', 'व्यवस्थाविवरण',
  'ఉత్పత్తి', 'ఆదికాండము', 'నిర్గమకాండము', 'లేవీయకాండము', 'సంఖ్యాకాండము',
  'ഉല്പത്തി', 'പുറപ്പാട്', 'ലേവ്യപുസ്തകം', 'സംഖ്യാപുസ്തകം', 'ആവർത്തനപുസ്തകം',
];

function getCleanText(el: Element): string {
  return (el.textContent || '').replace(/\s+/g, ' ').trim();
}

function looksLikeBookList(text: string): boolean {
  let hits = 0;
  for (const tok of BOOK_TOKENS) {
    if (text.includes(tok)) {
      hits++;
      if (hits >= 3) return true;
    }
  }
  return false;
}

function isRealVerseLine(text: string): boolean {
  if (!text || text.length < 24) return false;
  if (SKIP_UI_RE.test(text)) return false;
  if (looksLikeBookList(text)) return false;
  if (!/^\d{1,3}[\s.:)]+/.test(text)) return false;
  const body = text.replace(/^\d{1,3}[\s.:)]+/, '').trim();
  const words = body.split(/\s+/).filter(Boolean);
  return body.length >= 18 && words.length >= 3;
}

function extractOnlyChapterVerses(): string {
  const containers = Array.from(document.querySelectorAll<HTMLElement>('div, section, article, ul, ol'));
  let bestLines: string[] = [];
  let bestScore = 0;

  for (const box of containers) {
    if (box.closest('header, nav, footer, aside, select, [role="menu"], [role="listbox"], [data-cr-audio-bar]')) {
      continue;
    }
    const fullText = getCleanText(box);
    // Hard-skip any book list container in ANY of the 5 languages!
    if (looksLikeBookList(fullText)) continue;

    const children = Array.from(box.children);
    if (children.length < 1) continue;

    const lines: string[] = [];
    let hasVerse1 = false;
    let totalChars = 0;

    for (const ch of children) {
      if (ch.matches('h1, h2, h3, h4, button, select, option, nav, aside')) continue;
      const t = getCleanText(ch);
      if (!isRealVerseLine(t)) continue;
      if (/^1[\s.:)]+/.test(t)) hasVerse1 = true;
      lines.push(t);
      totalChars += t.length;
    }

    if (lines.length === 0) continue;
    const score = totalChars + (hasVerse1 ? 800 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestLines = lines;
    }
  }

  // Fallback: direct scan of leaf elements (still strictly ignoring book lists!)
  if (bestLines.length === 0) {
    const seen = new Set<string>();
    const allEls = Array.from(document.querySelectorAll<HTMLElement>('p, li, div'));
    for (const el of allEls) {
      if (el.closest('header, nav, footer, aside, button, select, [role="menu"], [data-cr-audio-bar]')) continue;
      if (el.querySelector('p, li, div')) continue;
      const t = getCleanText(el);
      if (!seen.has(t) && isRealVerseLine(t)) {
        seen.add(t);
        bestLines.push(t);
      }
    }
  }

  return bestLines.join('. ');
}

function splitIntoBatches(text: string, batchSize = 1500): string[] {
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
  const [statusMsg, setStatusMsg] = useState<string>('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRef = useRef(false);

  const stopAudio = useCallback(() => {
    stopRef.current = true;
    if (typeof window !== 'undefined') {
      window.__crBiblePlayId = (window.__crBiblePlayId || 0) + 1;
      if (window.__crBibleAudio) {
        try {
          window.__crBibleAudio.pause();
          window.__crBibleAudio.src = '';
        } catch {}
        window.__crBibleAudio = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {}
      audioRef.current = null;
    }
    setAudioState('idle');
    setStatusMsg('');
  }, []);

  useEffect(() => {
    stopAudio();
    setMountNode(null);
    if (!isTargetPage) return;

    let slot: HTMLElement | null = null;

    const placeBesideHindiBible = () => {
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
    const myPlayId = (typeof window !== 'undefined' ? window.__crBiblePlayId : 0) || 1;
    stopRef.current = false;

    const rawVersesText = extractOnlyChapterVerses();
    // Strip leading verse numbers (e.g. "1. ", "2) ") so audio reads verses naturally without numbers
    const versesText = rawVersesText
      .split(/\n+|(?<=\.)\s+(?=\d{1,3}[\s.:)]+)/)
      .map((line) => line.replace(/^\d{1,3}[\s.:)]+/, '').trim())
      .filter(Boolean)
      .join('. ')
      .replace(/\.\s*\./g, '.');
    if (!versesText) {
      setStatusMsg('No verses found on screen');
      setTimeout(() => setStatusMsg(''), 2500);
      return;
    }

    const activeLang = detectLanguageFromText(versesText.slice(0, 1000));
    setAudioState('loading');
    const batches = splitIntoBatches(versesText, 1500);

    try {
      for (const batch of batches) {
        if (stopRef.current || window.__crBiblePlayId !== myPlayId) break;
        const res = await fetch('/api/bible/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: batch, language: activeLang }),
        });
        const data = await res.json();
        const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks : [];

        if (stopRef.current || window.__crBiblePlayId !== myPlayId) break;
        if (chunks.length === 0) continue;
        setAudioState('playing');

        for (const src of chunks) {
          if (stopRef.current || window.__crBiblePlayId !== myPlayId) break;
          await new Promise<void>((resolve) => {
            const audio = new Audio(src);
            audioRef.current = audio;
            window.__crBibleAudio = audio;
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
      }
    } catch {
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        !stopRef.current &&
        window.__crBiblePlayId === myPlayId
      ) {
        const u = new SpeechSynthesisUtterance(versesText.slice(0, 3000));
        const codeMap: Record<Lang, string> = {
          Tamil: 'ta-IN',
          Malayalam: 'ml-IN',
          Telugu: 'te-IN',
          Hindi: 'hi-IN',
  Kannada: 'kn-IN',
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
      if (typeof window !== 'undefined' && window.__crBiblePlayId === myPlayId) {
        setAudioState('idle');
      }
    }
  };

  if (!isTargetPage || !mountNode) return null;

  return createPortal(
    <span
      data-cr-audio-bar="1"
      className="inline-flex items-center gap-2 rounded-full bg-[#06295c] text-white px-3 py-1.5 shadow-sm border border-blue-800"
    >
      <span className="text-xs font-extrabold text-amber-300">🎧 Audio</span>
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
      {statusMsg && <span className="text-[10px] text-amber-200">{statusMsg}</span>}
    </span>,
    mountNode
  );
}
