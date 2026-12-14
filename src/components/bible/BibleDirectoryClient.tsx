'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BIBLE_BOOKS, type BibleBook } from '@/lib/biblePlans';

const LANG_OPTIONS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi', 'Kannada'] as const;
type BibleLang = (typeof LANG_OPTIONS)[number];

const QUICK_BOXES = [
  {
    title: 'The Bible of New Year',
    href: '/songs?section=New+Year',
    gradient: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
    subtitle: 'New Year Verses & Songs',
  },
  {
    title: 'The Bible of Game',
    href: '/kids',
    gradient: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
    subtitle: 'Kids Games & Puzzles',
  },
  {
    title: 'Daily Bible Quiz',
    href: '/quiz',
    gradient: 'linear-gradient(135deg, #1d4ed8 0%, #4338ca 100%)',
    subtitle: 'Test Your Scripture',
  },
  {
    title: 'Today Verses',
    href: '/daily-manna',
    gradient: 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)',
    subtitle: 'Daily Manna Promise',
  },
  {
    title: 'Today Image',
    href: '/daily-manna?tab=makeover',
    gradient: 'linear-gradient(135deg, #be123c 0%, #9f1239 100%)',
    subtitle: 'Verse Image Makeover',
  },
];

const PLAN_LINKS = [
  { label: '365 Days Plan', href: '/bible-plan' },
  { label: '90 Days Plan', href: '/bible-plan?plan=90' },
  { label: '66 Days Plan', href: '/bible-plan?plan=66' },
];

export default function BibleDirectoryClient({ initialLang = 'Tamil' }: { initialLang?: string }) {
  const normalizedInit = (LANG_OPTIONS.find((l) => l.toLowerCase() === initialLang.toLowerCase()) || 'Tamil') as BibleLang;
  const [lang, setLang] = useState<BibleLang>(normalizedInit);
  const [testament, setTestament] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS[0]);
  const [chapter, setChapter] = useState<number>(1);
  const [verses, setVerses] = useState<{ verse: number; text: string }[]>([]);
  const [loadingChapter, setLoadingChapter] = useState(false);

  useEffect(() => {
    setLang(normalizedInit);
  }, [normalizedInit]);

  useEffect(() => {
    let active = true;
    setLoadingChapter(true);
    fetch(
      `/api/bible?book=${encodeURIComponent(selectedBook.en)}&chapter=${chapter}&lang=${encodeURIComponent(lang)}`,
      { cache: 'no-store' }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.verses)) {
          setVerses(data.verses.map((v: any) => ({ verse: v.verse, text: String(v.text || '').trim() })));
        } else {
          setVerses([]);
        }
      })
      .catch(() => active && setVerses([]))
      .finally(() => active && setLoadingChapter(false));
    return () => {
      active = false;
    };
  }, [selectedBook, chapter, lang]);

  const getLocalizedName = (b: BibleBook) => {
    if (lang === 'Tamil') return b.ta;
    if (lang === 'Malayalam') return b.ml;
    if (lang === 'Telugu') return b.te;
    if (lang === 'Hindi') return b.hi;
    if (lang === 'Kannada') return (b as BibleBook & { kn?: string }).kn || b.en;
    return b.en;
  };

  const filteredBooks = BIBLE_BOOKS.filter((b) => {
    if (testament !== 'ALL' && b.testament !== testament) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      b.en.toLowerCase().includes(q) ||
      b.ta.toLowerCase().includes(q) ||
      b.ml.toLowerCase().includes(q) ||
      b.te.toLowerCase().includes(q) ||
      b.hi.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
        {/* 1. Holy Bible Title at Top */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#06295c]">
            Holy Bible
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {lang} Bible — All 66 Books (Tamil · English · Malayalam · Telugu · Hindi · Kannada)
          </p>
        </div>

        {/* 2. 5 Feature Boxes (5 columns on desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {QUICK_BOXES.map((box) => (
            <Link
              key={box.title}
              href={box.href}
              data-keep-dark="true"
              style={{ background: box.gradient, color: '#ffffff' }}
              className="rounded-2xl p-4 flex flex-col justify-between min-h-[96px] shadow-md hover:scale-[1.02] transition"
            >
              <span
                style={{ color: '#ffffff' }}
                className="text-sm font-extrabold leading-snug"
              >
                {box.title}
              </span>
              <span
                style={{ color: 'rgba(255,255,255,0.85)' }}
                className="text-[11px] font-medium mt-2"
              >
                {box.subtitle} →
              </span>
            </Link>
          ))}
        </div>

        {/* 3. Centered Search Bar */}
        <div className="max-w-2xl mx-auto w-full flex flex-col sm:flex-row gap-2.5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any Bible book..."
            className="flex-1 px-5 py-2.5 rounded-full border border-slate-300 text-sm text-center sm:text-left shadow-sm focus:outline-none focus:border-[#06295c]"
          />
          <select
            value={testament}
            onChange={(e) => setTestament(e.target.value as any)}
            className="px-4 py-2.5 rounded-full border border-slate-300 text-xs sm:text-sm bg-white font-semibold text-slate-700"
          >
            <option value="ALL">All 66 Books</option>
            <option value="OT">Old Testament (39)</option>
            <option value="NT">New Testament (27)</option>
          </select>
        </div>

        {/* 4. 365 Days / 90 Days / 66 Days Navbar */}
        <nav className="flex flex-wrap items-center justify-center gap-2 border-y border-slate-100 py-3">
          {PLAN_LINKS.map((p) => (
            <Link
              key={p.label}
              href={p.href}
              className="px-5 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-extrabold shadow-sm transition"
            >
              {p.label}
            </Link>
          ))}
        </nav>

        {/* 5. 6-Language Switcher */}
        <div className="flex flex-wrap justify-center gap-2">
          {LANG_OPTIONS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                lang === l ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {l} Bible
            </button>
          ))}
        </div>
      </div>

      {/* Books List & Chapter Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 max-h-[620px] overflow-y-auto space-y-2">
          {filteredBooks.map((b) => {
            const active = selectedBook.en === b.en;
            return (
              <button
                key={b.en}
                type="button"
                onClick={() => {
                  setSelectedBook(b);
                  setChapter(1);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between transition ${
                  active ? 'bg-[#06295c] text-white' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold text-sm">{getLocalizedName(b)}</div>
                  {lang !== 'English' && (
                    <div className={`text-xs ${active ? 'text-blue-200' : 'text-slate-500'}`}>
                      {b.en}
                    </div>
                  )}
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {b.chapters} ch
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#06295c]">
                {getLocalizedName(selectedBook)} — Chapter {chapter}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedBook.en} {chapter} ({lang} Bible)
              </p>
            </div>
            <select
              value={chapter}
              onChange={(e) => setChapter(Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((c) => (
                <option key={c} value={c}>
                  Chapter {c}
                </option>
              ))}
            </select>
          </div>

          {loadingChapter ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading {lang} chapter...</div>
          ) : verses.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 text-sm leading-relaxed text-slate-800">
              {verses.map((v) => (
                <p key={v.verse}>
                  <span className="font-extrabold text-[#06295c] mr-2">{v.verse}.</span>
                  {v.text}
                </p>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-slate-500">
              Could not load chapter right now. Please try another chapter or language.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
