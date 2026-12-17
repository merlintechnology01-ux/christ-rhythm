'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { transliterateLyrics } from '@/lib/transliterate';
import type { DevotionEntry } from '@/lib/dailyDevotionData';

const LANGS = [
  'Tamil',
  'English',
  'Telugu',
  'Malayalam',
  'Hindi',
  'Kannada',
  'Bengali',
  'Marathi',
  'Odia',
  'Assamese',
] as const;
type Lang = (typeof LANGS)[number];

const DEV_ROMAN_LABEL: Record<Lang, string> = {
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

const D_KN_V: Record<string, string> = { 'ಅ':'a','ಆ':'aa','ಇ':'i','ಈ':'ee','ಉ':'u','ಊ':'oo','ಋ':'ri','ಎ':'e','ಏ':'ae','ಐ':'ai','ಒ':'o','ಓ':'oo','ಔ':'au' };
const D_KN_S: Record<string, string> = { 'ಾ':'aa','ಿ':'i','ೀ':'ee','ು':'u','ೂ':'oo','ೃ':'ri','ೆ':'e','ೇ':'ae','ೈ':'ai','ೊ':'o','ೋ':'oo','ೌ':'au','ಂ':'m','ಃ':'h' };
const D_KN_C: Record<string, string> = { 'ಕ':'k','ಖ':'kh','ಗ':'g','ಘ':'gh','ಙ':'ng','ಚ':'ch','ಛ':'chh','ಜ':'j','ಝ':'jh','ಞ':'nj','ಟ':'t','ಠ':'th','ಡ':'d','ಢ':'dh','ಣ':'n','ತ':'th','ಥ':'thh','ದ':'d','ಧ':'dh','ನ':'n','ಪ':'p','ಫ':'ph','ಬ':'b','ಭ':'bh','ಮ':'m','ಯ':'y','ರ':'r','ಲ':'l','ವ':'v','ಶ':'sh','ಷ':'sh','ಸ':'s','ಹ':'h','ಳ':'l' };

const D_BN_V: Record<string, string> = { 'অ':'o','আ':'aa','ই':'i','ঈ':'ee','উ':'u','ঊ':'oo','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou' };
const D_BN_S: Record<string, string> = { 'া':'aa','ি':'i','ী':'ee','ু':'u','ূ':'oo','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou','ং':'ng','ঃ':'h','ঁ':'n' };
const D_BN_C: Record<string, string> = { 'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'chh','জ':'j','ঝ':'jh','ঞ':'nj','ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n','ত':'th','থ':'thh','দ':'d','ধ':'dh','ন':'n','প':'p','ফ':'ph','ব':'b','ভ':'bh','ম':'m','য':'j','র':'r','ৰ':'r','ল':'l','ৱ':'w','শ':'sh','ষ':'sh','স':'s','হ':'h' };

const D_OR_V: Record<string, string> = { 'ଅ':'a','ଆ':'aa','ଇ':'i','ଈ':'ee','ଉ':'u','ଊ':'oo','ଋ':'ri','ଏ':'e','ଐ':'ai','ଓ':'o','ଔ':'au' };
const D_OR_S: Record<string, string> = { 'ା':'aa','ି':'i','ୀ':'ee','ୁ':'u','ୂ':'oo','ୃ':'ri','େ':'e','ୈ':'ai','ୋ':'o','ୌ':'au','ଂ':'m','ଃ':'h','ଁ':'n' };
const D_OR_C: Record<string, string> = { 'କ':'k','ଖ':'kh','ଗ':'g','ଘ':'gh','ଙ':'ng','ଚ':'ch','ଛ':'chh','ଜ':'j','ଝ':'jh','ଞ':'nj','ଟ':'t','ଠ':'th','ଡ':'d','ଢ':'dh','ଣ':'n','ତ':'th','ଥ':'thh','ଦ':'d','ଧ':'dh','ନ':'n','ପ':'p','ଫ':'ph','ବ':'b','ଭ':'bh','ମ':'m','ଯ':'j','ୟ':'y','ର':'r','ଲ':'l','ଳ':'l','ଵ':'v','ଶ':'sh','ଷ':'sh','ସ':'s','ହ':'h' };

function devTrTable(text: string, v: Record<string,string>, c: Record<string,string>, s: Record<string,string>, vir: string): string {
  let out = '';
  const chs = Array.from(text);
  for (let i = 0; i < chs.length; i++) {
    const ch = chs[i];
    if (v[ch]) out += v[ch];
    else if (c[ch]) {
      const nxt = chs[i+1];
      if (nxt === vir) { out += c[ch]; i++; }
      else if (nxt && s[nxt]) { out += c[ch] + s[nxt]; i++; }
      else out += c[ch] + 'a';
    } else if (s[ch]) out += s[ch];
    else if (ch !== vir) out += ch;
  }
  return out;
}

function toDevRoman(text: string, lang: Lang): string {
  if (!text || lang === 'English') return text;
  if (lang === 'Kannada') return devTrTable(text, D_KN_V, D_KN_C, D_KN_S, '್');
  if (lang === 'Bengali' || lang === 'Assamese') return devTrTable(text, D_BN_V, D_BN_C, D_BN_S, '্');
  if (lang === 'Odia') return devTrTable(text, D_OR_V, D_OR_C, D_OR_S, '୍');
  if (lang === 'Marathi') return transliterateLyrics(text, 'Hindi');
  return transliterateLyrics(text, lang);
}

type SectionTab = 'devotion' | 'poem' | 'story' | 'commentary';

const TABS: { key: SectionTab; label: string; icon: string }[] = [
  { key: 'devotion', label: 'Daily Devotion', icon: '🙏' },
  { key: 'poem', label: 'கவிதை', icon: '✍️' },
  { key: 'story', label: 'சுருக்கமான கதை', icon: '📖' },
  { key: 'commentary', label: 'பைபிளின் விளக்கவுரைகள்', icon: '📜' },
];


type DevScene = 'sunrise' | 'singing' | 'earth' | 'cross' | 'mountain' | 'water' | 'meadow' | 'night' | 'peace';

const DEV_SCENES: { id: 'auto' | DevScene; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'singing', label: 'Singing' },
  { id: 'earth', label: 'Earth' },
  { id: 'cross', label: 'Cross' },
  { id: 'mountain', label: 'Mountain' },
  { id: 'water', label: 'Water' },
  { id: 'meadow', label: 'Meadow' },
  { id: 'night', label: 'Night' },
  { id: 'sunrise', label: 'Sunrise' },
  { id: 'peace', label: 'Peace' },
];

const DEV_SCENE_BG: Record<DevScene, string> = {
  singing: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 50%, #d97706 100%)',
  earth: 'linear-gradient(135deg, #020617 0%, #0c4a6e 55%, #0284c7 100%)',
  cross: 'linear-gradient(135deg, #1e1b4b 0%, #7c2d12 55%, #f59e0b 100%)',
  mountain: 'linear-gradient(135deg, #0f172a 0%, #334155 55%, #64748b 100%)',
  water: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 60%, #38bdf8 100%)',
  meadow: 'linear-gradient(135deg, #064e3b 0%, #047857 60%, #ca8a04 100%)',
  night: 'linear-gradient(135deg, #020617 0%, #0f172a 60%, #1e293b 100%)',
  peace: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #d97706 100%)',
  sunrise: 'linear-gradient(135deg, #1e3a8a 0%, #b45309 55%, #f59e0b 100%)',
};

function getTodayIstIso(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  }
}

function getTodayIstDisplay(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return getTodayIstIso();
  }
}

function getDayOfYear(iso: string): number {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  return Math.floor((Date.UTC(parts[0], parts[1] - 1, parts[2]) - Date.UTC(parts[0], 0, 1)) / 86400000);
}

function detectDevScene(text: string): DevScene {
  const s = (text || '').toLowerCase();
  if (/sing|song|praise|worship|music|melody|psalm|rejoice|hallelujah|பாட்டு|பாடு|துதி|கீர்த்தனை|ஆராதனை|சங்கீதம்|அல்லேலூயா/.test(s)) return 'singing';
  if (/earth|world|creation|created|nations|land|universe|globe|பூமி|உலகம்|சிருஷ்டி|படைப்பு|ஜனங்கள்|வானம்/.test(s)) return 'earth';
  if (/cross|love|jesus|grace|salvation|pray|faith|சிலுவை|அன்பு|இயேசு|கிருபை|இரட்சிப்பு|ஜெபம்/.test(s)) return 'cross';
  if (/mountain|rock|strength|shield|refuge|fortress|மலை|கன்மலை|பலன்|கேடகம்|அடைக்கலம்/.test(s)) return 'mountain';
  if (/water|river|rain|sea|spirit|living|தண்ணீர்|நதி|மழை|கடல்|ஆவி/.test(s)) return 'water';
  if (/shepherd|pasture|green|rest|field|மேய்ப்பன்|புல்வெளி|இளைப்பாறுதல்/.test(s)) return 'meadow';
  if (/peace|calm|quiet|still|hope|bless|சமாதானம்|அமைதி|நம்பிக்கை|ஆசீர்வாதம்/.test(s)) return 'peace';
  if (/night|star|fear|comfort|dark|moon|இரவு|நட்சத்திரம்|பயம்|ஆறுதல்|இருள்/.test(s)) return 'night';
  return 'sunrise';
}

export default function DailyDevotionClient({ entries }: { entries: DevotionEntry[] }) {
  const [liveEntries, setLiveEntries] = useState<DevotionEntry[]>(entries);
  const [todayLabel, setTodayLabel] = useState<string>(() => getTodayIstDisplay());
  const [selectedIdx, setSelectedIdx] = useState<number>(() => {
    if (!entries.length) return 0;
    const todayIso = getTodayIstIso();
    const byDate = entries.findIndex((e) => (e as any).date === todayIso || (e.dateLabel || '').includes(todayIso));
    return byDate >= 0 ? byDate : getDayOfYear(todayIso) % entries.length;
  });
  const [sceneOverride, setSceneOverride] = useState<'auto' | DevScene>('auto');

  useEffect(() => {
    const syncToday = () => {
      const todayIso = getTodayIstIso();
      setTodayLabel(getTodayIstDisplay());
      let list = entries;
      try {
        const raw = localStorage.getItem('cr_devotions_v2');
        if (raw) {
          const parsed = JSON.parse(raw) as DevotionEntry[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const visible = parsed.filter((e) => !e.isHidden);
            if (visible.length > 0) list = visible;
          }
        }
      } catch {
        // keep builtin entries
      }
      setLiveEntries(list);
      if (list.length > 0) {
        const byDate = list.findIndex((e) => (e as any).date === todayIso || (e.dateLabel || '').includes(todayIso));
        setSelectedIdx(byDate >= 0 ? byDate : getDayOfYear(todayIso) % list.length);
      }
    };

    syncToday();
    const timer = setInterval(syncToday, 60000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncToday();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [entries]);
  const [tab, setTab] = useState<SectionTab>('devotion');
  const [language, setLanguage] = useState<Lang>('Tamil');
  const [scriptMode, setScriptMode] = useState<'native' | 'roman' | 'both'>('native');
  const [translating, setTranslating] = useState(false);
  const [trMap, setTrMap] = useState<Record<string, string>>({});
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopRef = useRef(false);

  const entry = liveEntries[selectedIdx] || liveEntries[0];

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
    return () => stopAudio();
  }, [stopAudio]);

  useEffect(() => {
    if (!entry || language === 'Tamil') return;
    const fields = [
      entry.title,
      entry.verse,
      entry.reference,
      entry.devotion,
      entry.poem,
      entry.shortStory,
      entry.commentary,
    ];
    const missing = fields.filter((t) => t && !trMap[`${language}::${t}`]);
    if (missing.length === 0) return;

    let cancelled = false;
    setTranslating(true);
    fetch('/api/praises/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: missing, targetLanguage: language }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data?.translations)) return;
        setTrMap((prev) => {
          const next = { ...prev };
          missing.forEach((orig, i) => {
            if (data.translations[i]) next[`${language}::${orig}`] = data.translations[i];
          });
          return next;
        });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [entry, language, trMap]);

  const formatDevText = (text: string) => {
    const base = tr(text);
    if (language === 'English' || scriptMode === 'native') return base;
    const roman = toDevRoman(base, language);
    if (scriptMode === 'roman') return roman;
    return `${base}\n\n${roman}`;
  };

  const tr = (text: string) => {
    if (language === 'Tamil') return text;
    return trMap[`${language}::${text}`] || text;
  };

  const handlePlay = async () => {
    if (!entry) return;
    stopAudio();
    stopRef.current = false;

    const sectionText =
      tab === 'devotion'
        ? entry.devotion
        : tab === 'poem'
        ? entry.poem
        : tab === 'story'
        ? entry.shortStory
        : entry.commentary;

    const speakContent = `${tr(entry.title)}. ${formatDevText(entry.verse)}. ${tr(sectionText)}`;
    setAudioState('loading');

    try {
      const res = await fetch('/api/praises/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: speakContent, language }),
      });
      const data = await res.json();
      const chunks: string[] = Array.isArray(data?.chunks) ? data.chunks : [];
      if (chunks.length > 0 && !stopRef.current) {
        setAudioState('playing');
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

  if (!entry) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-amber-400">🙏 Daily Devotion</h1>
          <p className="text-sm text-slate-400">
            Daily Devotion • கவிதை • சுருக்கமான கதை • பைபிளின் விளக்கவுரைகள்
          </p>
        </div>

        {/* Language Row + Audio Play/Stop */}
        <div className="flex flex-wrap items-center gap-2">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                stopAudio();
                setLanguage(l);
              }}
              className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
                language === l
                  ? 'bg-amber-400 text-[#06295c]'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {l}
            </button>
          ))}

          <span className="inline-flex items-center gap-2 rounded-full bg-[#06295c] px-3 py-1.5 border border-blue-800 ml-1">
            <span className="text-xs font-extrabold text-amber-300">🎧 Audio</span>
            <button
              type="button"
              onClick={handlePlay}
              className={`px-3 py-1 rounded-full text-xs font-extrabold ${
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
              className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                audioState !== 'idle'
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/10 text-slate-400 cursor-not-allowed'
              }`}
            >
              ⏹️ Stop
            </button>
          </span>

          {translating && (
            <span className="text-xs font-bold text-amber-300 animate-pulse">
              Translating...
            </span>
          )}
        </div>

        {/* Native | Tanglish / Romanized | Both toggle */}
        {language !== 'English' && (
          <div className="flex flex-wrap items-center gap-2">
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
                {DEV_ROMAN_LABEL[language]}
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
          </div>
        )}

        {/* Day selector */}
        <div className="flex flex-wrap gap-2">
          {liveEntries.map((e, idx) => (
            <button
              key={e.id}
              type="button"
              onClick={() => {
                stopAudio();
                setSelectedIdx(idx);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedIdx === idx
                  ? 'bg-blue-700 text-white border border-amber-400'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-600'
              }`}
            >
              {e.dateLabel}
            </button>
          ))}
        </div>

        {/* Verse Hero Card with Auto-Date & Verse-Matched Scene */}
        {(() => {
          const detected = detectDevScene(`${entry.title} ${entry.verse} ${entry.devotion}`);
          const activeScene: DevScene = sceneOverride === 'auto' ? detected : sceneOverride;
          return (
            <div className="space-y-3">
              <div
                data-keep-dark="true"
                style={{ backgroundImage: `url('/images/manna/${activeScene}.jpg'), ${DEV_SCENE_BG[activeScene]}`, backgroundSize: 'cover', backgroundPosition: 'center', color: '#ffffff' }}
                className="relative overflow-hidden rounded-3xl border border-amber-400/40 p-6 sm:p-8 space-y-3 shadow-xl"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: 'rgba(2, 6, 23, 0.48)' }}
                />
                {activeScene === 'singing' && (
                  <div aria-hidden="true" className="pointer-events-none absolute right-5 top-4 text-4xl opacity-45 select-none">
                    ♪ ♫
                  </div>
                )}
                {activeScene === 'earth' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 w-[120%] h-36 rounded-full opacity-45"
                    style={{ background: 'radial-gradient(circle, #10b981 0%, #0284c7 60%, transparent 75%)' }}
                  />
                )}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                  <span
                    data-keep-dark="true"
                    style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
                    className="inline-block px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider"
                  >
                    {todayLabel} · {activeScene}
                  </span>
                </div>
                <h2 style={{ color: '#ffffff' }} className="relative z-10 text-2xl font-extrabold">
                  {tr(entry.title)}
                </h2>
                <p style={{ color: '#fef3c7' }} className="relative z-10 text-lg sm:text-xl font-semibold leading-relaxed">
                  “{formatDevText(entry.verse)}”
                </p>
                <p style={{ color: '#f5ad42' }} className="relative z-10 text-xs font-extrabold uppercase tracking-wider">
                  — {tr(entry.reference)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {DEV_SCENES.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSceneOverride(sc.id)}
                    data-keep-dark="true"
                    style={
                      sceneOverride === sc.id
                        ? { backgroundColor: '#f5ad42', color: '#07131c', borderColor: '#d97706' }
                        : { backgroundColor: '#1e293b', color: '#f1f5f9', borderColor: '#334155' }
                    }
                    className="px-3 py-1 rounded-full text-xs font-bold border transition hover:brightness-110"
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 4 Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                stopAudio();
                setTab(t.key);
              }}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition ${
                tab === t.key
                  ? 'bg-amber-400 text-[#06295c]'
                  : 'bg-slate-900 text-slate-200 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Active Content Card */}
        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-4">
          {tab === 'devotion' && (
            <>
              <h3 className="text-xl font-extrabold text-amber-300">🙏 Daily Devotion</h3>
              <p className="text-base text-slate-200 leading-8 whitespace-pre-line">
                {formatDevText(entry.devotion)}
              </p>
            </>
          )}
          {tab === 'poem' && (
            <>
              <h3 className="text-xl font-extrabold text-amber-300">✍️ கவிதை</h3>
              <p className="text-base sm:text-lg text-amber-100 leading-9 whitespace-pre-line font-medium">
                {formatDevText(entry.poem)}
              </p>
            </>
          )}
          {tab === 'story' && (
            <>
              <h3 className="text-xl font-extrabold text-amber-300">📖 சுருக்கமான கதை</h3>
              <p className="text-base text-slate-200 leading-8 whitespace-pre-line">
                {formatDevText(entry.shortStory)}
              </p>
            </>
          )}
          {tab === 'commentary' && (
            <>
              <h3 className="text-xl font-extrabold text-amber-300">📜 பைபிளின் விளக்கவுரைகள்</h3>
              <p className="text-base text-slate-200 leading-8 whitespace-pre-line">
                {formatDevText(entry.commentary)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
