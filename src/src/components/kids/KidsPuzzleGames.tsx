'use client';

import { useEffect, useState } from 'react';
import { BUILTIN_PUZZLES, ChristianPuzzle, PuzzleCategory } from '@/lib/kidsPuzzles';

interface Props {
  language: string;
  translateTexts: (texts: string[]) => Promise<string[]>;
}

const CAT_LABELS: Array<[string, string]> = [
  ['ALL', 'All 50 Puzzles'],
  ['SCRAMBLE', '🔤 Word Scramble (15)'],
  ['RIDDLE', '🕵️ Bible Riddles (15)'],
  ['VERSE_FILL', '📖 Verse Fill (10)'],
  ['EMOJI_STORY', '🎨 Emoji Stories (10)'],
];

export default function KidsPuzzleGames({ language, translateTexts }: Props) {
  const [cat, setCat] = useState<'ALL' | PuzzleCategory>('ALL');
  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [wrongIds, setWrongIds] = useState<Record<number, boolean>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<number, boolean>>({});
  const [translatedMap, setTranslatedMap] = useState<Record<number, { title: string; prompt: string; hint: string; options?: string[] }>>({});
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('christ_kids_solved_puzzles');
      if (saved) setSolvedIds(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const markSolved = (id: number) => {
    setSolvedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem('christ_kids_solved_puzzles', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filtered = BUILTIN_PUZZLES.filter((p) => cat === 'ALL' || p.category === cat);

  useEffect(() => {
    if (language === 'English' || language === 'All') {
      setTranslatedMap({});
      return;
    }
    let cancelled = false;
    const run = async () => {
      setTranslating(true);
      const list = filtered;
      const flat: string[] = [];
      const meta: Array<{ id: number; optCount: number }> = [];
      for (const p of list) {
        flat.push(p.title, p.prompt, p.hint);
        const opts = p.options || [];
        for (const o of opts) flat.push(o);
        meta.push({ id: p.id, optCount: opts.length });
      }
      const out = await translateTexts(flat);
      if (cancelled) return;
      const next: Record<number, { title: string; prompt: string; hint: string; options?: string[] }> = {};
      let cursor = 0;
      for (const m of meta) {
        const title = out[cursor++] || '';
        const prompt = out[cursor++] || '';
        const hint = out[cursor++] || '';
        const options = m.optCount > 0 ? out.slice(cursor, cursor + m.optCount) : undefined;
        cursor += m.optCount;
        next[m.id] = { title, prompt, hint, options };
      }
      setTranslatedMap(next);
      setTranslating(false);
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [language, cat]);

  const checkScramble = (p: ChristianPuzzle) => {
    const val = (inputs[p.id] || '').trim().toUpperCase();
    if (val === p.answer.toUpperCase()) {
      setWrongIds((prev) => ({ ...prev, [p.id]: false }));
      markSolved(p.id);
    } else {
      setWrongIds((prev) => ({ ...prev, [p.id]: true }));
    }
  };

  const checkOption = (p: ChristianPuzzle, idx: number) => {
    const origOpt = p.options?.[idx] || '';
    if (origOpt === p.answer) {
      setWrongIds((prev) => ({ ...prev, [p.id]: false }));
      markSolved(p.id);
    } else {
      setWrongIds((prev) => ({ ...prev, [p.id]: true }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Christian Puzzle Games
            </span>
            <h2 className="text-xl font-extrabold text-[#06295c]">
              50 Fun Bible Puzzles ({solvedIds.length} / 50 Solved)
            </h2>
          </div>
          {translating && (
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
              Translating to {language}...
            </span>
          )}
        </div>

        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 transition-all"
            style={{ width: `${Math.round((solvedIds.length / 50) * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CAT_LABELS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCat(key as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                cat === key
                  ? 'bg-[#06295c] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((p) => {
          const isSolved = solvedIds.includes(p.id);
          const tr = translatedMap[p.id];
          const title = tr?.title || p.title;
          const prompt = tr?.prompt || p.prompt;
          const hint = tr?.hint || p.hint;
          const options = tr?.options || p.options;

          return (
            <div
              key={p.id}
              className={`rounded-2xl p-5 border shadow-sm transition space-y-3 ${
                isSolved ? 'bg-emerald-50/60 border-emerald-300' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                  Puzzle #{p.id} • {p.reference}
                </span>
                {isSolved && (
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-600 text-white">
                    ✓ Solved
                  </span>
                )}
              </div>

              <h3 className="text-base font-extrabold text-[#06295c]">{title}</h3>
              <p className="text-sm text-slate-700">{prompt}</p>

              {p.category === 'SCRAMBLE' && (
                <div className="space-y-2">
                  <div className="text-lg font-mono font-extrabold tracking-widest text-amber-600 bg-amber-50 px-4 py-2 rounded-xl text-center">
                    {p.scrambled}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputs[p.id] || ''}
                      onChange={(e) => setInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      placeholder="Type unscrambled English word..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm uppercase font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => checkScramble(p)}
                      className="px-4 py-2 rounded-xl bg-[#06295c] text-white text-xs font-bold hover:bg-blue-900"
                    >
                      Check
                    </button>
                  </div>
                </div>
              )}

              {options && (
                <div className="grid grid-cols-2 gap-2">
                  {options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => checkOption(p, idx)}
                      className={`px-3 py-2 rounded-xl border text-left text-xs font-bold transition ${
                        isSolved && p.options?.[idx] === p.answer
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-blue-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {wrongIds[p.id] && !isSolved && (
                <p className="text-xs font-bold text-rose-600">Try again! Tap Hint if you need a clue.</p>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setHintsOpen((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  {hintsOpen[p.id] ? 'Hide Hint' : '💡 Show Hint'}
                </button>
                {hintsOpen[p.id] && (
                  <span className="text-xs text-slate-600 font-medium">Hint: {hint}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
