'use client';

import { useEffect, useState } from 'react';

interface KidsItem {
  id: number;
  type: 'STORY' | 'SONG' | 'VERSE' | 'QUIZ';
  title: string;
  subtitle?: string | null;
  content: string;
  answerIndex?: number | null;
}

export default function KidsZoneClient({ initialTab = 'stories' }: { initialTab?: string }) {
  const [tab, setTab] = useState<'stories' | 'songs' | 'verses' | 'quiz'>(
    (['stories', 'songs', 'verses', 'quiz'].includes(initialTab) ? initialTab : 'stories') as any
  );
  const [items, setItems] = useState<KidsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [stars, setStars] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    if (['stories', 'songs', 'verses', 'quiz'].includes(initialTab)) {
      setTab(initialTab as any);
    }
  }, [initialTab]);

  useEffect(() => {
    fetch('/api/kids', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data?.items)) setItems(data.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stories = items.filter((i) => i.type === 'STORY');
  const songs = items.filter((i) => i.type === 'SONG');
  const verses = items.filter((i) => i.type === 'VERSE');
  const quizzes = items.filter((i) => i.type === 'QUIZ');

  const toggleStar = (id: number) => {
    setStars((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const score = quizzes.reduce(
    (acc, q) => (answers[q.id] === q.answerIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#06295c] via-blue-800 to-indigo-800 rounded-3xl p-8 text-white shadow-md">
        <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-[#06295c] text-xs font-extrabold uppercase mb-3">
          Christ Kids Zone
        </span>
        <h1 className="text-3xl font-extrabold">Welcome to Christ Kids!</h1>
        <p className="text-sm text-blue-100 mt-1">
          Bible Stories, Sunday School Worship Songs, Memory Verses, and Fun Bible Quizzes.
        </p>

        <div className="flex flex-wrap gap-2 mt-6">
          {[
            ['stories', '📖 Bible Stories'],
            ['songs', '🎵 Kids Songs'],
            ['verses', '⭐ Memory Verses'],
            ['quiz', '🎮 Bible Quiz'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === key ? 'bg-amber-400 text-[#06295c]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
          Loading Christ Kids content...
        </div>
      ) : (
        <>
          {tab === 'stories' && (
            stories.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
                No Bible stories added yet. Add stories from Admin Dashboard &rarr; Christ Kids!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {stories.map((s) => (
                  <div key={s.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-[#06295c]">{s.title}</h2>
                      {s.subtitle && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">
                          {s.subtitle}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{s.content}</p>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'songs' && (
            songs.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
                No kids songs added yet. Add songs from Admin Dashboard &rarr; Christ Kids!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {songs.map((song) => (
                  <div key={song.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
                    <h2 className="text-lg font-extrabold text-[#06295c]">🎵 {song.title}</h2>
                    <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">
                      {song.content}
                    </pre>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'verses' && (
            verses.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
                No memory verses added yet. Add verses from Admin Dashboard &rarr; Christ Kids!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {verses.map((v) => {
                  const gotStar = stars.includes(v.id);
                  return (
                    <div key={v.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
                      <div>
                        <div className="text-xs font-extrabold text-amber-600 uppercase">{v.title}</div>
                        <p className="text-base font-bold text-[#06295c] mt-1">&ldquo;{v.content}&rdquo;</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStar(v.id)}
                        className={`self-start px-4 py-2 rounded-xl text-xs font-bold transition ${
                          gotStar ? 'bg-amber-400 text-[#06295c]' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {gotStar ? '⭐ Memorized!' : 'Mark as Memorized'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {tab === 'quiz' && (
            quizzes.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
                No quiz questions added yet. Add questions from Admin Dashboard &rarr; Christ Kids!
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-[#06295c]">Kids Bible Quiz</h2>
                  <span className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                    Score: {score} / {quizzes.length}
                  </span>
                </div>
                <div className="space-y-5">
                  {quizzes.map((item, qIdx) => {
                    let options: string[] = [];
                    try { options = JSON.parse(item.content); } catch {}
                    return (
                      <div key={item.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="font-bold text-sm text-[#06295c]">
                          {qIdx + 1}. {item.title}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {options.map((opt, oIdx) => {
                            const picked = answers[item.id] === oIdx;
                            const isCorrect = item.answerIndex === oIdx;
                            let cls = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100';
                            if (answers[item.id] !== undefined) {
                              if (isCorrect) cls = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                              else if (picked) cls = 'bg-rose-100 border-rose-400 text-rose-900';
                            }
                            return (
                              <button
                                key={`${item.id}-${oIdx}`}
                                type="button"
                                onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: oIdx }))}
                                className={`text-left px-3.5 py-2 rounded-lg border text-xs transition ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
