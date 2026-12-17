'use client';

import { useEffect, useState } from 'react';
import SongAutoPptBar from '@/components/songs/SongAutoPptBar';

const formatText = (text: string) =>
  text.replace(/<br\s*\/?>/gi, '\n').replace(/\\n/g, '\n');

const LABELS: Record<string, string[]> = {
  Tamil: ['Tamil', 'Tanglish', 'Tamil + Tanglish', 'Tamil + English', 'English'],
  Malayalam: ['Malayalam', 'Manglish', 'Malayalam + Manglish', 'Malayalam + English', 'English'],
  Hindi: ['Hindi', 'Hindish', 'Hindi + Hindish', 'Hindi + English', 'English'],
  Telugu: ['Telugu', 'Telugish', 'Telugu + Telugish', 'Telugu + English', 'English'],
  Kannada: ['Kannada', 'Kannadish', 'Kannada + Kannadish', 'Kannada + English', 'English'],
};

const PRESENTER_THEMES = {
  teal: { label: 'Teal Gold', bg: 'linear-gradient(135deg,#07131c,#0f3340)', text: '#ffffff', accent: '#f5ad42' },
  navy: { label: 'Royal Navy', bg: 'linear-gradient(135deg,#06295c,#0b3d85)', text: '#ffffff', accent: '#f8c146' },
  purple: { label: 'Violet', bg: 'linear-gradient(135deg,#2e1065,#4c1d95)', text: '#ffffff', accent: '#fbbf24' },
  light: { label: 'Clean White', bg: '#ffffff', text: '#0f172a', accent: '#06295c' },
} as const;

type PresenterTheme = keyof typeof PRESENTER_THEMES;

function extractChordLines(rawChords: string): string[] {
  const cleaned = formatText(rawChords || '').trim();
  const lines = cleaned.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const chordLineRe = /^(?:[A-G][#b]?(?:m|maj|min|sus|dim|aug|add)?\d*(?:\/[A-G][#b]?)?(?:\s+|$))+$/;
  const onlyChords = lines.filter(
    (l) => !/^scale:|^tempo:|^intro:/i.test(l) && chordLineRe.test(l)
  );
  return onlyChords.length > 0 ? onlyChords : ['C   G   Am   F', 'F   G   C', 'Am   F   C   G'];
}

function buildChordsForLanguage(rawChords: string, lyricsText: string): string {
  const cleanedLyrics = formatText(lyricsText || '').trim();
  if (!cleanedLyrics) return formatText(rawChords || '').trim();
  const chordLines = extractChordLines(rawChords);
  const headerLines = formatText(rawChords || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^scale:|^tempo:|^intro:/i.test(l));
  const stanzas = cleanedLyrics
    .split(/\n\s*\n+/)
    .map((stanza, sIdx) => {
      const lines = stanza.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      return lines
        .map((line, lIdx) => `${chordLines[(sIdx + lIdx) % chordLines.length]}\n${line}`)
        .join('\n');
    });
  return headerLines.length > 0
    ? `${headerLines.join('\n')}\n\n${stanzas.join('\n\n')}`
    : stanzas.join('\n\n');
}

function splitSlides(text: string): string[] {
  const cleaned = formatText(text || '').replace(/\r\n/g, '\n').trim();
  const stanzas = cleaned
    .split(/\n\s*\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return stanzas.length > 0 ? stanzas : [cleaned || 'Worship Lyrics'];
}

export default function SongLyricsViewer({
  lyrics,
  language = 'Tamil',
  chords,
  tamilLyrics,
  tanglishLyrics,
  tamilTanglishLyrics,
  tamilEnglishLyrics,
  englishLyrics,
  pptUrl,
  presenterUrl,
}: {
  lyrics: string;
  language?: string;
  chords?: string | null;
  tamilLyrics?: string | null;
  tanglishLyrics?: string | null;
  tamilTanglishLyrics?: string | null;
  tamilEnglishLyrics?: string | null;
  englishLyrics?: string | null;
  pptUrl?: string | null;
  presenterUrl?: string | null;
}) {
  const lbl = LABELS[language] || LABELS.Tamil;
  const tabs = [
    { label: lbl[0] || 'Primary', text: tamilLyrics },
    { label: lbl[1] || 'Transliteration', text: tanglishLyrics },
    { label: lbl[2] || 'Bilingual', text: tamilTanglishLyrics },
    { label: lbl[3] || 'With English', text: tamilEnglishLyrics },
    { label: lbl[4] || 'English', text: englishLyrics },
  ].filter((t) => t.text && t.text.trim().length > 0) as { label: string; text: string }[];

  const [active, setActive] = useState(0);
  const [presenterOpen, setPresenterOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [theme, setTheme] = useState<PresenterTheme>('teal');
  const [fontScale, setFontScale] = useState<'md' | 'lg' | 'xl'>('lg');
  const [copied, setCopied] = useState(false);
  const [showChords, setShowChords] = useState(false);
  const chordTabs = [
    { key: 'primary', label: lbl[0] || 'Primary', text: tamilLyrics || '' },
    { key: 'translit', label: lbl[1] || 'Transliteration', text: tanglishLyrics || '' },
    { key: 'english', label: lbl[4] || 'English', text: englishLyrics || '' },
  ].filter((t) => t.text.trim().length > 0);
  const [chordLangIdx, setChordLangIdx] = useState(0);
  const activeChordText =
    chords && chordTabs.length > 0
      ? buildChordsForLanguage(chords, chordTabs[chordLangIdx]?.text || '')
      : formatText(chords || '');

  const displayed = showChords && chords ? activeChordText : tabs.length > 0 ? tabs[active]?.text || lyrics : lyrics;
  const slides = splitSlides(displayed);

  const handleCopyLyrics = async () => {
    const clean = formatText(displayed || '').trim();
    if (!clean) return;
    try {
      await navigator.clipboard.writeText(clean);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = clean;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    if (!presenterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        setSlideIdx((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape') {
        setPresenterOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presenterOpen, slides.length]);

  const fontClass =
    fontScale === 'xl'
      ? 'text-3xl sm:text-5xl lg:text-6xl'
      : fontScale === 'md'
      ? 'text-xl sm:text-3xl lg:text-4xl'
      : 'text-2xl sm:text-4xl lg:text-5xl';

  return (
    <div className="space-y-6">
      {(pptUrl || presenterUrl) && (
        <div className="flex flex-wrap gap-3">
          {pptUrl && (
            <a href={pptUrl} download data-keep-dark="true" style={{ backgroundColor: '#06295c', color: '#ffffff' }} className="px-4 py-2 rounded-xl text-xs font-bold hover:brightness-110 transition">
              Download PPT
            </a>
          )}
          {presenterUrl && (
            <a href={presenterUrl} download data-keep-dark="true" style={{ backgroundColor: '#f5ad42', color: '#07131c' }} className="px-4 py-2 rounded-xl text-xs font-bold hover:brightness-110 transition">
              Download Presenter File
            </a>
          )}
        </div>
      )}

      {/* 5 Language Tabs + Inline Presenter Button */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.length > 1 &&
            tabs.map((tab, i) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setShowChords(false);
                  setActive(i);
                }}
                data-keep-dark="true"
                style={
                  !showChords && active === i
                    ? { backgroundColor: '#06295c', color: '#ffffff' }
                    : { backgroundColor: '#e2e8f0', color: '#0f172a' }
                }
                className="px-3.5 py-1.5 rounded-full text-xs font-bold transition hover:brightness-95"
              >
                {tab.label}
              </button>
            ))}
          {chords && chords.trim().length > 0 && (
            <button
              type="button"
              onClick={() => {
                setShowChords((prev) => {
                  const next = !prev;
                  if (next) {
                    setTimeout(() => {
                      document.getElementById('song-chords-section')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }, 60);
                  }
                  return next;
                });
              }}
              data-keep-dark="true"
              style={
                showChords
                  ? { backgroundColor: '#06295c', color: '#ffffff' }
                  : { backgroundColor: '#f5ad42', color: '#07131c' }
              }
              className="px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-sm transition hover:brightness-95"
            >
              Chords
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setSlideIdx(0);
            setPresenterOpen(true);
          }}
          data-keep-dark="true"
          style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
          className="px-4 py-1.5 rounded-full text-xs font-extrabold shadow-sm hover:opacity-90 transition shrink-0"
        >
          ▶ Presenter
        </button>

        <button
          type="button"
          onClick={handleCopyLyrics}
          data-keep-dark="true"
          style={{
            backgroundColor: copied ? '#059669' : '#3d4455',
            color: '#ffffff',
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm hover:brightness-110 transition shrink-0"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span>{copied ? 'Copied!' : 'Copy Lyrics'}</span>
        </button>
      </div>

      {showChords && chords ? (
        <div id="song-chords-section" className="p-5 bg-slate-50 border-l-4 border-[#06295c] rounded-r-xl space-y-4 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold text-[#06295c] uppercase tracking-wider">
              Chords {chordTabs[chordLangIdx]?.label ? `— ${chordTabs[chordLangIdx].label}` : ''}
            </h3>
            {chordTabs.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {chordTabs.map((ct, i) => (
                  <button
                    key={ct.key}
                    type="button"
                    onClick={() => setChordLangIdx(i)}
                    data-keep-dark="true"
                    style={
                      chordLangIdx === i
                        ? { backgroundColor: '#06295c', color: '#ffffff', borderColor: '#06295c' }
                        : { backgroundColor: '#e2e8f0', color: '#0f172a', borderColor: '#94a3b8' }
                    }
                    className="px-3 py-1 rounded-full border text-xs font-bold transition hover:brightness-95"
                  >
                    {ct.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-6 overflow-x-auto">
            {activeChordText.split(/\n\s*\n+/).map((block, bIdx) => {
              const rawLines = block.split(/\r?\n/).filter((l) => l.trim().length > 0);
              const metaLines = rawLines.filter((l) => /^scale:|^tempo:|^intro:/i.test(l.trim()));
              const bodyLines = rawLines.filter((l) => !/^scale:|^tempo:|^intro:/i.test(l.trim()));
              const isChordLine = (s: string) =>
                /^(?:[A-G][#b]?(?:m|maj|min|sus|dim|aug|add)?\d*(?:\/[A-G][#b]?)?(?:\s+|$))+$/.test(
                  s.trim()
                );

              const pairs: { chord?: string; lyric?: string }[] = [];
              for (let i = 0; i < bodyLines.length; i++) {
                const cur = bodyLines[i];
                const nxt = bodyLines[i + 1];
                if (isChordLine(cur) && nxt && !isChordLine(nxt)) {
                  pairs.push({ chord: cur, lyric: nxt });
                  i++;
                } else if (isChordLine(cur)) {
                  pairs.push({ chord: cur });
                } else {
                  pairs.push({ lyric: cur });
                }
              }

              return (
                <div key={bIdx} className="space-y-3">
                  {metaLines.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {metaLines.map((m, mIdx) => (
                        <span
                          key={mIdx}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#06295c]"
                        >
                          {m.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                  {pairs.map((pair, pIdx) => (
                    <div key={pIdx} className="leading-none">
                      {pair.chord && (
                        <div className="font-mono text-[13px] font-extrabold text-amber-700 leading-[1.15] whitespace-pre m-0 p-0">
                          {pair.chord}
                        </div>
                      )}
                      {pair.lyric && (
                        <div className="font-mono text-[15px] font-medium text-slate-900 leading-[1.3] whitespace-pre m-0 p-0">
                          {pair.lyric}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Lyrics</h3>
          <div className="text-slate-800 whitespace-pre-wrap leading-relaxed text-base">
            {formatText(displayed)}
          </div>
        </div>
      )}

      {/* Real .pptx Auto-Download Bar below Lyrics */}
      <SongAutoPptBar
        title={formatText(displayed).split('\n')[0]}
        lyrics={displayed}
        label={tabs[active]?.label || language}
      />

      {/* Fullscreen Live Presenter Modal */}
      {presenterOpen ? (
        <div
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center p-8 text-center"
          style={{
            background: PRESENTER_THEMES[theme].bg,
            color: PRESENTER_THEMES[theme].text,
          }}
        >
          <div className="absolute top-5 left-6 text-xs font-bold opacity-80">
            {tabs[active]?.label || language} · Slide {slideIdx + 1} / {slides.length}
          </div>

          <div className="absolute top-5 right-6 flex flex-wrap items-center gap-2">
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as PresenterTheme)}
              style={{ backgroundColor: '#ffffff', color: '#0f172a', borderColor: '#94a3b8' }}
              className="px-2.5 py-1 rounded-lg border text-xs font-bold shadow-sm cursor-pointer"
            >
              {Object.entries(PRESENTER_THEMES).map(([k, v]) => (
                <option key={k} value={k} style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>
                  {v.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setFontScale('md')} className={`px-2 py-1 rounded text-xs font-bold ${fontScale === 'md' ? 'bg-[#f5ad42] text-[#07131c]' : 'bg-black/30 text-white'}`}>A-</button>
            <button type="button" onClick={() => setFontScale('lg')} className={`px-2 py-1 rounded text-xs font-bold ${fontScale === 'lg' ? 'bg-[#f5ad42] text-[#07131c]' : 'bg-black/30 text-white'}`}>A</button>
            <button type="button" onClick={() => setFontScale('xl')} className={`px-2 py-1 rounded text-xs font-bold ${fontScale === 'xl' ? 'bg-[#f5ad42] text-[#07131c]' : 'bg-black/30 text-white'}`}>A+</button>
            <button type="button" onClick={() => setPresenterOpen(false)} className="px-3 py-1 rounded-lg bg-black/30 text-white text-xs font-bold">✕ Exit</button>
          </div>

          <p className={`${fontClass} font-extrabold leading-relaxed whitespace-pre-line max-w-5xl`}>
            {slides[slideIdx]}
          </p>

          <div className="absolute bottom-6 flex items-center gap-3">
            <button
              type="button"
              disabled={slideIdx <= 0}
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="px-5 py-2 rounded-xl bg-black/30 text-white text-sm font-bold disabled:opacity-40"
            >
              ← Prev
            </button>
            <button
              type="button"
              disabled={slideIdx >= slides.length - 1}
              onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
              style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
              className="px-5 py-2 rounded-xl text-sm font-bold disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
