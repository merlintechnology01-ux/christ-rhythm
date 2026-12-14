'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { DevotionEntry } from '@/lib/dailyDevotionData';

const LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi', 'Kannada'] as const;
type Lang = (typeof LANGS)[number];

type SectionTab = 'devotion' | 'poem' | 'story' | 'commentary';

const TABS: { key: SectionTab; label: string; icon: string }[] = [
  { key: 'devotion', label: 'Daily Devotion', icon: '🙏' },
  { key: 'poem', label: 'கவிதை', icon: '✍️' },
  { key: 'story', label: 'சுருக்கமான கதை', icon: '📖' },
  { key: 'commentary', label: 'பைபிளின் விளக்கவுரைகள்', icon: '📜' },
];

export default function DailyDevotionClient({ entries }: { entries: DevotionEntry[] }) {
  const [liveEntries, setLiveEntries] = useState<DevotionEntry[]>(entries);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cr_devotions_v2');
      if (raw) {
        const parsed = JSON.parse(raw) as DevotionEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const visible = parsed.filter((e) => !e.isHidden);
          if (visible.length > 0) setLiveEntries(visible);
        }
      }
    } catch {
      // keep builtin entries
    }
  }, [entries]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [tab, setTab] = useState<SectionTab>('devotion');
  const [language, setLanguage] = useState<Lang>('Tamil');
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

    const speakContent = `${tr(entry.title)}. ${tr(entry.verse)}. ${tr(sectionText)}`;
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

        {/* Verse Hero Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#06295c] to-blue-950 border border-blue-800 p-6 sm:p-8 space-y-3 shadow-lg">
          <h2 className="text-2xl font-extrabold text-white">{tr(entry.title)}</h2>
          <p className="text-lg sm:text-xl text-amber-200 font-semibold leading-relaxed">
            “{tr(entry.verse)}”
          </p>
          <p className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">
            — {tr(entry.reference)}
          </p>
        </div>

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
                {tr(entry.devotion)}
              </p>
            </>
          )}
          {tab === 'poem' && (
            <>
              <h3 className="text-xl font-extrabold text-amber-300">✍️ கவிதை</h3>
              <p className="text-base sm:text-lg text-amber-100 leading-9 whitespace-pre-line font-medium">
                {tr(entry.poem)}
              </p>
            </>
          )}
          {tab === 'story' && (
            <>
              <h3 className="text-xl font-extrabold text-amber-300">📖 சுருக்கமான கதை</h3>
              <p className="text-base text-slate-200 leading-8 whitespace-pre-line">
                {tr(entry.shortStory)}
              </p>
            </>
          )}
          {tab === 'commentary' && (
            <>
              <h3 className="text-xl font-extrabold text-amber-300">📜 பைபிளின் விளக்கவுரைகள்</h3>
              <p className="text-base text-slate-200 leading-8 whitespace-pre-line">
                {tr(entry.commentary)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
