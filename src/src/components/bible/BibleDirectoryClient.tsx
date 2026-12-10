'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BIBLE_BOOKS, type BibleBook } from '@/lib/biblePlans';

const LANG_OPTIONS = ['Tamil', 'English', 'Malayalam', 'Telugu', 'Hindi'] as const;
type BibleLang = (typeof LANG_OPTIONS)[number];

const BOOK_NAMES_EXTRA: Record<string, { ml: string; te: string; hi: string }> = {
  Genesis: { ml: 'ഉല്പത്തി', te: 'ఆదికాండము', hi: 'उत्पत्ति' },
  Exodus: { ml: 'പുറപ്പാട്', te: 'నిర్గమకాండము', hi: 'निर्गमन' },
  Leviticus: { ml: 'ലേവ്യപുസ്തകം', te: 'లేవీయకాండము', hi: 'लैव्यव्यवस्था' },
  Numbers: { ml: 'സംഖ്യാപുസ്തകം', te: 'సంఖ్యాకాండము', hi: 'गिनती' },
  Deuteronomy: { ml: 'ആവർത്തനം', te: 'ద్వితీయోపదేశకాండము', hi: 'व्यवस्थाविवरण' },
  Psalms: { ml: 'സങ്കീർത്തനങ്ങൾ', te: 'కీర్తనల గ్రంథము', hi: 'भजन संहिता' },
  Proverbs: { ml: 'സദൃശവാക്യങ്ങൾ', te: 'సామెతలు', hi: 'नीतिवचन' },
  Isaiah: { ml: 'യെശയ്യാ', te: 'యెషయా', hi: 'यशायाह' },
  Matthew: { ml: 'മത്തായി', te: 'మత్తయి', hi: 'मत्ती' },
  Mark: { ml: 'മർക്കോസ്', te: 'మార్కు', hi: 'मरकुस' },
  Luke: { ml: 'ലൂക്കോസ്', te: 'లూకా', hi: 'लूका' },
  John: { ml: 'യോഹന്നാൻ', te: 'యోహాను', hi: 'यूहन्ना' },
  Acts: { ml: 'അപ്പൊസ്തലന്മാരുടെ പ്രവൃത്തികൾ', te: 'అపొస్తలుల కార్యములు', hi: 'प्रेरितों के काम' },
  Romans: { ml: 'റോമർ', te: 'రోమీయులకు', hi: 'रोमियों' },
  Revelation: { ml: 'വെളിപ്പാട്', te: 'ప్రకటన గ్రంథము', hi: 'प्रकाशितवाक्य' },
};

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
      `/api/bible?book=${encodeURIComponent(selectedBook.en)}&chapter=${chapter}&lang=${encodeURIComponent(lang)}`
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
    const extra = BOOK_NAMES_EXTRA[b.en];
    if (lang === 'Malayalam' && extra) return extra.ml;
    if (lang === 'Telugu' && extra) return extra.te;
    if (lang === 'Hindi' && extra) return extra.hi;
    return b.en;
  };

  const filteredBooks = BIBLE_BOOKS.filter((b) => {
    if (testament !== 'ALL' && b.testament !== testament) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      b.en.toLowerCase().includes(q) ||
      b.ta.toLowerCase().includes(q) ||
      getLocalizedName(b).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#06295c]">
              {lang} Holy Bible (All 66 Books)
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Switch between Tamil, English, Malayalam, Telugu, and Hindi Bibles or open your daily study plan.
            </p>
          </div>
          <Link
            href="/bible-plan"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
          >
            Open 365 &amp; 90-Day Study Plans &rarr;
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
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

        <div className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any Bible book..."
            className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={testament}
            onChange={(e) => setTestament(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="ALL">All 66 Books</option>
            <option value="OT">Old Testament (39)</option>
            <option value="NT">New Testament (27)</option>
          </select>
        </div>
      </div>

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
                {selectedBook.en} {chapter} ({lang} Bible View)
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
            <div className="py-12 text-center text-sm text-slate-500">Loading chapter...</div>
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
              Chapter preview unavailable offline. Use the 365 &amp; 90-day study plan above to track your daily reading!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
