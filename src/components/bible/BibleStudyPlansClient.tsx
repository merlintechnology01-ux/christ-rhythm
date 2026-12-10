'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BIBLE_BOOKS,
  generate365DayPlan,
  generate90DayPlan,
  type BibleBook,
  type StudyDay,
} from '@/lib/biblePlans';

const PLAN_LANGS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;
type PlanLang = (typeof PLAN_LANGS)[number];

export default function BibleStudyPlansClient({ isAdmin = false }: { isAdmin?: boolean }) {
  const [tab, setTab] = useState<'365' | '90' | 'books'>('365');
  const [lang, setLang] = useState<PlanLang>('Tamil');
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState<number>(0);
  const [completed365, setCompleted365] = useState<number[]>([]);
  const [completed90, setCompleted90] = useState<number[]>([]);

  const plan365 = useMemo(() => generate365DayPlan(), []);
  const plan90 = useMemo(() => generate90DayPlan(), []);

  useEffect(() => {
    try {
      const s365 = localStorage.getItem('cr_bible_plan_365');
      const s90 = localStorage.getItem('cr_bible_plan_90');
      if (s365) setCompleted365(JSON.parse(s365));
      if (s90) setCompleted90(JSON.parse(s90));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleDay = (planType: '365' | '90', day: number) => {
    if (planType === '365') {
      setCompleted365((prev) => {
        const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
        try { localStorage.setItem('cr_bible_plan_365', JSON.stringify(next)); } catch {}
        return next;
      });
    } else {
      setCompleted90((prev) => {
        const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
        try { localStorage.setItem('cr_bible_plan_90', JSON.stringify(next)); } catch {}
        return next;
      });
    }
  };

  const getReading = (d: StudyDay, targetLang: PlanLang) => {
    switch (targetLang) {
      case 'Tamil': return d.readingTa;
      case 'Malayalam': return d.readingMl;
      case 'Telugu': return d.readingTe;
      case 'Hindi': return d.readingHi;
      case 'English':
      default:
        return d.readingEn;
    }
  };

  const getBookName = (b: BibleBook, targetLang: PlanLang) => {
    switch (targetLang) {
      case 'Tamil': return b.ta;
      case 'Malayalam': return b.ml;
      case 'Telugu': return b.te;
      case 'Hindi': return b.hi;
      case 'English':
      default:
        return b.en;
    }
  };

  const activePlan: StudyDay[] = tab === '365' ? plan365 : plan90;
  const activeCompleted = tab === '365' ? completed365 : completed90;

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
          d.readingTa.toLowerCase().includes(q) ||
          d.readingMl.toLowerCase().includes(q) ||
          d.readingTe.toLowerCase().includes(q) ||
          d.readingHi.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activePlan, tab, monthFilter, search]);

  const exportCsv = () => {
    const rows = [
      ['Day', `${lang} Reading`, 'English Reading', 'Chapters'],
      ...activePlan.map((d) => [
        `Day ${d.day}`,
        `"${getReading(d, lang)}"`,
        `"${d.readingEn}"`,
        String(d.chapterCount),
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christ-rhythm-${tab}-day-${lang.toLowerCase()}-bible-plan.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const progressPct =
    tab === 'books'
      ? 100
      : Math.round((activeCompleted.length / (tab === '365' ? 365 : 90)) * 100);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#06295c]">
              {isAdmin ? `Bible & 365/90-Day Study Plans (${lang})` : `Bible Study Plans — ${lang} (365 & 90 Days)`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Choose your language (Tamil, English, Malayalam, Telugu, Hindi) to follow the 365-day or 90-day reading plan.
            </p>
          </div>
          {tab !== 'books' && (
            <button
              type="button"
              onClick={exportCsv}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              Download {tab}-Day ({lang}) CSV
            </button>
          )}
        </div>

        {/* Language Selector */}
        <div className="flex flex-wrap gap-2">
          {PLAN_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                lang === l ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Plan Tabs */}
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
            onClick={() => setTab('books')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === 'books' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            66 Bible Books ({lang})
          </button>
        </div>

        {tab !== 'books' && (
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>
                Progress: {activeCompleted.length} / {tab === '365' ? 365 : 90} days completed
              </span>
              <span className="text-[#06295c]">{progressPct}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search day or book..."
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

      {tab === 'books' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {BIBLE_BOOKS.map((b, idx) => (
            <div
              key={b.en}
              className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-amber-600">
                  #{idx + 1} • {b.testament === 'OT' ? 'Old Testament' : 'New Testament'}
                </div>
                <div className="font-bold text-[#06295c]">{getBookName(b, lang)}</div>
                {lang !== 'English' && <div className="text-xs text-slate-500">{b.en}</div>}
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                {b.chapters} ch
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {filteredDays.map((item) => {
              const done = activeCompleted.includes(item.day);
              return (
                <label
                  key={item.day}
                  className={`flex items-start gap-4 p-4 cursor-pointer hover:bg-slate-50 transition ${
                    done ? 'bg-emerald-50/40' : ''
                  }`}
                >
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
                    </div>
                    <div className={`font-bold text-[#06295c] mt-1 ${done ? 'line-through opacity-60' : ''}`}>
                      {getReading(item, lang)}
                    </div>
                    {lang !== 'English' && (
                      <div className={`text-xs text-slate-500 mt-0.5 ${done ? 'line-through opacity-60' : ''}`}>
                        {item.readingEn}
                      </div>
                    )}
                  </div>
                </label>
              );
            })}
            {filteredDays.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">
                No matching days found for &ldquo;{search}&rdquo;.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
