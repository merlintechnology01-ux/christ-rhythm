'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';

const LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;
type Lang = (typeof LANGS)[number];

export default function PraisesEnhanceClient() {
  const pathname = usePathname();
  const isPraisesPage = Boolean(pathname && pathname.startsWith('/praises'));

  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const [language, setLanguage] = useState<Lang>('Tamil');
  const [translating, setTranslating] = useState(false);
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');

  const originalsRef = useRef<Map<HTMLElement, string>>(new Map());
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
    originalsRef.current.clear();
    if (!isPraisesPage) return;

    let slot: HTMLElement | null = null;
    const attach = () => {
      const main = document.querySelector<HTMLElement>('main');
      if (!main) return;
      if (!slot) {
        slot = document.createElement('div');
        slot.setAttribute('data-cr-praises-bar', '1');
      }
      if (slot.parentElement !== main) {
        main.insertBefore(slot, main.firstChild);
        setMountNode(slot);
      }
    };

    const run = () => {
      attach();
      hideDuplicateLines();
    };
    const t = setTimeout(run, 150);
    const observer = new MutationObserver(run);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(t);
      observer.disconnect();
      if (slot && slot.parentElement) slot.parentElement.removeChild(slot);
      stopAudio();
    };
  }, [pathname, isPraisesPage, stopAudio, hideDuplicateLines]);

  const hideDuplicateLines = useCallback(() => {
    const main = document.querySelector('main');
    if (!main) return;
    const cards = Array.from(main.querySelectorAll<HTMLElement>('div, li, tr'));
    cards.forEach((card) => {
      if (card.closest('[data-cr-praises-bar], nav, header, footer')) return;
      const leaves = Array.from(card.children).filter(
        (c): c is HTMLElement =>
          c instanceof HTMLElement &&
          !c.querySelector('div, p, h2, h3, li') &&
          (c.textContent || '').trim().length >= 6
      );
      if (leaves.length < 2) return;
      const seen = new Set<string>();
      leaves.forEach((el) => {
        const norm = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (seen.has(norm)) {
          el.style.display = 'none';
        } else {
          seen.add(norm);
        }
      });
    });
  }, []);

  const getPraiseElements = (): HTMLElement[] => {
    const main = document.querySelector('main');
    if (!main) return [];
    const els = Array.from(main.querySelectorAll<HTMLElement>('p, h2, h3, li, td'));
    return els.filter((el) => {
      if (el.style.display === 'none') return false;
      if (el.closest('[data-cr-praises-bar], nav, header, footer, button')) return false;
      if (el.querySelector('p, h2, h3, li')) return false;
      const txt = (el.textContent || '').trim();
      return txt.length >= 6 && txt.length <= 400;
    });
  };

  const applyLanguage = async (target: Lang) => {
    stopAudio();
    setLanguage(target);

    const els = getPraiseElements();
    if (els.length === 0) return;

    // Cache original text once
    els.forEach((el) => {
      if (!originalsRef.current.has(el)) {
        originalsRef.current.set(el, (el.textContent || '').trim());
      }
    });

    if (target === 'Tamil') {
      // Check if originals are already Tamil
      const sample = Array.from(originalsRef.current.values()).slice(0, 5).join(' ');
      if (/[\u0B80-\u0BFF]/.test(sample)) {
        els.forEach((el) => {
          const orig = originalsRef.current.get(el);
          if (orig) el.textContent = orig;
        });
        return;
      }
    }

    const textsToTranslate = els.map((el) => originalsRef.current.get(el) || (el.textContent || '').trim());
    setTranslating(true);

    try {
      const CHUNK = 40;
      for (let i = 0; i < textsToTranslate.length; i += CHUNK) {
        const slice = textsToTranslate.slice(i, i + CHUNK);
        const res = await fetch('/api/praises/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texts: slice, targetLanguage: target }),
        });
        const data = await res.json();
        const translated: string[] = Array.isArray(data?.translations) ? data.translations : [];
        translated.forEach((tr, j) => {
          const el = els[i + j];
          if (el && tr) el.textContent = tr;
        });
      }
    } catch {
      // keep existing text on error
    } finally {
      setTranslating(false);
    }
  };

  const handlePlay = async () => {
    stopAudio();
    stopRef.current = false;

    const els = getPraiseElements();
    const lines = els
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length >= 4)
      .slice(0, 60);

    if (lines.length === 0) return;

    setAudioState('loading');

    const BATCH = 12;
    try {
      for (let i = 0; i < lines.length; i += BATCH) {
        if (stopRef.current) break;
        const batchText = lines.slice(i, i + BATCH).join('. ');
        const res = await fetch('/api/praises/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: batchText, language }),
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
      // ignore
    } finally {
      if (!stopRef.current) setAudioState('idle');
    }
  };

  if (!isPraisesPage || !mountNode) return null;

  return createPortal(
    <div className="mb-5 flex flex-wrap items-center gap-2">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          disabled={translating}
          onClick={() => applyLanguage(l)}
          className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
            language === l
              ? 'bg-[#06295c] text-white border border-blue-700'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
          }`}
        >
          {l}
        </button>
      ))}

      <span className="inline-flex items-center gap-2 rounded-full bg-[#06295c] text-white px-3 py-1.5 shadow-sm border border-blue-800 ml-1">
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
      </span>

      {translating && (
        <span className="text-xs font-bold text-amber-300 animate-pulse ml-2">
          Translating to {language}...
        </span>
      )}
    </div>,
    mountNode
  );
}
