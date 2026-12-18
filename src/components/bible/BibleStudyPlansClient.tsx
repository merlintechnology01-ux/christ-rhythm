'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  BIBLE_BOOKS,
  generate365DayPlan,
  generate90DayPlan,
  type StudyDay,
} from '@/lib/biblePlans';
import { transliterateLyrics } from '@/lib/transliterate';

const PLAN_LANGS = [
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
type PlanLang = (typeof PLAN_LANGS)[number];

const ROMAN_LABEL: Record<PlanLang, string> = {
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

function generate60DayPlan(): StudyDay[] {
  const allChapters: { en: string; ta: string; ch: number }[] = [];
  for (const b of BIBLE_BOOKS) {
    for (let c = 1; c <= b.chapters; c++) {
      allChapters.push({ en: b.en, ta: b.ta, ch: c });
    }
  }
  const total = allChapters.length;
  const days = 60;
  const perDay = Math.floor(total / days);
  const rem = total % days;
  const plan: StudyDay[] = [];
  let idx = 0;

  for (let d = 1; d <= days; d++) {
    const count = perDay + (d <= rem ? 1 : 0);
    const slice = allChapters.slice(idx, idx + count);
    idx += count;
    if (slice.length === 0) break;
    const first = slice[0];
    const last = slice[slice.length - 1];
    const readingEn =
      first.en === last.en
        ? `${first.en} ${first.ch}${first.ch === last.ch ? '' : `–${last.ch}`}`
        : `${first.en} ${first.ch} – ${last.en} ${last.ch}`;
    const readingTa =
      first.ta === last.ta
        ? `${first.ta} ${first.ch}${first.ch === last.ch ? '' : `–${last.ch}`}`
        : `${first.ta} ${first.ch} – ${last.ta} ${last.ch}`;
    plan.push({ day: d, readingEn, readingTa, readingMl: readingEn, readingTe: readingEn, readingHi: readingEn, chapterCount: slice.length } as StudyDay);
  }
  return plan;
}

export default function BibleStudyPlansClient({ isAdmin = false }: { isAdmin?: boolean }) {
  const [tab, setTab] = useState<'365' | '90' | '60' | 'books'>('365');
  const [lang, setLang] = useState<PlanLang>('Tamil');
  const [scriptMode, setScriptMode] = useState<'native' | 'roman' | 'both'>('native');
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState<number>(0);
  const [completed365, setCompleted365] = useState<number[]>([]);
  const [completed90, setCompleted90] = useState<number[]>([]);
  const [completed60, setCompleted60] = useState<number[]>([]);

  const plan365 = useMemo(() => generate365DayPlan(), []);
  const plan90 = useMemo(() => generate90DayPlan(), []);
  const plan60 = useMemo(() => generate60DayPlan(), []);

  useEffect(() => {
    try {
      const s365 = localStorage.getItem('cr_bible_plan_365');
      const s90 = localStorage.getItem('cr_bible_plan_90');
      const s60 = localStorage.getItem('cr_bible_plan_60');
      if (s365) setCompleted365(JSON.parse(s365));
      if (s90) setCompleted90(JSON.parse(s90));
      if (s60) setCompleted60(JSON.parse(s60));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleDay = (planType: '365' | '90' | '60', day: number) => {
    if (planType === '365') {
      setCompleted365((prev) => {
        const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
        try { localStorage.setItem('cr_bible_plan_365', JSON.stringify(next)); } catch {}
        return next;
      });
    } else if (planType === '90') {
      setCompleted90((prev) => {
        const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
        try { localStorage.setItem('cr_bible_plan_90', JSON.stringify(next)); } catch {}
        return next;
      });
    } else {
      setCompleted60((prev) => {
        const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
        try { localStorage.setItem('cr_bible_plan_60', JSON.stringify(next)); } catch {}
        return next;
      });
    }
  };

  const activePlan: StudyDay[] = tab === '365' ? plan365 : tab === '90' ? plan90 : plan60;
  const activeCompleted = tab === '365' ? completed365 : tab === '90' ? completed90 : completed60;
  const totalDays = tab === '365' ? 365 : tab === '90' ? 90 : 60;

  const filteredDays = useMemo(() => {
    return activePlan.filter((d) => {
      if (tab === '365' && monthFilter > 0) {
        const startDay = (monthFilter - 1) * 30 + 1;
        const endDay = monthFilter === 12 ? 365 : monthFilter * 30;
        if (d.day < startDay || d.day > endDay) return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          `day ${d.day}`.includes(q) ||
          d.readingEn.toLowerCase().includes(q) ||
          d.readingTa.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activePlan, tab, monthFilter, search]);

  const exportCsv = () => {
    const rows = [
      ['Day', 'Language', 'Script Mode', 'English Reading', 'Tamil Reading', 'Chapters'],
      ...activePlan.map((d) => [
        `Day ${d.day}`,
        lang,
        scriptMode,
        `"${d.readingEn}"`,
        `"${d.readingTa}"`,
        String(d.chapterCount),
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christ-rhythm-${tab}-day-bible-study-plan-${lang.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const progressPct =
    tab === 'books' ? 100 : Math.min(100, Math.round((activeCompleted.length / totalDays) * 100));

  const formatReading = (en: string, ta: string) => {
    if (lang === 'English') return { primary: en, secondary: '' };
    const roman = transliterateLyrics(ta, 'Tamil');
    if (lang === 'Tamil') {
      if (scriptMode === 'roman') return { primary: roman, secondary: en };
      if (scriptMode === 'both') return { primary: `${ta} (${roman})`, secondary: en };
      return { primary: ta, secondary: en };
    }
    if (scriptMode === 'roman') return { primary: `${en} (${ROMAN_LABEL[lang]})`, secondary: roman };
    if (scriptMode === 'both') return { primary: `${en} — ${lang} + ${ROMAN_LABEL[lang]}`, secondary: ta };
    return { primary: en, secondary: `${lang}: Open Bible reader to read in ${lang}` };
  };

  const readHref = `/bible?lang=${encodeURIComponent(lang)}&mode=${scriptMode}`;

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#06295c]">
              {isAdmin
                ? `Bible Study Plans (${lang})`
                : `Bible Study Plans — 365, 90 & 60 Days (${lang})`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Complete 66-book reading plans (1,189 chapters) in all 10 languages with Native, {ROMAN_LABEL[lang]}, and Both modes.
            </p>
          </div>
          {tab !== 'books' && (
            <button
              type="button"
              onClick={exportCsv}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              Download {tab}-Day CSV
            </button>
          )}
        </div>

        {/* 10 Language Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {PLAN_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                setLang(l);
                if (l === 'English') setScriptMode('native');
              }}
              data-keep-dark="true"
              style={
                lang === l
                  ? { backgroundColor: '#f5ad42', color: '#07131c' }
                  : { backgroundColor: '#e2e8f0', color: '#0f172a' }
              }
              className="px-3 py-1 rounded-full text-xs font-bold transition hover:brightness-95"
            >
              {l}
            </button>
          ))}
        </div>

        {/* Native | Tanglish/Romanized | Both rounded pill */}
        {lang !== 'English' && (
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
              {lang}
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
              {ROMAN_LABEL[lang]}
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

        {/* Plan Tabs: 365 / 90 / 60 / 66 Books */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setTab('365'); setMonthFilter(0); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === '365' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            365-Day Study Plan (1 Year)
          </button>
          <button
            type="button"
            onClick={() => { setTab('90'); setMonthFilter(0); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === '90' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            90-Day Intensive Plan (3 Months)
          </button>
          <button
            type="button"
            onClick={() => { setTab('60'); setMonthFilter(0); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === '60' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            60-Day Express Plan (2 Months)
          </button>
          <button
            type="button"
            onClick={() => setTab('books')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === 'books' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            66 Bible Books (10 Languages)
          </button>
        </div>

        {tab !== 'books' && (
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>
                Progress: {activeCompleted.length} / {totalDays} days completed
              </span>
              <span className="text-[#06295c]">{progressPct}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {progressPct === 100 && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800">
                🎉 Congratulations! You completed the {tab}-Day Bible Study Plan ({lang})!
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search day or book (e.g., Psalms, சங்கீதம், Day 12)..."
                className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              {tab === '365' && (
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(Number(e.target.value))}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value={0}>All 12 Months</option>
                  {Array.from({ length: 12 }, (_, idx) => (
                    <option key={idx + 1} value={idx + 1}>
                      Month {idx + 1} (Days {idx * 30 + 1}–{idx === 11 ? 365 : (idx + 1) * 30})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {tab === 'books' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {BIBLE_BOOKS.map((b, idx) => {
            const disp = formatReading(b.en, b.ta);
            return (
              <div
                key={b.en}
                className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold text-amber-600">
                    #{idx + 1} • {b.testament === 'OT' ? 'Old Testament' : 'New Testament'}
                  </div>
                  <div className="font-bold text-[#06295c]">{disp.primary}</div>
                  {disp.secondary && <div className="text-sm text-slate-600">{disp.secondary}</div>}
                </div>
                <Link
                  href={readHref}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-400 text-slate-700 hover:text-[#07131c] text-xs font-bold shrink-0 transition"
                >
                  {b.chapters} ch →
                </Link>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {filteredDays.map((item) => {
              const done = activeCompleted.includes(item.day);
              const disp = formatReading(item.readingEn, item.readingTa);
              return (
                <div
                  key={item.day}
                  className={`flex items-start justify-between gap-4 p-4 hover:bg-slate-50 transition ${
                    done ? 'bg-emerald-50/40' : ''
                  }`}
                >
                  <label className="flex items-start gap-4 flex-1 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleDay(tab, item.day)}
                      className="mt-1 h-4 w-4 accent-[#06295c]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#06295c] text-white text-xs font-bold">
                          Day {item.day}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {item.chapterCount} chapters
                        </span>
                        {done && (
                          <span className="text-xs font-bold text-emerald-700">✓ Completed</span>
                        )}
                      </div>
                      <div className={`font-bold text-slate-900 mt-1 ${done ? 'line-through opacity-60' : ''}`}>
                        {disp.primary}
                      </div>
                      {disp.secondary && (
                        <div className={`text-sm text-[#06295c] mt-0.5 ${done ? 'line-through opacity-60' : ''}`}>
                          {disp.secondary}
                        </div>
                      )}
                    </div>
                  </label>
                  <Link
                    href={readHref}
                    className="px-3 py-1.5 rounded-lg bg-[#06295c] hover:bg-blue-900 text-white text-xs font-bold shrink-0 transition"
                  >
                    Read in {lang === 'English' ? 'English' : scriptMode === 'roman' ? ROMAN_LABEL[lang] : scriptMode === 'both' ? `${lang}+${ROMAN_LABEL[lang]}` : lang} →
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
