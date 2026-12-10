'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getStoryScene } from '@/lib/kidsStoryArt';
import StoryColourCanvas from './StoryColourCanvas';
import KidsPuzzleGames, { DbKidsItem } from './KidsPuzzleGames';
import KidsStoryColourGallery from './KidsStoryColourGallery';

const KIDS_LANGS = [
  { key: 'English', label: 'English' },
  { key: 'Tamil', label: 'தமிழ் (Tamil)' },
  { key: 'Malayalam', label: 'മലയാളം (Malayalam)' },
  { key: 'Telugu', label: 'తెలుగు (Telugu)' },
  { key: 'Hindi', label: 'हिन्दी (Hindi)' },
] as const;

type TabKey = 'stories' | 'songs' | 'verses' | 'quiz' | 'puzzles' | 'colour';

export default function KidsZoneClient({ initialTab = 'stories' }: { initialTab?: string }) {
  const validTabs: TabKey[] = ['stories', 'songs', 'verses', 'quiz', 'puzzles', 'colour'];
  const [tab, setTab] = useState<TabKey>(
    validTabs.includes(initialTab as TabKey) ? (initialTab as TabKey) : 'stories'
  );
  const [language, setLanguage] = useState<string>('English');
  const [dbItems, setDbItems] = useState<DbKidsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stars, setStars] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [openStory, setOpenStory] = useState<DbKidsItem | null>(null);
  const [translatedCache, setTranslatedCache] = useState<Record<string, Record<string, string>>>({});
  const [translating, setTranslating] = useState(false);
  const cacheRef = useRef<Record<string, Record<string, string>>>({});

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('christ_kids_lang');
      if (savedLang && KIDS_LANGS.some((l) => l.key === savedLang)) {
        setLanguage(savedLang);
      }
      const savedCache = localStorage.getItem('christ_kids_tr_cache');
      if (savedCache) {
        const parsed = JSON.parse(savedCache);
        cacheRef.current = parsed;
        setTranslatedCache(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (validTabs.includes(initialTab as TabKey)) {
      setTab(initialTab as TabKey);
    }
  }, [initialTab]);

  useEffect(() => {
    fetch('/api/kids', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data?.items)) setDbItems(data.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const changeLanguage = (nextLang: string) => {
    setLanguage(nextLang);
    try {
      localStorage.setItem('christ_kids_lang', nextLang);
    } catch {
      // ignore
    }
  };

  const translateTexts = useCallback(
    async (texts: string[]): Promise<string[]> => {
      if (language === 'English' || texts.length === 0) return texts;

      const langBucket = cacheRef.current[language] || {};
      const missing: string[] = [];
      for (const t of texts) {
        if (t.trim() && !langBucket[t] && !missing.includes(t)) {
          missing.push(t);
        }
      }

      if (missing.length > 0) {
        for (let i = 0; i < missing.length; i += 40) {
          const chunk = missing.slice(i, i + 40);
          try {
            const res = await fetch('/api/kids/translate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ language, texts: chunk }),
            });
            const data = await res.json();
            if (Array.isArray(data?.translations)) {
              for (let j = 0; j < chunk.length; j++) {
                langBucket[chunk[j]] = data.translations[j] || chunk[j];
              }
            }
          } catch {
            // fallback
          }
        }
        cacheRef.current[language] = langBucket;
        setTranslatedCache({ ...cacheRef.current });
        try {
          localStorage.setItem('christ_kids_tr_cache', JSON.stringify(cacheRef.current));
        } catch {
          // ignore
        }
      }

      return texts.map((t) => langBucket[t] || t);
    },
    [language]
  );

  const byLangMatch = useCallback(
    (type: string) =>
      dbItems.filter(
        (i) =>
          i.type === type &&
          (language === 'English' || i.language === language || i.language === 'English')
      ),
    [dbItems, language]
  );

  const stories = useMemo(() => byLangMatch('STORY'), [byLangMatch]);
  const songs = useMemo(() => byLangMatch('SONG'), [byLangMatch]);
  const verses = useMemo(() => byLangMatch('VERSE'), [byLangMatch]);
  const quizzes = useMemo(() => byLangMatch('QUIZ'), [byLangMatch]);
  const puzzles = useMemo(() => byLangMatch('PUZZLE'), [byLangMatch]);
  const colours = useMemo(() => byLangMatch('COLOUR'), [byLangMatch]);

  useEffect(() => {
    if (language === 'English' || tab === 'puzzles' || tab === 'colour') return;

    const list =
      tab === 'stories'
        ? stories
        : tab === 'songs'
        ? songs
        : tab === 'verses'
        ? verses
        : quizzes;

    const toTranslate: string[] = [];
    for (const item of list) {
      if (item.language !== language) {
        toTranslate.push(item.title);
        if (item.subtitle) toTranslate.push(item.subtitle);
        if (item.type === 'QUIZ') {
          try {
            const opts: string[] = JSON.parse(item.content || '[]');
            toTranslate.push(...opts);
          } catch {
            // ignore
          }
        } else {
          toTranslate.push(item.content);
        }
      }
    }

    if (toTranslate.length === 0) return;

    let cancelled = false;
    setTranslating(true);
    translateTexts(toTranslate).finally(() => {
      if (!cancelled) setTranslating(false);
    });
    return () => {
      cancelled = true;
    };
  }, [language, tab, stories, songs, verses, quizzes, translateTexts]);

  const tr = (text: string | null | undefined, itemLang?: string) => {
    if (!text) return '';
    if (language === 'English' || itemLang === language) return text;
    return translatedCache[language]?.[text] || text;
  };

  const filterSearch = (list: DbKidsItem[]) => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        (i.subtitle || '').toLowerCase().includes(q) ||
        i.content.toLowerCase().includes(q) ||
        tr(i.title, i.language).toLowerCase().includes(q)
    );
  };

  const toggleStar = (id: number) => {
    setStars((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const recordQuizAttempt = (q: DbKidsItem, idx: number, selectedText: string) => {
    setAnswers((prev) => ({ ...prev, [q.id]: idx }));
    fetch('/api/kids/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quizId: q.id,
        quizTitle: q.title,
        category: 'QUIZ',
        language,
        selectedAnswer: selectedText,
        isCorrect: q.answerIndex === idx,
      }),
    }).catch(() => {});
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const codeMap: Record<string, string> = {
      Tamil: 'ta-IN',
      Malayalam: 'ml-IN',
      Telugu: 'te-IN',
      Hindi: 'hi-IN',
      English: 'en-US',
    };
    u.lang = codeMap[language] || 'en-US';
    window.speechSynthesis.speak(u);
  };

  const score = quizzes.reduce(
    (acc, q) => (answers[q.id] === q.answerIndex ? acc + 1 : acc),
    0
  );

  const getStoryMeta = (s: DbKidsItem, fallbackIdx: number) => {
    let sceneId = (fallbackIdx % 50) + 1;
    let imageUrl: string | null = null;
    try {
      if (s.extra) {
        const parsed = JSON.parse(s.extra);
        if (parsed.sceneId) sceneId = Number(parsed.sceneId);
        if (parsed.imageUrl) imageUrl = String(parsed.imageUrl);
      }
    } catch {
      // ignore
    }
    return { scene: getStoryScene(sceneId), imageUrl };
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#06295c] via-blue-800 to-indigo-800 rounded-3xl p-7 md:p-8 text-white shadow-md">
        <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-[#06295c] text-xs font-extrabold uppercase mb-3">
          Christ Kids Zone • 5 Languages
        </span>
        <h1 className="text-3xl font-extrabold">Welcome to Christ Kids!</h1>
        <p className="text-sm text-blue-100 mt-1">
          Bible Stories, Kids Songs, Memory Verses, Bible Quiz, Puzzle Games &amp; Colouring Pages in Tamil, English, Malayalam, Telugu &amp; Hindi.
        </p>

        <div className="flex flex-wrap gap-2 mt-5">
          {[
            ['stories', `📖 Bible Stories (${stories.length})`],
            ['songs', `🎵 Kids Songs (${songs.length})`],
            ['verses', `⭐ Memory Verses (${verses.length})`],
            ['quiz', `🎮 Bible Quiz (${quizzes.length})`],
            ['puzzles', `🧩 Puzzle Games (${puzzles.length})`],
            ['colour', `🎨 Colouring Pages (${colours.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key as TabKey)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === key ? 'bg-amber-400 text-[#06295c]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-white/15">
          <div className="flex flex-wrap items-center gap-2">
            {KIDS_LANGS.map((l) => (
              <button
                key={l.key}
                type="button"
                onClick={() => changeLanguage(l.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  language === l.key
                    ? 'bg-white text-[#06295c] shadow'
                    : 'bg-white/10 text-blue-100 hover:bg-white/20'
                }`}
              >
                {l.label}
              </button>
            ))}
            {translating && (
              <span className="text-xs font-bold text-amber-300 animate-pulse ml-2">
                Translating to {language}...
              </span>
            )}
          </div>

          {tab !== 'puzzles' && tab !== 'colour' && (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, verse, keyword..."
              className="px-3.5 py-1.5 rounded-xl bg-white/15 text-white placeholder:text-blue-200 border border-white/20 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          )}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
          Loading Christ Kids content...
        </div>
      ) : (
        <>
          {tab === 'stories' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filterSearch(stories).map((s, idx) => {
                const { scene, imageUrl } = getStoryMeta(s, idx);
                const fullText = tr(s.content, s.language);
                const titleText = tr(s.title, s.language);
                return (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 hover:shadow-md transition"
                  >
                    <div
                      onClick={() => setOpenStory(s)}
                      className="cursor-pointer"
                    >
                      <StoryColourCanvas
                        scene={{ ...scene, title: titleText }}
                        imageUrl={imageUrl}
                        compact
                      />
                    </div>
                    <div className="flex items-start justify-between gap-2 pt-1">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                            #{idx + 1} • {language}
                          </span>
                          {s.subtitle && (
                            <span className="text-xs font-bold text-amber-600">
                              {tr(s.subtitle, s.language)}
                            </span>
                          )}
                        </div>
                        <h3
                          onClick={() => setOpenStory(s)}
                          className="text-lg font-extrabold text-[#06295c] cursor-pointer hover:underline"
                        >
                          {titleText}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStar(s.id)}
                        className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                          stars.includes(s.id)
                            ? 'bg-amber-400 text-[#06295c]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {stars.includes(s.id) ? '★ Starred' : '☆ Star'}
                      </button>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed line-clamp-3 whitespace-pre-line">
                      {fullText}
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpenStory(s)}
                      className="px-4 py-2 rounded-xl bg-[#06295c] text-white text-xs font-bold hover:bg-blue-900 transition"
                    >
                      📖 Read Full Story &rarr;
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'songs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filterSearch(songs).map((song, idx) => (
                <div
                  key={song.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold mb-1">
                        #{idx + 1} • {language}
                      </span>
                      <h3 className="text-lg font-extrabold text-[#06295c]">
                        {tr(song.title, song.language)}
                      </h3>
                      {song.subtitle && (
                        <p className="text-xs text-slate-500">{tr(song.subtitle, song.language)}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStar(song.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        stars.includes(song.id)
                          ? 'bg-amber-400 text-[#06295c]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {stars.includes(song.id) ? '★ Favorite' : '☆ Save'}
                    </button>
                  </div>
                  <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-4 rounded-xl">
                    {tr(song.content, song.language)}
                  </pre>
                </div>
              ))}
            </div>
          )}

          {tab === 'verses' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filterSearch(verses).map((v, idx) => (
                <div
                  key={v.id}
                  className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-sm space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100">
                      #{idx + 1} • {language} • {tr(v.subtitle || 'Memory Verse', v.language)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleStar(v.id)}
                      className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/20 hover:bg-white/30"
                    >
                      {stars.includes(v.id) ? '★ Memorized' : '☆ Mark'}
                    </button>
                  </div>
                  <p className="text-lg font-bold leading-snug">
                    &ldquo;{tr(v.content, v.language)}&rdquo;
                  </p>
                  <div className="text-sm font-extrabold text-amber-200">
                    — {tr(v.title, v.language)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'quiz' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center justify-between">
                <span className="font-bold text-[#06295c]">Bible Quiz Score ({language})</span>
                <span className="px-4 py-1.5 rounded-full bg-purple-100 text-purple-800 font-extrabold text-sm">
                  {score} / {quizzes.length} Correct
                </span>
              </div>

              {filterSearch(quizzes).map((q, qIdx) => {
                let options: string[] = [];
                try {
                  options = JSON.parse(q.content || '[]');
                } catch {
                  options = [];
                }
                const picked = answers[q.id];
                return (
                  <div
                    key={q.id}
                    className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">
                        Q{qIdx + 1} • {language}
                      </span>
                      {q.subtitle && (
                        <span className="text-xs font-bold text-slate-400">
                          {tr(q.subtitle, q.language)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-[#06295c]">
                      {tr(q.title, q.language)}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {options.map((opt, idx) => {
                        const isPicked = picked === idx;
                        const isCorrect = q.answerIndex === idx;
                        let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-blue-50';
                        if (picked !== undefined) {
                          if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                          else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => recordQuizAttempt(q, idx, opt)}
                            className={`text-left px-4 py-2.5 rounded-xl border text-sm transition ${cls}`}
                          >
                            {tr(opt, q.language)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'puzzles' && (
            <KidsPuzzleGames
              language={language}
              translateTexts={translateTexts}
              dbPuzzles={puzzles}
            />
          )}

          {tab === 'colour' && (
            <KidsStoryColourGallery
              dbColours={colours}
              language={language}
              translateTexts={translateTexts}
            />
          )}
        </>
      )}

      {/* Full Story Reader Modal */}
      {openStory && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
          onClick={() => setOpenStory(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  {language} • {tr(openStory.subtitle || 'Bible Story', openStory.language)}
                </span>
                <h2 className="text-2xl font-extrabold text-[#06295c] mt-2">
                  {tr(openStory.title, openStory.language)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpenStory(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200"
              >
                ✕ Close
              </button>
            </div>

            {(() => {
              const { scene, imageUrl } = getStoryMeta(openStory, 0);
              return (
                <StoryColourCanvas
                  scene={{ ...scene, title: tr(openStory.title, openStory.language) }}
                  imageUrl={imageUrl}
                />
              );
            })()}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `${tr(openStory.title, openStory.language)}. ${tr(openStory.content, openStory.language)}`
                  )
                }
                className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold"
              >
                🔊 Listen to Story
              </button>
            </div>

            <div className="text-base text-slate-800 leading-relaxed whitespace-pre-line bg-slate-50 p-5 rounded-2xl border border-slate-200">
              {tr(openStory.content, openStory.language)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
