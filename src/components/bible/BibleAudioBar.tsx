'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';

type Lang =
  | 'Tamil'
  | 'English'
  | 'Telugu'
  | 'Malayalam'
  | 'Hindi'
  | 'Kannada'
  | 'Bengali'
  | 'Marathi'
  | 'Odia'
  | 'Assamese';

const SPEECH_LOCALE: Record<Lang, string> = {
  Tamil: 'ta-IN',
  English: 'en-IN',
  Telugu: 'te-IN',
  Malayalam: 'ml-IN',
  Hindi: 'hi-IN',
  Kannada: 'kn-IN',
  Bengali: 'bn-IN',
  Marathi: 'mr-IN',
  Odia: 'or-IN',
  Assamese: 'as-IN',
};

declare global {
  interface Window {
    __crBibleAudio?: HTMLAudioElement | null;
    __crBiblePlayId?: number;
  }
}

function getSelectedBibleLang(): Lang | null {
  if (typeof document === 'undefined') return null;
  const el = document.querySelector<HTMLElement>('[data-cr-active-lang], [data-cr-bible-lang]');
  const val = el?.getAttribute('data-cr-active-lang') || el?.getAttribute('data-cr-bible-lang');
  if (val && val in SPEECH_LOCALE) return val as Lang;
  return null;
}

function detectLanguageFromText(text: string): Lang {
  const fromUi = getSelectedBibleLang();
  if (fromUi) return fromUi;
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'Kannada';
  if (/[\u0B00-\u0B7F]/.test(text)) return 'Odia';
  if (/[\u0980-\u09FF]/.test(text)) return 'Bengali';
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  return 'English';
}

const SKIP_UI_RE =
  /365\s*day|90\s*day|66\s*book|switch\s*book|holy\s*bible|old\s*testament|new\s*testament|tamil\s*bible|english\s*bible|malayalam\s*bible|telugu\s*bible|hindi\s*bible|kannada\s*bible|bengali\s*bible|marathi\s*bible|odia\s*bible|assamese\s*bible|daily\s*bible\s*plan|select\s*book|all\s*books|previous|next\s*chapter|search\s*a\s*word/i;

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
  if (!text || text.length < 18) return false;
  if (SKIP_UI_RE.test(text)) return false;
  if (looksLikeBookList(text)) return false;
  if (!/^\d{1,3}[\s.:)]+/.test(text)) return false;
  const body = text.replace(/^\d{1,3}[\s.:)]+/, '').trim();
  const words = body.split(/\s+/).filter(Boolean);
  return body.length >= 12 && words.length >= 2;
}

function extractOnlyChapterVerses(): string {
  // Fast direct read if inside BibleDirectoryClient's tagged chapter container
  const directBox = document.querySelector<HTMLElement>('[data-cr-active-lang]');
  if (directBox) {
    const pLines = Array.from(directBox.querySelectorAll('p'))
      .map((p) => getCleanText(p))
      .filter((t) => t.length >= 8);
    if (pLines.length > 0) return pLines.join('. ');
  }

  const containers = Array.from(document.querySelectorAll<HTMLElement>('div, section, article, ul, ol'));
  let bestLines: string[] = [];
  let bestScore = 0;

  for (const box of containers) {
    if (box.closest('header, nav, footer, aside, select, [role="menu"], [role="listbox"], [data-cr-audio-bar]')) {
      continue;
    }
    const fullText = getCleanText(box);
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

  const speakWithBrowser = useCallback((text: string, lang: Lang, myPlayId: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatusMsg('Audio unavailable on this browser');
      setAudioState('idle');
      return;
    }
    if (stopRef.current || window.__crBiblePlayId !== myPlayId) return;

    const clean = text.replace(/\s+/g, ' ').trim();
    const parts = splitIntoBatches(clean, 220).slice(0, 20);
    if (parts.length === 0) {
      setAudioState('idle');
      return;
    }

    window.speechSynthesis.cancel();
    const locale = SPEECH_LOCALE[lang] || 'en-IN';
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(locale.split('-')[0].toLowerCase()));

    setAudioState('playing');
    setStatusMsg(`Voice: ${lang}`);

    let idx = 0;
    const speakNext = () => {
      if (stopRef.current || window.__crBiblePlayId !== myPlayId || idx >= parts.length) {
        if (window.__crBiblePlayId === myPlayId) {
          setAudioState('idle');
          setStatusMsg('');
        }
        return;
      }
      const u = new SpeechSynthesisUtterance(parts[idx++]);
      u.lang = locale;
      if (matchedVoice) u.voice = matchedVoice;
      u.rate = 0.95;
      u.onend = () => speakNext();
      u.onerror = () => speakNext();
      window.speechSynthesis.speak(u);
    };
    speakNext();
  }, []);

  useEffect(() => {
    stopAudio();
    setMountNode(null);
    if (!isTargetPage) return;

    let slot: HTMLElement | null = null;

    const placeInLangRow = () => {
      const anchorBtn = Array.from(document.querySelectorAll<HTMLElement>('button, a')).find(
        (el) =>
          !el.closest('header, nav, footer, [data-cr-audio-bar]') &&
          /(assamese|odia|marathi|bengali|kannada|hindi)\s*bible/i.test(getCleanText(el))
      );

      if (anchorBtn && anchorBtn.parentElement) {
        const langRow = anchorBtn.parentElement;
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

    const timer = setTimeout(placeInLangRow, 200);
    const observer = new MutationObserver(placeInLangRow);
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

    const versesText = extractOnlyChapterVerses();
    if (!versesText) {
      setStatusMsg('No verses found on screen');
      setTimeout(() => setStatusMsg(''), 2500);
      return;
    }

    const activeLang = detectLanguageFromText(versesText.slice(0, 1000));
    setAudioState('loading');
    const batches = splitIntoBatches(versesText, 1500);
    let playedAnyServerAudio = false;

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
        if (chunks.length === 0) {
          // Server TTS blocked/empty — immediately fall back to browser speech!
          if (!playedAnyServerAudio) {
            speakWithBrowser(versesText, activeLang, myPlayId);
            return;
          }
          break;
        }
        setAudioState('playing');

        for (const src of chunks) {
          if (stopRef.current || window.__crBiblePlayId !== myPlayId) break;
          playedAnyServerAudio = true;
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
      if (!playedAnyServerAudio && !stopRef.current && window.__crBiblePlayId === myPlayId) {
        speakWithBrowser(versesText, activeLang, myPlayId);
        return;
      }
    } catch {
      if (!playedAnyServerAudio) {
        speakWithBrowser(versesText, activeLang, myPlayId);
        return;
      }
    } finally {
      if (
        typeof window !== 'undefined' &&
        window.__crBiblePlayId === myPlayId &&
        !(window.speechSynthesis && window.speechSynthesis.speaking)
      ) {
        setAudioState('idle');
      }
    }
  };

  if (!isTargetPage || !mountNode) return null;

  return createPortal(
    <span
      data-cr-audio-bar="1"
      data-keep-dark="true"
      style={{ backgroundColor: '#06295c', color: '#ffffff', borderColor: '#1e3a8a' }}
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 shadow-sm"
    >
      <span style={{ color: '#fcd34d' }} className="text-xs font-extrabold">
        🎧 Audio
      </span>
      <button
        type="button"
        onClick={handlePlay}
        data-keep-dark="true"
        style={
          audioState !== 'idle'
            ? { backgroundColor: '#10b981', color: '#ffffff' }
            : { backgroundColor: '#f5ad42', color: '#07131c' }
        }
        className="px-3 py-1 rounded-full text-xs font-extrabold transition hover:brightness-105"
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
        data-keep-dark="true"
        style={
          audioState !== 'idle'
            ? { backgroundColor: '#e11d48', color: '#ffffff' }
            : { backgroundColor: '#334155', color: '#94a3b8' }
        }
        className="px-3 py-1 rounded-full text-xs font-extrabold transition disabled:cursor-not-allowed"
      >
        ⏹️ Stop
      </button>
      {statusMsg && (
        <span style={{ color: '#fde68a' }} className="text-[10px] font-bold">
          {statusMsg}
        </span>
      )}
    </span>,
    mountNode
  );
}
