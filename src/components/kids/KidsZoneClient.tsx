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

const UI_TEXT: Record<
  string,
  {
    welcome: string;
    subtitle: string;
    stories: string;
    songs: string;
    verses: string;
    puzzles: string;
    colour: string;
    readFull: string;
    listen: string;
    backToStories: string;
    prevStory: string;
    nextStory: string;
  }
> = {
  English: {
    welcome: 'Welcome to Christ Kids!',
    subtitle: 'Bible Stories, Kids Songs, Memory Verses, Puzzle Games & Colouring Pages.',
    stories: '📖 Bible Stories',
    songs: '🎵 Kids Songs',
    verses: '⭐ Memory Verses',
    puzzles: '🧩 Puzzle Games',
    colour: '🎨 Colouring Pages',
    readFull: '📖 Read Full Story →',
    listen: '🔊 Listen to Story',
    backToStories: '← Back to Stories',
    prevStory: '← Previous Story',
    nextStory: 'Next Story →',
  },
  Tamil: {
    welcome: 'கிறிஸ்து குட்டீஸ் உலகிற்கு வரவேற்கிறோம்!',
    subtitle: 'பைபிள் கதைகள், பாடல்கள், மனப்பாட வசனங்கள், புதிர்கள் மற்றும் கலரிங் படங்கள்.',
    stories: '📖 பைபிள் கதைகள்',
    songs: '🎵 சிறுவர் பாடல்கள்',
    verses: '⭐ மனப்பாட வசனங்கள்',
    puzzles: '🧩 புதிர் விளையாட்டுகள்',
    colour: '🎨 கலரிங் படங்கள்',
    readFull: '📖 முழு கதையைப் படிக்கவும் →',
    listen: '🔊 கதையைக் கேட்கவும்',
    backToStories: '← கதைகளுக்குத் திரும்பு',
    prevStory: '← முந்தைய கதை',
    nextStory: 'அடுத்த கதை →',
  },
  Malayalam: {
    welcome: 'ക്രൈസ്റ്റ് കിഡ്‌സ് സോണിലേക്ക് സ്വാഗതം!',
    subtitle: 'ബൈബിൾ കഥകൾ, കുട്ടികളുടെ പാട്ടുകൾ, മനഃപാഠ വാക്യങ്ങൾ, പസിലുകൾ, കളറിംഗ് പേജുകൾ.',
    stories: '📖 ബൈബിൾ കഥകൾ',
    songs: '🎵 കുട്ടികളുടെ പാട്ടുകൾ',
    verses: '⭐ മനഃപാഠ വാക്യങ്ങൾ',
    puzzles: '🧩 പസിൽ ഗെയിമുകൾ',
    colour: '🎨 കളറിംഗ് പേജുകൾ',
    readFull: '📖 മുഴുവൻ കഥ വായിക്കുക →',
    listen: '🔊 കഥ കേൾക്കുക',
    backToStories: '← കഥകളിലേക്ക് മടങ്ങുക',
    prevStory: '← മുൻ കഥ',
    nextStory: 'അടുത്ത കഥ →',
  },
  Telugu: {
    welcome: 'క్రైస్ట్ కిడ్స్ జోన్‌కు స్వాగతం!',
    subtitle: 'బైబిల్ కథలు, పిల్లల పాటలు, కంఠస్థ వాక్యాలు, పజిల్స్ మరియు కలరింగ్ పేజీలు.',
    stories: '📖 బైబిల్ కథలు',
    songs: '🎵 పిల్లల పాటలు',
    verses: '⭐ కంఠస్థ వాక్యాలు',
    puzzles: '🧩 పజిల్ గేమ్స్',
    colour: '🎨 కలరింగ్ పేజీలు',
    readFull: '📖 పూర్తి కథ చదవండి →',
    listen: '🔊 కథ వినండి',
    backToStories: '← కథలకు తిరిగి వెళ్ళండి',
    prevStory: '← మునుపటి కథ',
    nextStory: 'తదుపరి కథ →',
  },
  Hindi: {
    welcome: 'क्राइस्ट किड्स ज़ोन में आपका स्वागत है!',
    subtitle: 'बाइबिल कहानियाँ, बच्चों के गीत, याद करने वाले वचन, पहेलियाँ और कलरिंग पेज।',
    stories: '📖 बाइबिल कहानियाँ',
    songs: '🎵 बच्चों के गीत',
    verses: '⭐ याद करने वाले वचन',
    puzzles: '🧩 पहेली खेल',
    colour: '🎨 कलरिंग पेज',
    readFull: '📖 पूरी कहानी पढ़ें →',
    listen: '🔊 कहानी सुनें',
    backToStories: '← कहानियों पर वापस जाएँ',
    prevStory: '← पिछली कहानी',
    nextStory: 'अगली कहानी →',
  },
};

type TabKey = 'stories' | 'songs' | 'verses' | 'puzzles' | 'colour';
const PAGE_SIZE = 10;

export default function KidsZoneClient({ initialTab = 'stories' }: { initialTab?: string }) {
  const validTabs: TabKey[] = ['stories', 'songs', 'verses', 'puzzles', 'colour'];
  const [tab, setTab] = useState<TabKey>(
    validTabs.includes(initialTab as TabKey) ? (initialTab as TabKey) : 'stories'
  );
  const [page, setPage] = useState(1);
  const [language, setLanguage] = useState<string>('English');
  const [dbItems, setDbItems] = useState<DbKidsItem[]>([]);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stars, setStars] = useState<number[]>([]);
  const [openStoryId, setOpenStoryId] = useState<number | null>(null);
  const [translatedCache, setTranslatedCache] = useState<Record<string, Record<string, string>>>({});
  const [translating, setTranslating] = useState(false);
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [playingStoryId, setPlayingStoryId] = useState<number | null>(null);
  const cacheRef = useRef<Record<string, Record<string, string>>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioStopRef = useRef(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang') || params.get('language');
      const savedLang = localStorage.getItem('christ_kids_lang');
      if (urlLang && KIDS_LANGS.some((l) => l.key.toLowerCase() === urlLang.toLowerCase())) {
        const matched = KIDS_LANGS.find((l) => l.key.toLowerCase() === urlLang.toLowerCase())!;
        setLanguage(matched.key);
        localStorage.setItem('christ_kids_lang', matched.key);
      } else if (savedLang && KIDS_LANGS.some((l) => l.key === savedLang)) {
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
      setPage(1);
    }
  }, [initialTab]);

  useEffect(() => {
    Promise.all([
      fetch('/api/kids', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { items: [] })),
      fetch('/api/admin/visibility', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { hidden: {} })),
    ])
      .then(([data, vis]) => {
        if (Array.isArray(data?.items)) setDbItems(data.items);
        if (vis?.hidden) setHidden(vis.hidden);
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
        const cached = langBucket[t];
        if (t.trim() && (!cached || cached.trim() === t.trim()) && !missing.includes(t)) {
          missing.push(t);
        }
      }

      if (missing.length > 0) {
        for (let i = 0; i < missing.length; i += 16) {
          const chunk = missing.slice(i, i + 16);
          try {
            const res = await fetch('/api/kids/translate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ language, texts: chunk }),
            });
            const data = await res.json();
            if (Array.isArray(data?.translations)) {
              for (let j = 0; j < chunk.length; j++) {
                const trVal = data.translations[j];
                if (trVal && trVal.trim() && trVal.trim() !== chunk[j].trim()) {
                  langBucket[chunk[j]] = trVal;
                }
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
          !hidden[`kids_item_${i.id}`] &&
          (language === 'English' || i.language === language || i.language === 'English')
      ),
    [dbItems, hidden, language]
  );

  const stories = useMemo(() => byLangMatch('STORY'), [byLangMatch]);
  const songs = useMemo(() => byLangMatch('SONG'), [byLangMatch]);
  const verses = useMemo(() => byLangMatch('VERSE'), [byLangMatch]);
  const puzzles = useMemo(() => byLangMatch('PUZZLE'), [byLangMatch]);
  const colours = useMemo(() => byLangMatch('COLOUR'), [byLangMatch]);

  const tr = useCallback(
    (text: string | null | undefined, itemLang?: string) => {
      if (!text) return '';
      if (language === 'English' || itemLang === language) return text;
      return translatedCache[language]?.[text] || text;
    },
    [language, translatedCache]
  );

  const filterSearch = useCallback(
    (list: DbKidsItem[]) => {
      const q = search.trim().toLowerCase();
      if (!q) return list;
      return list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.subtitle || '').toLowerCase().includes(q) ||
          i.content.toLowerCase().includes(q) ||
          tr(i.title, i.language).toLowerCase().includes(q)
      );
    },
    [search, tr]
  );

  const activeList = useMemo(() => {
    const raw =
      tab === 'stories'
        ? stories
        : tab === 'songs'
        ? songs
        : tab === 'verses'
        ? verses
        : [];
    return filterSearch(raw);
  }, [tab, stories, songs, verses, filterSearch]);

  const totalPages = Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedList = useMemo(
    () => activeList.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [activeList, currentPage]
  );

  // Translate currently visible 10 items + currently open full story
  useEffect(() => {
    if (language === 'English' || tab === 'puzzles' || tab === 'colour') return;

    const toTranslate: string[] = [];
    for (const item of pagedList) {
      if (item.language !== language) {
        toTranslate.push(item.title);
        if (item.subtitle) toTranslate.push(item.subtitle);
        toTranslate.push(item.content);
      }
    }

    if (openStoryId !== null) {
      const activeStory = stories.find((s) => s.id === openStoryId);
      if (activeStory && activeStory.language !== language) {
        toTranslate.push(activeStory.title);
        if (activeStory.subtitle) toTranslate.push(activeStory.subtitle);
        toTranslate.push(activeStory.content);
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
  }, [language, tab, currentPage, pagedList, openStoryId, stories, translateTexts]);

  const toggleStar = (id: number) => {
    setStars((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const stopAudio = useCallback(() => {
    audioStopRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioState('idle');
    setPlayingStoryId(null);
  }, []);

  const speakText = async (text: string, storyId?: number) => {
    stopAudio();
    audioStopRef.current = false;
    if (storyId !== undefined) setPlayingStoryId(storyId);
    setAudioState('loading');

    try {
      const res = await fetch('/api/kids/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language }),
      });
      const data = await res.json();
      const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks : [];

      if (chunks.length > 0 && !audioStopRef.current) {
        setAudioState('playing');
        for (const src of chunks) {
          if (audioStopRef.current) break;
          await new Promise<void>((resolve) => {
            const audio = new Audio(src);
            audioRef.current = audio;
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
        if (!audioStopRef.current) {
          setAudioState('idle');
          setPlayingStoryId(null);
        }
        return;
      }
    } catch {
      // fall through to browser speechSynthesis
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && !audioStopRef.current) {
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
      u.onend = () => {
        setAudioState('idle');
        setPlayingStoryId(null);
      };
      u.onerror = () => {
        setAudioState('idle');
        setPlayingStoryId(null);
      };
      setAudioState('playing');
      window.speechSynthesis.speak(u);
    } else {
      setAudioState('idle');
      setPlayingStoryId(null);
    }
  };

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

  const ui = UI_TEXT[language] || UI_TEXT.English;

  const openStoryIdx = openStoryId !== null ? stories.findIndex((s) => s.id === openStoryId) : -1;
  const openStory = openStoryIdx >= 0 ? stories[openStoryIdx] : null;

  if (hidden.kids) {
    return (
      <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-sm">
        <p className="text-lg font-extrabold text-[#06295c]">Christ Kids is currently hidden</p>
        <p className="text-sm text-slate-500 mt-1">Please check back later or release it from Admin Dashboard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#06295c] via-blue-800 to-indigo-800 rounded-3xl p-7 md:p-8 text-white shadow-md">
        <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-[#06295c] text-xs font-extrabold uppercase mb-3">
          Christ Kids • {language}
        </span>
        <h1 className="text-3xl font-extrabold">{ui.welcome}</h1>
        <p className="text-sm text-blue-100 mt-1">{ui.subtitle}</p>

        <div className="flex flex-wrap gap-2 mt-5">
          {[
            ['stories', ui.stories],
            ['songs', ui.songs],
            ['verses', ui.verses],
            ['puzzles', ui.puzzles],
            ['colour', ui.colour],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key as TabKey);
                setPage(1);
              }}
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
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, verse, keyword..."
              className="px-3.5 py-1.5 rounded-xl bg-white/15 text-white placeholder:text-blue-200 border border-white/20 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          )}
        </div>
      </div>

      {loading ? (
        <div className="bg-white text-slate-700 rounded-2xl p-10 text-center text-sm border border-slate-200">
          Loading Christ Kids content...
        </div>
      ) : (
        <>
          {tab !== 'puzzles' && tab !== 'colour' && totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-slate-800 shadow-sm">
              <span className="text-xs font-bold text-slate-500">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      currentPage === p
                        ? 'bg-[#06295c] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'stories' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pagedList.map((s, idx) => {
                const absIdx = (currentPage - 1) * PAGE_SIZE + idx;
                const { scene, imageUrl } = getStoryMeta(s, absIdx);
                const fullText = tr(s.content, s.language);
                const titleText = tr(s.title, s.language);
                return (
                  <div
                    key={s.id}
                    onClick={() => setOpenStoryId(s.id)}
                    className="bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 hover:border-amber-400 hover:shadow-md transition cursor-pointer"
                  >
                    <StoryColourCanvas
                      scene={{ ...scene, title: titleText }}
                      imageUrl={imageUrl}
                      compact
                    />
                    <div className="flex items-start justify-between gap-2 pt-1">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#06295c] text-[11px] font-bold">
                            {language}
                          </span>
                          {s.subtitle && (
                            <span className="text-xs font-bold text-amber-600">
                              {tr(s.subtitle, s.language)}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-extrabold text-[#06295c] hover:text-blue-700">
                          {titleText}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStar(s.id);
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                          stars.includes(s.id)
                            ? 'bg-amber-400 text-[#06295c]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {stars.includes(s.id) ? '★ Starred' : '☆ Star'}
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 whitespace-pre-line">
                      {fullText}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="inline-block px-4 py-2 rounded-xl bg-[#06295c] text-white text-xs font-extrabold hover:bg-blue-900 transition">
                        {ui.readFull}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(`${titleText}. ${fullText}`, s.id);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                          playingStoryId === s.id && audioState !== 'idle'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-amber-400 text-[#06295c] hover:bg-amber-300'
                        }`}
                      >
                        {playingStoryId === s.id && audioState === 'loading'
                          ? '⏳ Loading...'
                          : playingStoryId === s.id && audioState === 'playing'
                          ? '🔊 Playing...'
                          : '▶️ Play'}
                      </button>
                      <button
                        type="button"
                        disabled={audioState === 'idle'}
                        onClick={(e) => {
                          e.stopPropagation();
                          stopAudio();
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                          playingStoryId === s.id && audioState !== 'idle'
                            ? 'bg-rose-500 text-white hover:bg-rose-600'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        ⏹️ Stop
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'songs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pagedList.map((song, idx) => {
                const absIdx = (currentPage - 1) * PAGE_SIZE + idx;
                return (
                  <div
                    key={song.id}
                    className="bg-white text-slate-900 rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold mb-1">
                          #{absIdx + 1} • {language}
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
                    <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                      {tr(song.content, song.language)}
                    </pre>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'verses' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pagedList.map((v, idx) => {
                const absIdx = (currentPage - 1) * PAGE_SIZE + idx;
                return (
                  <div
                    key={v.id}
                    className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-sm space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100">
                        #{absIdx + 1} • {language} • {tr(v.subtitle || 'Memory Verse', v.language)}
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

      {/* Full-Screen Clean White Story Book Page */}
      {openStory && (
        <div className="fixed inset-0 z-50 bg-white text-slate-900 overflow-y-auto">
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 py-3.5">
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setOpenStoryId(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#06295c] text-xs font-extrabold transition"
              >
                {ui.backToStories}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {KIDS_LANGS.map((l) => (
                  <button
                    key={l.key}
                    type="button"
                    onClick={() => changeLanguage(l.key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      language === l.key
                        ? 'bg-[#06295c] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {l.key}
                  </button>
                ))}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${tr(openStory.title, openStory.language)}. ${tr(openStory.content, openStory.language)}`,
                        openStory.id
                      )
                    }
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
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
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                      audioState !== 'idle'
                        ? 'bg-rose-500 text-white hover:bg-rose-600'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    ⏹️ Stop
                  </button>
                </div>
              </div>
            </div>
          </div>

          <article className="max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-6">
            {(() => {
              const { scene, imageUrl } = getStoryMeta(openStory, openStoryIdx);
              const titleText = tr(openStory.title, openStory.language);
              const fullText = tr(openStory.content, openStory.language);
              return (
                <>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-[#06295c] text-xs font-extrabold">
                        {language}
                      </span>
                      {openStory.subtitle && (
                        <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-extrabold">
                          {tr(openStory.subtitle, openStory.language)}
                        </span>
                      )}
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#06295c] leading-tight">
                      {titleText}
                    </h1>
                  </div>

                  <StoryColourCanvas
                    scene={{ ...scene, title: titleText }}
                    imageUrl={imageUrl}
                    hero
                  />

                  <div className="bg-slate-50/60 border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-5 text-slate-800 text-base sm:text-lg leading-relaxed whitespace-pre-line">
                    {fullText}
                  </div>
                </>
              );
            })()}

            <div className="flex items-center justify-between pt-6 border-t border-slate-200">
              <button
                type="button"
                disabled={openStoryIdx <= 0}
                onClick={() => openStoryIdx > 0 && setOpenStoryId(stories[openStoryIdx - 1].id)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-extrabold text-[#06295c] transition"
              >
                {ui.prevStory}
              </button>
              <button
                type="button"
                disabled={openStoryIdx >= stories.length - 1}
                onClick={() =>
                  openStoryIdx < stories.length - 1 && setOpenStoryId(stories[openStoryIdx + 1].id)
                }
                className="px-4 py-2.5 rounded-xl bg-[#06295c] hover:bg-blue-900 disabled:opacity-40 text-xs font-extrabold text-white transition"
              >
                {ui.nextStory}
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
