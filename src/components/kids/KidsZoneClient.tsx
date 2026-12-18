'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { transliterateLyrics } from '@/lib/transliterate';
const ROMAN_LABEL: Record<string, string> = {
  Tamil: 'Tanglish',
  English: 'English',
  Telugu: 'Telugish',
  Malayalam: 'Manglish',
  Hindi: 'Hinglish',
  Kannada: 'Kannadish',
  Bengali: 'Banglish',
  Marathi: 'Marathish',
  Odia: 'Odiash',
  Assamese: 'Assamesh',
};

const TR_KN_V: Record<string, string> = { 'ಅ':'a','ಆ':'aa','ಇ':'i','ಈ':'ee','ಉ':'u','ಊ':'oo','ಋ':'ri','ಎ':'e','ಏ':'ae','ಐ':'ai','ಒ':'o','ಓ':'oo','ಔ':'au' };
const TR_KN_S: Record<string, string> = { 'ಾ':'aa','ಿ':'i','ೀ':'ee','ು':'u','ೂ':'oo','ೃ':'ri','ೆ':'e','ೇ':'ae','ೈ':'ai','ೊ':'o','ೋ':'oo','ೌ':'au','ಂ':'m','ಃ':'h' };
const TR_KN_C: Record<string, string> = { 'ಕ':'k','ಖ':'kh','ಗ':'g','ಘ':'gh','ಙ':'ng','ಚ':'ch','ಛ':'chh','ಜ':'j','ಝ':'jh','ಞ':'nj','ಟ':'t','ಠ':'th','ಡ':'d','ಢ':'dh','ಣ':'n','ತ':'th','ಥ':'thh','ದ':'d','ಧ':'dh','ನ':'n','ಪ':'p','ಫ':'ph','ಬ':'b','ಭ':'bh','ಮ':'m','ಯ':'y','ರ':'r','ಲ':'l','ವ':'v','ಶ':'sh','ಷ':'sh','ಸ':'s','ಹ':'h','ಳ':'l' };

const TR_BN_V: Record<string, string> = { 'অ':'o','আ':'aa','ই':'i','ঈ':'ee','উ':'u','ঊ':'oo','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou' };
const TR_BN_S: Record<string, string> = { 'া':'aa','ি':'i','ী':'ee','ু':'u','ূ':'oo','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou','ং':'ng','ঃ':'h','ঁ':'n' };
const TR_BN_C: Record<string, string> = { 'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'chh','জ':'j','ঝ':'jh','ঞ':'nj','ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n','ত':'th','থ':'thh','দ':'d','ধ':'dh','ন':'n','প':'p','ফ':'ph','ব':'b','ভ':'bh','ম':'m','য':'j','র':'r','ৰ':'r','ল':'l','ৱ':'w','শ':'sh','ষ':'sh','স':'s','হ':'h' };

const TR_OR_V: Record<string, string> = { 'ଅ':'a','ଆ':'aa','ଇ':'i','ଈ':'ee','ଉ':'u','ଊ':'oo','ଋ':'ri','ଏ':'e','ଐ':'ai','ଓ':'o','ଔ':'au' };
const TR_OR_S: Record<string, string> = { 'ା':'aa','ି':'i','ୀ':'ee','ୁ':'u','ୂ':'oo','ୃ':'ri','େ':'e','ୈ':'ai','ୋ':'o','ୌ':'au','ଂ':'m','ଃ':'h','ଁ':'n' };
const TR_OR_C: Record<string, string> = { 'କ':'k','ଖ':'kh','ଗ':'g','ଘ':'gh','ଙ':'ng','ଚ':'ch','ଛ':'chh','ଜ':'j','ଝ':'jh','ଞ':'nj','ଟ':'t','ଠ':'th','ଡ':'d','ଢ':'dh','ଣ':'n','ତ':'th','ଥ':'thh','ଦ':'d','ଧ':'dh','ନ':'n','ପ':'p','ଫ':'ph','ବ':'b','ଭ':'bh','ମ':'m','ଯ':'j','ୟ':'y','ର':'r','ଲ':'l','ଳ':'l','ଵ':'v','ଶ':'sh','ଷ':'sh','ସ':'s','ହ':'h' };

function trTable(text: string, v: Record<string,string>, c: Record<string,string>, s: Record<string,string>, vir: string): string {
  let out = '';
  const chs = Array.from(text);
  for (let i = 0; i < chs.length; i++) {
    const ch = chs[i];
    if (v[ch]) out += v[ch];
    else if (c[ch]) {
      const nxt = chs[i + 1];
      if (nxt === vir) { out += c[ch]; i++; }
      else if (nxt && s[nxt]) { out += c[ch] + s[nxt]; i++; }
      else out += c[ch] + 'a';
    } else if (s[ch]) out += s[ch];
    else if (ch !== vir) out += ch;
  }
  return out;
}

function toRoman(text: string, lang: string): string {
  if (!text || lang === 'English') return text;
  if (lang === 'Kannada') return trTable(text, TR_KN_V, TR_KN_C, TR_KN_S, '್');
  if (lang === 'Bengali' || lang === 'Assamese') return trTable(text, TR_BN_V, TR_BN_C, TR_BN_S, '্');
  if (lang === 'Odia') return trTable(text, TR_OR_V, TR_OR_C, TR_OR_S, '୍');
  if (lang === 'Marathi') return transliterateLyrics(text, 'Hindi');
  return transliterateLyrics(text, lang);
}

import { getStoryScene } from '@/lib/kidsStoryArt';
import StoryColourCanvas from './StoryColourCanvas';
import KidsPuzzleGames, { DbKidsItem } from './KidsPuzzleGames';
import KidsStoryColourGallery from './KidsStoryColourGallery';

const KIDS_LANGS = [
  { key: 'Tamil', label: 'தமிழ் (Tamil)' },
  { key: 'English', label: 'English' },
  { key: 'Telugu', label: 'తెలుగు (Telugu)' },
  { key: 'Malayalam', label: 'മലയാളം (Malayalam)' },
  { key: 'Hindi', label: 'हिन्दी (Hindi)' },
  { key: 'Kannada', label: 'ಕನ್ನಡ (Kannada)' },
  { key: 'Bengali', label: 'বাংলা (Bengali)' },
  { key: 'Marathi', label: 'मराठी (Marathi)' },
  { key: 'Odia', label: 'ଓଡ଼ିଆ (Odia)' },
  { key: 'Assamese', label: 'অসমীয়া (Assamese)' },
] as const;

const UI_TEXT: Record<
  string,
  {
    welcome: string;
    subtitle: string;
    stories: string;
    songs: string;
    verses: string;
    quiz: string;
    puzzles: string;
    colour: string;
    readFull: string;
    listen: string;
    close: string;
    scoreLabel: string;
  }
> = {
  English: {
    welcome: 'Welcome to Christ Kids!',
    subtitle: 'Bible Stories, Kids Songs, Memory Verses, Bible Quiz, Puzzle Games & Colouring Pages.',
    stories: '📖 Bible Stories',
    songs: '🎵 Kids Songs',
    verses: '⭐ Memory Verses',
    quiz: '🎮 Bible Quiz',
    puzzles: '🧩 Puzzle Games',
    colour: '🎨 Colouring Pages',
    readFull: '📖 Read Full Story →',
    listen: '🔊 Listen to Story',
    close: '✕ Close',
    scoreLabel: 'Bible Quiz Score',
  },
  Tamil: {
    welcome: 'கிறிஸ்து குட்டீஸ் உலகிற்கு வரவேற்கிறோம்!',
    subtitle: '50 பைபிள் கதைகள், பாடல்கள், மனப்பாட வசனங்கள், வினாடி-வினா, புதிர்கள் மற்றும் கலரிங் படங்கள்.',
    stories: '📖 பைபிள் கதைகள்',
    songs: '🎵 சிறுவர் பாடல்கள்',
    verses: '⭐ மனப்பாட வசனங்கள்',
    quiz: '🎮 பைபிள் வினாடி-வினா',
    puzzles: '🧩 புதிர் விளையாட்டுகள்',
    colour: '🎨 கலரிங் படங்கள்',
    readFull: '📖 முழு கதையைப் படிக்கவும் →',
    listen: '🔊 கதையைக் கேட்கவும்',
    close: '✕ மூடு',
    scoreLabel: 'பைபிள் வினாடி-வினா மதிப்பெண்',
  },
  Malayalam: {
    welcome: 'ക്രൈസ്റ്റ് കിഡ്‌സ് സോണിലേക്ക് സ്വാഗതം!',
    subtitle: '50 ബൈബിൾ കഥകൾ, കുട്ടികളുടെ പാട്ടുകൾ, മനഃപാഠ വാക്യങ്ങൾ, ക്വിസ്, പസിലുകൾ, കളറിംഗ് പേജുകൾ.',
    stories: '📖 ബൈബിൾ കഥകൾ',
    songs: '🎵 കുട്ടികളുടെ പാട്ടുകൾ',
    verses: '⭐ മനഃപാഠ വാക്യങ്ങൾ',
    quiz: '🎮 ബൈബിൾ ക്വിസ്',
    puzzles: '🧩 പസിൽ ഗെയിമുകൾ',
    colour: '🎨 കളറിംഗ് പേജുകൾ',
    readFull: '📖 മുഴുവൻ കഥ വായിക്കുക →',
    listen: '🔊 കഥ കേൾക്കുക',
    close: '✕ അടയ്ക്കുക',
    scoreLabel: 'ബൈബിൾ ക്വിസ് സ്കോർ',
  },
  Telugu: {
    welcome: 'క్రైస్ట్ కిడ్స్ జోన్‌కు స్వాగతం!',
    subtitle: '50 బైబిల్ కథలు, పిల్లల పాటలు, కంఠస్థ వాక్యాలు, క్విజ్, పజిల్స్ మరియు కలరింగ్ పేజీలు.',
    stories: '📖 బైబిల్ కథలు',
    songs: '🎵 పిల్లల పాటలు',
    verses: '⭐ కంఠస్థ వాక్యాలు',
    quiz: '🎮 బైబిల్ క్విజ్',
    puzzles: '🧩 పజిల్ గేమ్స్',
    colour: '🎨 కలరింగ్ పేజీలు',
    readFull: '📖 పూర్తి కథ చదవండి →',
    listen: '🔊 కథ వినండి',
    close: '✕ మూసివేయండి',
    scoreLabel: 'బైబిల్ క్విజ్ స్కోరు',
  },
  Hindi: {
    welcome: 'क्राइस्ट किड्स ज़ोन में आपका स्वागत है!',
    subtitle: '50 बाइबिल कहानियाँ, बच्चों के गीत, याद करने वाले वचन, क्विज़, पहेलियाँ और कलरिंग पेज।',
    stories: '📖 बाइबिल कहानियाँ',
    songs: '🎵 बच्चों के गीत',
    verses: '⭐ याद करने वाले वचन',
    quiz: '🎮 बाइबिल क्विज़',
    puzzles: '🧩 पहेली खेल',
    colour: '🎨 कलरिंग पेज',
    readFull: '📖 पूरी कहानी पढ़ें →',
    listen: '🔊 कहानी सुनें',
    close: '✕ बंद करें',
    scoreLabel: 'बाइबिल क्विज़ स्कोर',
  },
};

type TabKey = 'stories' | 'songs' | 'verses' | 'quiz' | 'puzzles' | 'colour';
const PAGE_SIZE = 10;

export default function KidsZoneClient({ initialTab = 'stories' }: { initialTab?: string }) {
  const validTabs: TabKey[] = ['stories', 'songs', 'verses', 'quiz', 'puzzles', 'colour'];
  const [tab, setTab] = useState<TabKey>(
    validTabs.includes(initialTab as TabKey) ? (initialTab as TabKey) : 'stories'
  );
  const [page, setPage] = useState(1);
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
  const [scriptMode, setScriptMode] = useState<'native' | 'roman' | 'both'>('native');
  const [audioId, setAudioId] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioQueueRef = useRef<string[]>([]);
  const audioIdxRef = useRef<number>(0);
  const audioModeRef = useRef<'mp3' | 'speech' | null>(null);
  const audioRunIdRef = useRef<number>(0);

  // Participant info for Quiz & Login Tracking
  const [sessionUser, setSessionUser] = useState<{ name?: string; email?: string } | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [participantSaved, setParticipantSaved] = useState(false);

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
      const savedGuest = localStorage.getItem('christ_kids_participant');
      if (savedGuest) {
        const g = JSON.parse(savedGuest);
        if (g.name) {
          setGuestName(g.name);
          setGuestEmail(g.email || '');
          setParticipantSaved(true);
        }
      }
    } catch {
      // ignore
    }

    fetch('/api/auth/session')
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (s?.user?.name || s?.user?.email) {
          setSessionUser(s.user);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (validTabs.includes(initialTab as TabKey)) {
      setTab(initialTab as TabKey);
      setPage(1);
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
                if (data.translations[j]) {
                  langBucket[chunk[j]] = data.translations[j];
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

  const tr = useCallback(
    (text: string | null | undefined, itemLang?: string) => {
      if (!text) return '';
      if (language === 'English' || itemLang === language) return text;
      return translatedCache[language]?.[text] || text;
    },
    [language, translatedCache]
  );

  const fmtKids = (text: string | null | undefined, itemLang?: string) => {
    const base = tr(text, itemLang);
    if (!base || language === 'English' || scriptMode === 'native') return base;
    const roman = toRoman(base, language);
    if (scriptMode === 'roman') return roman;
    return roman && roman !== base ? `${base} (${roman})` : base;
  };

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
        : tab === 'quiz'
        ? quizzes
        : [];
    return filterSearch(raw);
  }, [tab, stories, songs, verses, quizzes, filterSearch]);

  const totalPages = Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedList = useMemo(
    () => activeList.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [activeList, currentPage]
  );

  // Translate ONLY the currently visible 10 items on the page -> instant (< 1s)!
  useEffect(() => {
    if (language === 'English' || tab === 'puzzles' || tab === 'colour') return;
    if (pagedList.length === 0) return;

    const toTranslate: string[] = [];
    for (const item of pagedList) {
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
  }, [language, tab, currentPage, pagedList, translateTexts]);

  const toggleStar = (id: number) => {
    setStars((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const saveParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setParticipantSaved(true);
    try {
      localStorage.setItem(
        'christ_kids_participant',
        JSON.stringify({ name: guestName.trim(), email: guestEmail.trim() })
      );
    } catch {
      // ignore
    }
  };

  const recordQuizAttempt = (q: DbKidsItem, idx: number, selectedText: string) => {
    setAnswers((prev) => ({ ...prev, [q.id]: idx }));
    fetch('/api/kids/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userName: sessionUser?.name || guestName.trim() || 'Guest Child',
        userEmail: sessionUser?.email || guestEmail.trim() || null,
        quizId: q.id,
        quizTitle: q.title,
        category: 'QUIZ',
        language,
        selectedAnswer: selectedText,
        isCorrect: q.answerIndex === idx,
      }),
    }).catch(() => {});
  };

  const LOCALE_MAP: Record<string, string> = {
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

  const stopAudio = useCallback(() => {
    audioRunIdRef.current += 1;
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    audioQueueRef.current = [];
    audioIdxRef.current = 0;
    audioModeRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioId(null);
    setAudioStatus('idle');
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  useEffect(() => {
    stopAudio();
  }, [tab, language, stopAudio]);

  const togglePauseAudio = () => {
    if (audioModeRef.current === 'mp3' && audioElRef.current) {
      if (audioStatus === 'playing') {
        audioElRef.current.pause();
        setAudioStatus('paused');
      } else if (audioStatus === 'paused') {
        audioElRef.current.play().catch(() => {});
        setAudioStatus('playing');
      }
    } else if (audioModeRef.current === 'speech' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (audioStatus === 'playing') {
        window.speechSynthesis.pause();
        setAudioStatus('paused');
      } else if (audioStatus === 'paused') {
        window.speechSynthesis.resume();
        setAudioStatus('playing');
      }
    }
  };

  const playWithSpeechFallback = (text: string, id: string, runId: number) => {
    if (audioRunIdRef.current !== runId) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      stopAudio();
      return;
    }
    window.speechSynthesis.cancel();
    audioModeRef.current = 'speech';
    const langCode = LOCALE_MAP[language] || 'en-IN';
    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!cleanText) {
      stopAudio();
      return;
    }
    // Split long stories into sentence chunks so browser TTS never silently cuts off
    const sentences = cleanText.match(/[^.!?।\n]+[.!?।\n]*/g) || [cleanText];
    const parts: string[] = [];
    let buf = '';
    for (const s of sentences) {
      if ((buf + ' ' + s).trim().length <= 220) {
        buf = (buf + ' ' + s).trim();
      } else {
        if (buf) parts.push(buf);
        buf = s.trim();
      }
    }
    if (buf) parts.push(buf);

    let idx = 0;
    const speakNext = () => {
      if (audioRunIdRef.current !== runId) return;
      if (idx >= parts.length) {
        stopAudio();
        return;
      }
      const u = new SpeechSynthesisUtterance(parts[idx]);
      u.lang = langCode;
      u.rate = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const match =
        voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
      if (match) u.voice = match;
      u.onend = () => {
        idx += 1;
        speakNext();
      };
      u.onerror = () => {
        stopAudio();
      };
      setAudioId(id);
      setAudioStatus('playing');
      window.speechSynthesis.speak(u);
    };
    speakNext();
  };

  const speakText = async (text: string, id = 'modal') => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (audioId === id && audioStatus !== 'idle') {
      stopAudio();
      return;
    }
    stopAudio();
    const runId = audioRunIdRef.current;
    setAudioId(id);
    setAudioStatus('loading');

    try {
      const res = await fetch('/api/kids/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, language }),
      });
      if (audioRunIdRef.current !== runId) return;
      const data = res.ok ? await res.json() : { chunks: [] };
      const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks.filter(Boolean) : [];
      if (chunks.length === 0) {
        playWithSpeechFallback(clean, id, runId);
        return;
      }
      audioModeRef.current = 'mp3';
      audioQueueRef.current = chunks;
      audioIdxRef.current = 0;

      const playChunk = () => {
        if (audioRunIdRef.current !== runId) return;
        const url = audioQueueRef.current[audioIdxRef.current];
        if (!url) {
          stopAudio();
          return;
        }
        const el = new Audio(url);
        audioElRef.current = el;
        el.onended = () => {
          audioIdxRef.current += 1;
          playChunk();
        };
        el.onerror = () => {
          playWithSpeechFallback(clean, id, runId);
        };
        el.play()
          .then(() => {
            if (audioRunIdRef.current === runId) {
              setAudioId(id);
              setAudioStatus('playing');
            }
          })
          .catch(() => {
            playWithSpeechFallback(clean, id, runId);
          });
      };
      playChunk();
    } catch {
      playWithSpeechFallback(clean, id, runId);
    }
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

  const ui = UI_TEXT[language] || UI_TEXT.English;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#06295c] via-blue-800 to-indigo-800 rounded-3xl p-7 md:p-8 text-white shadow-md">
        <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-[#06295c] text-xs font-extrabold uppercase mb-3">
          Christ Kids Zone • {language}
        </span>
        <h1 className="text-3xl font-extrabold">{ui.welcome}</h1>
        <p className="text-sm text-blue-100 mt-1">{ui.subtitle}</p>

        <div className="flex flex-wrap gap-2 mt-5">
          {[
            ['stories', `${ui.stories} (${stories.length})`],
            ['songs', `${ui.songs} (${songs.length})`],
            ['verses', `${ui.verses} (${verses.length})`],
            ['quiz', `${ui.quiz} (${quizzes.length})`],
            ['puzzles', `${ui.puzzles} (${puzzles.length})`],
            ['colour', `${ui.colour} (${colours.length})`],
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
            {language !== 'English' && (
          <div className="inline-flex rounded-full overflow-hidden border border-slate-400">
            <button
              type="button"
              onClick={() => setScriptMode('native')}
              data-keep-dark="true"
              style={
                scriptMode === 'native'
                  ? { backgroundColor: '#06295c', color: '#ffffff' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-3.5 py-1 text-xs font-bold transition"
            >
              {language}
            </button>
            <button
              type="button"
              onClick={() => setScriptMode('roman')}
              data-keep-dark="true"
              style={
                scriptMode === 'roman'
                  ? { backgroundColor: '#f5ad42', color: '#07131c' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-3.5 py-1 text-xs font-bold transition"
            >
              {ROMAN_LABEL[language] || 'Romanized'}
            </button>
            <button
              type="button"
              onClick={() => setScriptMode('both')}
              data-keep-dark="true"
              style={
                scriptMode === 'both'
                  ? { backgroundColor: '#06295c', color: '#ffffff' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-3.5 py-1 text-xs font-bold transition"
            >
              Both
            </button>
          </div>
        )}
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
        <div className="bg-slate-900 text-slate-200 rounded-2xl p-10 text-center text-sm border border-slate-700">
          Loading Christ Kids content...
        </div>
      ) : (
        <>
          {/* Pagination Bar for Stories / Songs / Verses / Quiz */}
          {tab !== 'puzzles' && tab !== 'colour' && totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-700 rounded-2xl px-4 py-3 text-white">
              <span className="text-xs font-bold text-slate-300">
                Page {currentPage} of {totalPages} ({activeList.length} items)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      currentPage === p
                        ? 'bg-amber-400 text-[#06295c]'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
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
                    className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-700 shadow-sm space-y-3 hover:border-amber-400/60 transition"
                  >
                    <div onClick={() => setOpenStory(s)} className="cursor-pointer">
                      <StoryColourCanvas
                        scene={{ ...scene, title: titleText }}
                        imageUrl={imageUrl}
                        compact
                      />
                    </div>
                    <div className="flex items-start justify-between gap-2 pt-1">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-bold">
                            #{absIdx + 1} • {language}
                          </span>
                          {s.subtitle && (
                            <span className="text-xs font-bold text-amber-400">
                              {tr(s.subtitle, s.language)}
                            </span>
                          )}
                        </div>
                        <h3
                          onClick={() => setOpenStory(s)}
                          className="text-lg font-extrabold text-white cursor-pointer hover:text-amber-300"
                        >
                          {fmtKids(s.title, s.language)}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStar(s.id)}
                        className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                          stars.includes(s.id)
                            ? 'bg-amber-400 text-[#06295c]'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {stars.includes(s.id) ? '★ Starred' : '☆ Star'}
                      </button>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed line-clamp-3 whitespace-pre-line">
                      {fmtKids(s.content, s.language)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOpenStory(s)}
                        className="px-4 py-2 rounded-xl bg-amber-400 text-[#06295c] text-xs font-extrabold hover:bg-amber-300 transition"
                      >
                        {ui.readFull}
                      </button>
                      <button
                        type="button"
                        onClick={() => speakText(`${titleText}. ${fullText}`, `story-${s.id}`)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                          audioId === `story-${s.id}` && audioStatus !== 'idle'
                            ? 'bg-red-500 text-white hover:bg-red-400'
                            : 'bg-blue-600 text-white hover:bg-blue-500'
                        }`}
                      >
                        {audioId === `story-${s.id}` && audioStatus === 'loading'
                          ? '⏳ Loading...'
                          : audioId === `story-${s.id}` && audioStatus !== 'idle'
                          ? '⏹ Stop'
                          : '🔊 Listen'}
                      </button>
                      {audioId === `story-${s.id}` && (audioStatus === 'playing' || audioStatus === 'paused') && (
                        <button
                          type="button"
                          onClick={togglePauseAudio}
                          className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-amber-300 text-xs font-bold hover:bg-slate-700"
                        >
                          {audioStatus === 'playing' ? '⏸ Pause' : '▶ Resume'}
                        </button>
                      )}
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
                    className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-700 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[11px] font-bold mb-1">
                          #{absIdx + 1} • {language}
                        </span>
                        <h3 className="text-lg font-extrabold text-white">
                          {fmtKids(song.title, song.language)}
                        </h3>
                        {song.subtitle && (
                          <p className="text-xs text-slate-400">{tr(song.subtitle, song.language)}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStar(song.id)}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          stars.includes(song.id)
                            ? 'bg-amber-400 text-[#06295c]'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {stars.includes(song.id) ? '★ Favorite' : '☆ Save'}
                      </button>
                    </div>
                    <pre className="text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed bg-slate-800/70 p-4 rounded-xl">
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
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              `${tr(v.content, v.language)}. ${tr(v.title, v.language)}`,
                              `verse-${v.id}`
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
                            audioId === `verse-${v.id}` && audioStatus !== 'idle'
                              ? 'bg-red-500 text-white'
                              : 'bg-white/20 hover:bg-white/30 text-white'
                          }`}
                        >
                          {audioId === `verse-${v.id}` && audioStatus !== 'idle' ? '⏹ Stop' : '🔊'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStar(v.id)}
                          className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/20 hover:bg-white/30"
                        >
                          {stars.includes(v.id) ? '★ Memorized' : '☆ Mark'}
                        </button>
                      </div>
                    </div>
                    <p className="text-lg font-bold leading-snug">
                      &ldquo;{fmtKids(v.content, v.language)}&rdquo;
                    </p>
                    <div className="text-sm font-extrabold text-amber-200">
                      — {fmtKids(v.title, v.language)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'quiz' && (
            <div className="space-y-4">
              {/* Participant Login / Registration Box */}
              <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-700 space-y-3">
                {sessionUser ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-emerald-300">
                      ✓ Logged in: {sessionUser.name} ({sessionUser.email})
                    </span>
                    <span className="px-4 py-1.5 rounded-full bg-purple-500/20 text-purple-200 font-extrabold text-sm">
                      {ui.scoreLabel}: {score} / {quizzes.length}
                    </span>
                  </div>
                ) : (
                  <form onSubmit={saveParticipant} className="flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => {
                        setGuestName(e.target.value);
                        setParticipantSaved(false);
                      }}
                      placeholder="Your Name (Required for Quiz)"
                      className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sm text-white flex-1 min-w-[180px]"
                    />
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => {
                        setGuestEmail(e.target.value);
                        setParticipantSaved(false);
                      }}
                      placeholder="Email / Parent Email"
                      className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sm text-white flex-1 min-w-[180px]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-amber-400 text-[#06295c] text-xs font-extrabold hover:bg-amber-300"
                    >
                      {participantSaved ? '✓ Ready' : 'Start Quiz'}
                    </button>
                    <Link
                      href="/login"
                      className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500"
                    >
                      Login &rarr;
                    </Link>
                    <span className="px-4 py-1.5 rounded-full bg-purple-500/20 text-purple-200 font-extrabold text-sm">
                      {score} / {quizzes.length}
                    </span>
                  </form>
                )}
              </div>

              {pagedList.map((q, qIdx) => {
                const absIdx = (currentPage - 1) * PAGE_SIZE + qIdx;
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
                    className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-700 shadow-sm space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[11px] font-bold">
                        Q{absIdx + 1} • {language}
                      </span>
                      {q.subtitle && (
                        <span className="text-xs font-bold text-slate-400">
                          {tr(q.subtitle, q.language)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-white text-base">
                      {tr(q.title, q.language)}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {options.map((opt, idx) => {
                        const isPicked = picked === idx;
                        const isCorrect = q.answerIndex === idx;
                        let cls = 'bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700';
                        if (picked !== undefined) {
                          if (isCorrect) cls = 'bg-emerald-600 border-emerald-400 text-white font-bold';
                          else if (isPicked) cls = 'bg-rose-600 border-rose-400 text-white';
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
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          onClick={() => { stopAudio(); setOpenStory(null); }}
        >
          <div
            className="bg-slate-900 text-white border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
                  {language} • {tr(openStory.subtitle || 'Bible Story', openStory.language)}
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-2">
                  {tr(openStory.title, openStory.language)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => { stopAudio(); setOpenStory(null); }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-700"
              >
                {ui.close}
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

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `${tr(openStory.title, openStory.language)}. ${tr(openStory.content, openStory.language)}`,
                    `modal-${openStory.id}`
                  )
                }
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                  audioId === `modal-${openStory.id}` && audioStatus !== 'idle'
                    ? 'bg-red-500 text-white hover:bg-red-400'
                    : 'bg-blue-600 text-white hover:bg-blue-500'
                }`}
              >
                {audioId === `modal-${openStory.id}` && audioStatus === 'loading'
                  ? '⏳ Loading Audio...'
                  : audioId === `modal-${openStory.id}` && audioStatus !== 'idle'
                  ? '⏹ Stop Story Audio'
                  : ui.listen}
              </button>
              {audioId === `modal-${openStory.id}` && (audioStatus === 'playing' || audioStatus === 'paused') && (
                <button
                  type="button"
                  onClick={togglePauseAudio}
                  className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-600 text-amber-300 text-xs font-bold hover:bg-slate-700"
                >
                  {audioStatus === 'playing' ? '⏸ Pause' : '▶ Resume'}
                </button>
              )}
              {audioId === `modal-${openStory.id}` && audioStatus === 'playing' && (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                  ● Storytelling Playing ({language})
                </span>
              )}
            </div>

            <div className="text-base text-slate-200 leading-relaxed whitespace-pre-line bg-slate-800/70 p-5 rounded-2xl border border-slate-700">
              {fmtKids(openStory.content, openStory.language)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
