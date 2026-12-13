'use client';

import { useState } from 'react';
import SongAutoPptBar from '@/components/songs/SongAutoPptBar';

const formatText = (text: string) =>
  text.replace(/<br\s*\/?>/gi, '\n').replace(/\\n/g, '\n');

const LABELS: Record<string, string[]> = {
  Tamil: ['Tamil', 'Tanglish', 'Tamil + Tanglish', 'Tamil + English', 'English'],
  Malayalam: ['Malayalam', 'Manglish', 'Malayalam + Manglish', 'Malayalam + English', 'English'],
  Hindi: ['Hindi', 'Hindish', 'Hindi + Hindish', 'Hindi + English', 'English'],
  Telugu: ['Telugu', 'Telugish', 'Telugu + Telugish', 'Telugu + English', 'English'],
};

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
  const displayed = tabs.length > 0 ? tabs[active]?.text || lyrics : lyrics;

  return (
    <div className="space-y-6">
      {(pptUrl || presenterUrl) && (
        <div className="flex flex-wrap gap-3">
          {pptUrl && (
            <a href={pptUrl} download className="px-4 py-2 rounded-xl bg-[#06295c] text-white text-xs font-bold hover:bg-blue-900">
              Download PPT
            </a>
          )}
          {presenterUrl && (
            <a href={presenterUrl} download className="px-4 py-2 rounded-xl bg-[#f8c146] text-[#06295c] text-xs font-bold hover:bg-amber-400">
              Download Presenter File
            </a>
          )}
        </div>
      )}

      {tabs.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActive(i)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                active === i ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {chords && (
        <div className="p-4 bg-slate-50 border-l-4 border-[#06295c] rounded-r-xl">
          <h3 className="text-xs font-bold text-slate-600 uppercase mb-2">Chords</h3>
          <pre className="font-mono text-sm text-slate-800 whitespace-pre-wrap">{chords}</pre>
        </div>
      )}

      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Lyrics</h3>
        <div className="text-slate-800 whitespace-pre-wrap leading-relaxed text-base">
          {formatText(displayed)}
        </div>
      </div>

      <SongAutoPptBar
        title={formatText(displayed).split('\n')[0]}
        lyrics={displayed}
        label={tabs[active]?.label || language}
      />
    </div>
  );
}
