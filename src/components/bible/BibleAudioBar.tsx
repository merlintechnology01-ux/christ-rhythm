'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';

type Lang = 'Tamil' | 'Malayalam' | 'Telugu' | 'Hindi' | 'English';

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
  return 'English';
}

const SKIP_UI_RE =
  /365\s*day|90\s*day|66\s*book|switch\s*book|holy\s*bible|old\s*testament|new\s*testament|tamil\s*bible|english\s*bible|malayalam\s*bible|telugu\s*bible|hindi\s*bible|daily\s*bible\s*plan|select\s*book|all\s*books|ஆதியாகமம்.*யாத்திராகமம்|genesis.*exodus/i;

const BOOK_NAME_ONLY_RE =
  /^\d{1,3}[\s.:)]*(ஆதியாகமம்|யாத்திராகமம்|லேவியராகமம்|எண்ணாகமம்|உபாகமம்|யோசுவா|நியாயாதிபதிகள்|ரூத்|சாமுவேல்|இராஜாக்கள்|நாளாகமம்|எஸ்றா|நெகேமியா|எஸ்தர்|யோபு|சங்கீதம்|நீதிமொழிகள்|பிரசங்கி|உன்னதப்பாட்டு|ஏசாயா|எரேமியா|புலம்பல்|எசேக்கியேல்|தானியேல்|மத்தேயு|மாற்கு|லூக்கா|யோவான்|அப்போஸ்தலர்|ரோமர்|கொரிந்தியர்|கலாத்தியர்|எபேசியர்|பிலிப்பியர்|கொலோசெயர்|தெசலோனிக்கேயர்|தீமோத்தேயு|தீத்து|பிலேமோன்|எபிரெயர்|யாக்கோபு|பேதுரு|யூதா|வெளிப்படுத்தின|Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Isaiah|Jeremiah|Ezekiel|Daniel|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Hebrews|James|Peter|Jude|Revelation)(\s*\d{1,3})?$/i;

function getCleanText(el: Element): string {
  return (el.textContent || '').replace(/\s+/g, ' ').trim();
}

function isRealVerseText(t: string): boolean {
  if (!t || t.length < 28) return false;
  if (SKIP_UI_RE.test(t)) return false;
  if (BOOK_NAME_ONLY_RE.test(t)) return false;
  // Must start with verse number AND contain at least 4 words
  const body = t.replace(/^\d{1,3}[\s.:)]+/, '').trim();
  const words = body.split(/\s+/).filter(Boolean);
  return /^\d{1,3}[\s.:)]+/.test(t) && words.length >= 4 && body.length >= 22;
}

function extractOnlyVerses(): string {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>('div, section, article, ul, ol'));
  let bestLines: string[] = [];
  let bestScore = 0;

  for (const container of candidates) {
    if (container.closest('header, nav, footer, aside, [data-cr-audio-bar]')) continue;
    const children = Array.from(container.children);
    if (children.length < 2) continue;

    const lines: string[] = [];
    let hasVerse1 = false;
    let totalChars = 0;

    for (const ch of children) {
      if (ch.matches('h1, h2, h3, button, select, option')) continue;
      const t = getCleanText(ch);
      if (!isRealVerseText(t)) continue;
      if (/^1[\s.:)]+/.test(t)) hasVerse1 = true;
      lines.push(t);
      totalChars += t.length;
    }

    // Score strongly by total verse text length so a real chapter always beats a 66-book list
    const score = totalChars + (hasVerse1 ? 500 : 0);
    if (lines.length >= 2 && score > bestScore) {
      bestScore = score;
      bestLines = lines;
    }
  }

  if (bestLines.length > 0) {
    return bestLines.join('. ');
  }

  // Fallback: scan individual leaf elements for real numbered verses
  const fallback: string[] = [];
  const seen = new Set<string>();
  const allEls = Array.from(document.querySelectorAll<HTMLElement>('p, li, div'));
  for (const el of allEls) {
    if (el.closest('header, nav, footer, aside, button, select, [data-cr-audio-bar]')) continue;
    if (el.querySelector('p, li, div')) continue;
    const t = getCleanText(el);
    if (!seen.has(t) && isRealVerseText(t)) {
      seen.add(t);
      fallback.push(t);
    }
  }
  return fallback.join('. ');
}

function splitIntoBatches(text: string, batchSize = 1600): string[] {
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
    // Hard-stop ANY previous playback immediately before starting a new one
    stopAudio();
    const myPlayId = (typeof window !== 'undefined' ? window.__crBiblePlayId : 0) || 1;
    stopRef.current = false;

    const versesText = extractOnlyVerses();
    if (!versesText) {
      setAudioState('idle');
      return;
    }

    const activeLang = detectLanguageFromText(versesText.slice(0, 1000));
    setAudioState('loading');
    const batches = splitIntoBatches(versesText, 1600);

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
    </span>,
    mountNode
  );
}
