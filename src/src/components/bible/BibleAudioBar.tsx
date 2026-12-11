'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const LANGS = ['Tamil', 'Malayalam', 'Telugu', 'Hindi', 'English'] as const;
type Lang = (typeof LANGS)[number];

function detectLanguageFromText(text: string): Lang | null {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  if (/[A-Za-z]{4,}/.test(text)) return 'English';
  return null;
}

function extractReadableBibleText(): string {
  const root = document.querySelector('main') || document.body;
  if (!root) return '';
  const clone = root.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll('nav, header, footer, button, select, input, textarea, [data-cr-audio-bar]')
    .forEach((el) => el.remove());
  return (clone.innerText || clone.textContent || '')
    .replace(/\s+/g, ' ')
    .trim();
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
  const isTargetPage = Boolean(
    pathname &&
      !pathname.startsWith('/admin') &&
      (pathname.startsWith('/bible') || pathname.startsWith('/verses'))
  );

  const [language, setLanguage] = useState<Lang>('Tamil');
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
    if (!isTargetPage) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get('lang');
      if (qLang && (LANGS as readonly string[]).includes(qLang)) {
        setLanguage(qLang as Lang);
        return;
      }
      const txt = extractReadableBibleText().slice(0, 600);
      const detected = detectLanguageFromText(txt);
      if (detected) setLanguage(detected);
    }, 300);

    return () => {
      clearTimeout(timer);
      stopAudio();
    };
  }, [pathname, isTargetPage, stopAudio]);

  const handlePlay = async () => {
    stopAudio();
    stopRef.current = false;

    const fullText = extractReadableBibleText();
    if (!fullText) return;

    const detected = detectLanguageFromText(fullText.slice(0, 800));
    const activeLang: Lang = detected || language;
    if (detected && detected !== language) {
      setLanguage(detected);
    }

    setAudioState('loading');
    const batches = splitIntoBatches(fullText, 1800);

    try {
      for (const batch of batches) {
        if (stopRef.current) break;
        const res = await fetch('/api/kids/tts', {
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
      // fallback to browser speechSynthesis if offline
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-amber-300">
            🎧 Bible &amp; Verses Audio:
          </span>
          <div className="flex flex-wrap gap-1">
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLanguage(l)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  language === l
                    ? 'bg-amber-400 text-[#06295c]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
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
    </div>
  );
}
