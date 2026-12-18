'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { DbKidsItem } from '@/components/kids/KidsPuzzleGames';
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


const LANGS = [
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

const UI_LABELS: Record<
  string,
  { title: string; subtitle: string; children: string; adult: string; score: string }
> = {
  English: {
    title: 'Bible Quiz',
    subtitle: "Test your Scripture knowledge with Children's & Adult Bible Quizzes in 10 languages.",
    children: "🧒 Children's Quiz",
    adult: '🧑 Adult Quiz',
    score: 'Score',
  },
  Tamil: {
    title: 'பைபிள் வினாடி-வினா (Bible Quiz)',
    subtitle: 'சிறுவர் மற்றும் பெரியவர்களுக்கான பைபிள் வினாடி-வினா — 10 மொழிகளில்.',
    children: '🧒 சிறுவர் வினாடி-வினா',
    adult: '🧑 பெரியவர் வினாடி-வினா',
    score: 'மதிப்பெண்',
  },
  Malayalam: {
    title: 'ബൈബിൾ ക്വിസ് (Bible Quiz)',
    subtitle: 'കുട്ടികൾക്കും മുതിർന്നവർക്കുമുള്ള ബൈബിൾ ക്വിസ് — 10 ഭാഷകളിൽ.',
    children: '🧒 കുട്ടികളുടെ ക്വിസ്',
    adult: '🧑 മുതിർന്നവരുടെ ക്വിസ്',
    score: 'സ്കോർ',
  },
  Telugu: {
    title: 'బైబిల్ క్విజ్ (Bible Quiz)',
    subtitle: 'పిల్లలు మరియు పెద్దల కోసం బైబిల్ క్విజ్ — 10 భాషల్లో.',
    children: '🧒 పిల్లల క్విజ్',
    adult: '🧑 పెద్దల క్విజ్',
    score: 'స్కోరు',
  },
  Hindi: {
    title: 'बाइबिल क्विज़ (Bible Quiz)',
    subtitle: 'बच्चों और बड़ों के लिए बाइबिल क्विज़ — 10 भाषाओं में।',
    children: '🧒 बच्चों का क्विज़',
    adult: '🧑 बड़ों का क्विज़',
    score: 'स्कोर',
  },
  Kannada: {
    title: 'ಬೈಬಲ್ ಕ್ವಿಜ್ (Bible Quiz)',
    subtitle: 'ಮಕ್ಕಳ ಮತ್ತು ದೊಡ್ಡವರ ಬೈಬಲ್ ಕ್ವಿಜ್ — 10 ಭಾಷೆಗಳಲ್ಲಿ.',
    children: '🧒 ಮಕ್ಕಳ ಕ್ವಿಜ್',
    adult: '🧑 ದೊಡ್ಡವರ ಕ್ವಿಜ್',
    score: 'ಅಂಕ',
  },
  Bengali: {
    title: 'বাইবেল কুইজ (Bible Quiz)',
    subtitle: 'শিশু ও বড়দের জন্য বাইবেল কুইজ — ১০টি ভাষায়।',
    children: '🧒 শিশুদের কুইজ',
    adult: '🧑 বড়দের কুইজ',
    score: 'স্কোর',
  },
  Marathi: {
    title: 'बायबल क्विझ (Bible Quiz)',
    subtitle: 'मुलांसाठी आणि मोठ्यांसाठी बायबल क्विझ — 10 भाषांमध्ये.',
    children: '🧒 मुलांची क्विझ',
    adult: '🧑 मोठ्यांची क्विझ',
    score: 'गुण',
  },
  Odia: {
    title: 'ବାଇବଲ କ୍ୱିଜ୍ (Bible Quiz)',
    subtitle: 'ପିଲା ଓ ବଡ଼ମାନଙ୍କ ପାଇଁ ବାଇବଲ କ୍ୱିଜ୍ — ୧୦ଟି ଭାଷାରେ।',
    children: '🧒 ପିଲାଙ୍କ କ୍ୱିଜ୍',
    adult: '🧑 ବଡ଼ଙ୍କ କ୍ୱିଜ୍',
    score: 'ସ୍କୋର',
  },
  Assamese: {
    title: 'বাইবেল কুইজ (Bible Quiz)',
    subtitle: 'শিশু আৰু ডাঙৰৰ বাবে বাইবেল কুইজ — ১০টা ভাষাত।',
    children: '🧒 শিশুৰ কুইজ',
    adult: '🧑 ডাঙৰৰ কুইজ',
    score: 'স্ক’ৰ',
  },
};

const PAGE_SIZE = 10;

export default function BibleQuizClient({ initialType = 'children' }: { initialType?: string }) {
  const [quizType, setQuizType] = useState<'children' | 'adult'>(
    initialType === 'adult' ? 'adult' : 'children'
  );
  const [page, setPage] = useState(1);
  const [language, setLanguage] = useState<string>('English');
  const [dbItems, setDbItems] = useState<DbKidsItem[]>([]);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [translatedCache, setTranslatedCache] = useState<Record<string, Record<string, string>>>({});
  const [translating, setTranslating] = useState(false);
  const cacheRef = useRef<Record<string, Record<string, string>>>({});
  const [scriptMode, setScriptMode] = useState<'native' | 'roman' | 'both'>('native');
  const [audioId, setAudioId] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioQueueRef = useRef<string[]>([]);
  const audioIdxRef = useRef<number>(0);
  const audioRunRef = useRef<number>(0);

  const [sessionUser, setSessionUser] = useState<{ name?: string; email?: string } | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [participantSaved, setParticipantSaved] = useState(false);

  useEffect(() => {
    setQuizType(initialType === 'adult' ? 'adult' : 'children');
    setPage(1);
  }, [initialType]);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('christ_kids_lang');
      if (savedLang && LANGS.some((l) => l.key === savedLang)) setLanguage(savedLang);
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

    Promise.all([
      fetch('/api/kids', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { items: [] })),
      fetch('/api/admin/visibility', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { hidden: {} })),
      fetch('/api/auth/session').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([kidsData, visData, authData]) => {
        if (Array.isArray(kidsData?.items)) setDbItems(kidsData.items);
        if (visData?.hidden) setHidden(visData.hidden);
        if (authData?.user?.name || authData?.user?.email) setSessionUser(authData.user);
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
    async (texts: string[]) => {
      if (language === 'English' || texts.length === 0) return;
      const langBucket = cacheRef.current[language] || {};
      const missing: string[] = [];
      for (const t of texts) {
        if (t.trim() && (!langBucket[t] || langBucket[t] === t) && !missing.includes(t)) missing.push(t);
      }
      if (missing.length === 0) return;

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
              if (data.translations[j]) langBucket[chunk[j]] = data.translations[j];
            }
          }
        } catch {
          // ignore
        }
      }
      cacheRef.current[language] = langBucket;
      setTranslatedCache({ ...cacheRef.current });
      try {
        localStorage.setItem('christ_kids_tr_cache', JSON.stringify(cacheRef.current));
      } catch {
        // ignore
      }
    },
    [language]
  );

  const activeTypeCode = quizType === 'adult' ? 'ADULT_QUIZ' : 'QUIZ';
  const list = useMemo(
    () =>
      dbItems.filter(
        (i) =>
          i.type === activeTypeCode &&
          (language === 'English' || i.language === language || i.language === 'English')
      ),
    [dbItems, activeTypeCode, language]
  );

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedList = useMemo(
    () => list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [list, currentPage]
  );

  useEffect(() => {
    if (language === 'English' || pagedList.length === 0) return;
    const toTranslate: string[] = [];
    for (const q of pagedList) {
      if (q.language !== language) {
        toTranslate.push(q.title);
        if (q.subtitle) toTranslate.push(q.subtitle);
        try {
          const opts: string[] = JSON.parse(q.content || '[]');
          toTranslate.push(...opts);
        } catch {
          // ignore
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
  }, [language, currentPage, pagedList, translateTexts]);

  const tr = (text: string | null | undefined, itemLang?: string) => {
    if (!text) return '';
    if (language === 'English' || itemLang === language) return text;
    return translatedCache[language]?.[text] || text;
  };

  const fmtText = (text: string | null | undefined, itemLang?: string) => {
    const base = tr(text, itemLang);
    if (!base || language === 'English' || scriptMode === 'native') return base;
    const roman = toRoman(base, language);
    if (scriptMode === 'roman') return roman;
    return roman && roman !== base ? `${base} (${roman})` : base;
  };

  const stopAudio = useCallback(() => {
    audioRunRef.current += 1;
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    audioQueueRef.current = [];
    audioIdxRef.current = 0;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioId(null);
    setAudioStatus('idle');
  }, []);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  useEffect(() => {
    stopAudio();
  }, [language, quizType, currentPage, stopAudio]);

  const speakQuiz = async (text: string, id: string) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (audioId === id && audioStatus !== 'idle') {
      stopAudio();
      return;
    }
    stopAudio();
    const runId = audioRunRef.current;
    setAudioId(id);
    setAudioStatus('loading');

    const speechFallback = () => {
      if (audioRunRef.current !== runId) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        stopAudio();
        return;
      }
      window.speechSynthesis.cancel();
      const langCode = LOCALE_MAP[language] || 'en-IN';
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = langCode;
      u.rate = 0.94;
      const voices = window.speechSynthesis.getVoices();
      const match =
        voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
      if (match) u.voice = match;
      u.onend = () => stopAudio();
      u.onerror = () => stopAudio();
      setAudioStatus('playing');
      window.speechSynthesis.speak(u);
    };

    try {
      const res = await fetch('/api/kids/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, language }),
      });
      if (audioRunRef.current !== runId) return;
      const data = res.ok ? await res.json() : { chunks: [] };
      const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks.filter(Boolean) : [];
      if (chunks.length === 0) {
        speechFallback();
        return;
      }
      audioQueueRef.current = chunks;
      audioIdxRef.current = 0;
      const playNext = () => {
        if (audioRunRef.current !== runId) return;
        const url = audioQueueRef.current[audioIdxRef.current];
        if (!url) { stopAudio(); return; }
        const el = new Audio(url);
        audioElRef.current = el;
        el.onended = () => { audioIdxRef.current += 1; playNext(); };
        el.onerror = () => speechFallback();
        el.play()
          .then(() => { if (audioRunRef.current === runId) setAudioStatus('playing'); })
          .catch(() => speechFallback());
      };
      playNext();
    } catch {
      speechFallback();
    }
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
        userName: sessionUser?.name || guestName.trim() || 'Guest',
        userEmail: sessionUser?.email || guestEmail.trim() || null,
        quizId: q.id,
        quizTitle: q.title,
        category: quizType === 'adult' ? 'ADULT_QUIZ' : 'CHILDREN_QUIZ',
        language,
        selectedAnswer: selectedText,
        isCorrect: q.answerIndex === idx,
      }),
    }).catch(() => {});
  };

  if (!loading && hidden.quiz) {
    return (
      <div className="bg-slate-900 text-white rounded-3xl p-10 text-center border border-slate-700">
        <h2 className="text-xl font-extrabold">Bible Quiz is currently unavailable.</h2>
        <p className="text-sm text-slate-400 mt-1">Please check back later.</p>
      </div>
    );
  }

  const isCurrentSectionHidden =
    (quizType === 'children' && hidden.quiz_children) ||
    (quizType === 'adult' && hidden.quiz_adult);

  const score = list.reduce(
    (acc, q) => (answers[q.id] === q.answerIndex ? acc + 1 : acc),
    0
  );

  const ui = UI_LABELS[language] || UI_LABELS.English;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#06295c] via-indigo-800 to-purple-800 rounded-3xl p-7 md:p-8 text-white shadow-md">
        <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-[#06295c] text-xs font-extrabold uppercase mb-3">
          Christ Rhythm • {language}
        </span>
        <h1 className="text-3xl font-extrabold">{ui.title}</h1>
        <p className="text-sm text-blue-100 mt-1">{ui.subtitle}</p>

        <div className="flex flex-wrap gap-2 mt-5">
          {!hidden.quiz_children && (
            <button
              type="button"
              onClick={() => {
                setQuizType('children');
                setPage(1);
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition ${
                quizType === 'children'
                  ? 'bg-amber-400 text-[#06295c]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {ui.children}
            </button>
          )}
          {!hidden.quiz_adult && (
            <button
              type="button"
              onClick={() => {
                setQuizType('adult');
                setPage(1);
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition ${
                quizType === 'adult'
                  ? 'bg-amber-400 text-[#06295c]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {ui.adult}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-white/15">
          {LANGS.map((l) => (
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
      </div>

      {loading ? (
        <div className="bg-slate-900 text-slate-300 rounded-2xl p-10 text-center text-sm border border-slate-700">
          Loading Bible Quiz...
        </div>
      ) : isCurrentSectionHidden ? (
        <div className="bg-slate-900 text-slate-300 rounded-2xl p-10 text-center text-sm border border-slate-700">
          This quiz category is currently hidden by the administrator.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Participant Login / Name Form */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-700">
            {sessionUser ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-emerald-300">
                  ✓ Logged in: {sessionUser.name} ({sessionUser.email})
                </span>
                <span className="px-4 py-1.5 rounded-full bg-purple-500/20 text-purple-200 font-extrabold text-sm">
                  {ui.score}: {score} / {list.length}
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
                  placeholder="Your Name (Required)"
                  className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sm text-white flex-1 min-w-[180px]"
                />
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => {
                    setGuestEmail(e.target.value);
                    setParticipantSaved(false);
                  }}
                  placeholder="Email Address"
                  className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sm text-white flex-1 min-w-[180px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 text-[#06295c] text-xs font-extrabold hover:bg-amber-300"
                >
                  {participantSaved ? '✓ Ready' : 'Start Quiz'}
                </button>
                <Link
                  href="/auth/login"
                  className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500"
                >
                  Login &rarr;
                </Link>
                <span className="px-4 py-1.5 rounded-full bg-purple-500/20 text-purple-200 font-extrabold text-sm">
                  {ui.score}: {score} / {list.length}
                </span>
              </form>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white">
              <span className="text-xs font-bold text-slate-300">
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[11px] font-bold">
                      Q{absIdx + 1} • {language}
                    </span>
                    {q.subtitle && (
                      <span className="text-xs font-bold text-slate-400">
                        {fmtText(q.subtitle, q.language)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakQuiz(
                        `${tr(q.title, q.language)}. ${options.map((o, i) => `${i + 1}. ${tr(o, q.language)}`).join('. ')}`,
                        `quiz-${q.id}`
                      )
                    }
                    className={`px-3 py-1 rounded-full text-xs font-extrabold transition ${
                      audioId === `quiz-${q.id}` && audioStatus !== 'idle'
                        ? 'bg-red-500 text-white hover:bg-red-400'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    {audioId === `quiz-${q.id}` && audioStatus === 'loading'
                      ? '⏳ Loading...'
                      : audioId === `quiz-${q.id}` && audioStatus !== 'idle'
                      ? '⏹ Stop'
                      : '🔊 Listen'}
                  </button>
                </div>
                <h3 className="font-extrabold text-white text-base">
                  {fmtText(q.title, q.language)}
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
                        {fmtText(opt, q.language)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
