'use client';

import { useEffect, useMemo, useState } from 'react';

interface DbVerse {
  id: number | string;
  verse: string;
  reference: string;
  devotional?: string | null;
  verseDate?: string | null;
  category?: string;
  status?: 'PUBLISHED' | 'HIDDEN';
}

interface StoredCalendarVerse {
  id: string;
  date: string;
  category?: string;
  reference: string;
  verse: string;
  status?: 'PUBLISHED' | 'HIDDEN';
}

const DAILY_MANNA_STORAGE_KEY = 'cr_daily_manna_365_v1';
const PAGE_SIZE = 20;

const CATEGORIES = [
  { id: 'Popular', label: 'All' },
  { id: 'Birthday', label: 'Birthday பிறந்தநாள்' },
  { id: 'Love', label: 'Love அன்பு' },
  { id: 'Comfort', label: 'Comfort ஆறுதல்' },
  { id: 'Strength', label: 'Strength பெலன்' },
  { id: 'Blessing', label: 'Blessing ஆசீர்வாதம்' },
  { id: 'Wedding', label: 'Wedding திருமணம்' },
  { id: 'Peace', label: 'Peace சமாதானம்' },
];

const BUILTIN_VERSES = [
  {
    category: 'Popular',
    reference: 'எரேமியா 17:7-8',
    verse: 'கர்த்தர்மேல் நம்பிக்கைவைத்து, கர்த்தரைத் தன் நம்பிக்கையாகக்கொண்டிருக்கிற மனுஷன் பாக்கியவான். அவன் தண்ணீரண்டையிலே நாட்டப்பட்டதும், கால்வாய் ஓரமாகத் தன்வேர்களை விடுகிறதுமான மரத்தைப்போலிருப்பான்.',
  },
  {
    category: 'Popular',
    reference: 'யோவான் 3:16',
    verse: 'தேவன், தம்முடைய ஒரேபேறான குமாரனை விசுவாசிக்கிறவன் எவனோ அவன் கெட்டுப்போகாமல் நித்தியஜீவனை அடையும்படிக்கு, அவரைத் தந்தருளி, இவ்வளவாய் உலகத்தில் அன்புகூர்ந்தார்.',
  },
  {
    category: 'Comfort',
    reference: 'சங்கீதம் 23:1',
    verse: 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.',
  },
  {
    category: 'Birthday',
    reference: 'எண்ணாகமம் 6:24-25',
    verse: 'கர்த்தர் உன்னை ஆசீர்வதித்து, உன்னைக் காக்கக்கடவர்; கர்த்தர் தம்முடைய முகத்தை உன்மேல் பிரகாசிக்கப்பண்ணி, உன்மேல் கிருபையாயிருக்கக்கடவர்.',
  },
  {
    category: 'Love',
    reference: '1 கொரிந்தியர் 13:4',
    verse: 'அன்பு நீடிய சாந்தமும் தயவுமுள்ளது; அன்புக்குப் பொறாமையில்லை; அன்பு தன்னைப் புகழாது, இறுமாப்பாயிராது.',
  },
  {
    category: 'Strength',
    reference: 'பிலிப்பியர் 4:13',
    verse: 'என்னைப் பெலப்படுத்துகிற கிறிஸ்துவினாலே எல்லாவற்றையுஞ்செய்ய எனக்குப் பெலனுண்டு.',
  },
  {
    category: 'Blessing',
    reference: 'சங்கீதம் 121:8',
    verse: 'கர்த்தர் உன் போக்கையும் உன் வரத்தையும் இதுமுதற்கொண்டு என்றைக்கும் காப்பார்.',
  },
  {
    category: 'Wedding',
    reference: 'பிரசங்கி 4:9',
    verse: 'ஒண்டியாயிருப்பதிலும் இருவர் கூடியிருப்பது நலம்; அவர்களுடைய பிரயாசத்தினால் அவர்களுக்கு நல்ல பலனுண்டாகும்.',
  },
  {
    category: 'Peace',
    reference: 'யோவான் 14:27',
    verse: 'சமாதானத்தை உங்களுக்கு வைத்துப்போகிறேன், என்னுடைய சமாதானத்தையே உங்களுக்குக் கொடுக்கிறேன்.',
  },
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function splitBilingual(text: string): string[] {
  return (text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default function DailyMannaClient({ initialVerses }: { initialVerses: DbVerse[] }) {
  const fallbackFirst = initialVerses[0] || BUILTIN_VERSES[0];

  const [dayMode, setDayMode] = useState(false);
  const [calendarVerses, setCalendarVerses] = useState<DbVerse[]>([]);
  const [selectedCat, setSelectedCat] = useState('Popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [todayVerse, setTodayVerse] = useState(fallbackFirst.verse);
  const [todayRef, setTodayRef] = useState(fallbackFirst.reference);
  const [todayDate, setTodayDate] = useState<string | null>(null);

  useEffect(() => {
    const syncTheme = () => {
      try {
        const isLight =
          localStorage.getItem('cr-theme') === 'light' ||
          document.documentElement.classList.contains('cr-light');
        setDayMode(isLight);
      } catch {}
    };

    const loadCalendar = () => {
      try {
        const raw = localStorage.getItem(DAILY_MANNA_STORAGE_KEY);
        if (!raw) {
          setCalendarVerses([]);
          return;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
          setCalendarVerses([]);
          return;
        }
        const published = (parsed as StoredCalendarVerse[])
          .filter((item) => item && item.status !== 'HIDDEN' && item.verse && item.verse.trim())
          .map((item) => ({
            id: item.id,
            verse: item.verse.trim(),
            reference: (item.reference || '').trim(),
            verseDate: item.date || null,
            category: item.category || 'Popular',
            status: item.status || 'PUBLISHED',
          }));

        setCalendarVerses(published);

        if (published.length > 0) {
          const today = getTodayIso();
          const match = published.find((v) => v.verseDate === today) || published[0];
          setTodayVerse(match.verse);
          setTodayRef(match.reference);
          setTodayDate(match.verseDate || null);
        }
      } catch {
        setCalendarVerses([]);
      }
    };

    syncTheme();
    loadCalendar();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('storage', () => {
      syncTheme();
      loadCalendar();
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const allDisplayVerses = useMemo<DbVerse[]>(() => {
    if (calendarVerses.length > 0) return calendarVerses;
    if (initialVerses.length > 0) return initialVerses;
    return BUILTIN_VERSES.map((v, i) => ({
      id: `builtin-${i}`,
      verse: v.verse,
      reference: v.reference,
      category: v.category,
    }));
  }, [calendarVerses, initialVerses]);

  const filteredVerses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDisplayVerses.filter((v) => {
      const catOk =
        selectedCat === 'Popular' ||
        !v.category ||
        v.category.toLowerCase() === selectedCat.toLowerCase();
      if (!catOk) return false;
      if (!q) return true;
      return (
        (v.reference || '').toLowerCase().includes(q) ||
        (v.verse || '').toLowerCase().includes(q) ||
        (v.verseDate || '').toLowerCase().includes(q)
      );
    });
  }, [allDisplayVerses, selectedCat, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredVerses.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedVerses = filteredVerses.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [selectedCat, searchQuery]);

  const todayParts = splitBilingual(todayVerse);
  const pageBg = dayMode ? 'bg-[#f8f9fb] text-[#111827]' : 'bg-[#0f1115] text-white';
  const cardBg = dayMode ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#14161c] border-slate-800';
  const inputBg = dayMode
    ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
    : 'bg-[#14161c] border-slate-800 text-white placeholder:text-slate-500';
  const subText = dayMode ? 'text-slate-500' : 'text-slate-400';

  return (
    <div className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 transition-colors ${pageBg}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Clean Header */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">Daily Manna</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Daily Manna</h1>
        </div>

        {/* Today's Verse Card */}
        <div className={`rounded-2xl border p-6 sm:p-8 space-y-3 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`text-xs font-bold tracking-wider uppercase ${subText}`}>
              TODAY&apos;S MANNA ·{' '}
              <span className="text-[#f5ad42] whitespace-nowrap">{todayRef}</span>
            </p>
            {todayDate && (
              <span className={`text-xs font-semibold whitespace-nowrap ${subText}`}>
                {todayDate}
              </span>
            )}
          </div>
          {todayParts.length > 1 ? (
            <div className="space-y-3">
              <p className="text-lg sm:text-2xl font-extrabold leading-relaxed">{todayParts[0]}</p>
              <p className={`text-sm sm:text-base font-medium leading-relaxed ${subText}`}>
                “{todayParts.slice(1).join(' ')}”
              </p>
            </div>
          ) : (
            <p className="text-lg sm:text-2xl font-extrabold leading-relaxed">{todayVerse}</p>
          )}
        </div>

        {/* 365 Calendar Verses */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-extrabold">
              {calendarVerses.length > 0
                ? `365 Calendar Verses (${filteredVerses.length})`
                : 'Daily Verses'}
            </h2>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Tamil, English, or date..."
              className={`w-full sm:w-72 rounded-xl border px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#3b2a82] ${inputBg}`}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCat(c.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold border transition ${
                  selectedCat === c.id
                    ? dayMode
                      ? 'bg-[#3b2a82]/10 border-[#3b2a82] text-[#3b2a82]'
                      : 'bg-indigo-600/30 border-indigo-400 text-white'
                    : dayMode
                    ? 'bg-white border-slate-200 text-slate-700'
                    : 'bg-[#14161c] border-slate-800 text-slate-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pagedVerses.map((v) => {
              const parts = splitBilingual(v.verse);
              return (
                <div key={String(v.id)} className={`rounded-2xl border p-5 space-y-2.5 ${cardBg}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#f5ad42]">{v.reference}</span>
                    {v.verseDate && (
                      <span className={`text-[11px] font-semibold whitespace-nowrap ${subText}`}>
                        {v.verseDate}
                      </span>
                    )}
                  </div>
                  {parts.length > 1 ? (
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold leading-relaxed">{parts[0]}</p>
                      <p className={`text-xs leading-relaxed ${subText}`}>
                        “{parts.slice(1).join(' ')}”
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm font-semibold leading-relaxed">{v.verse}</p>
                  )}
                  {v.devotional && <p className={`text-xs leading-relaxed ${subText}`}>{v.devotional}</p>}
                  {v.category && (
                    <div className="pt-1">
                      <span className={`text-[11px] font-medium ${subText}`}>{v.category}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className={`rounded-lg border px-4 py-1.5 text-xs font-bold disabled:opacity-40 ${cardBg}`}
              >
                ← Prev
              </button>
              <span className={`text-xs font-semibold ${subText}`}>
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className={`rounded-lg border px-4 py-1.5 text-xs font-bold disabled:opacity-40 ${cardBg}`}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
