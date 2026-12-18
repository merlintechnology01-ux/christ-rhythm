'use client';

const ADMIN_MANNA_LANGS = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'] as const;



import { useEffect, useMemo, useRef, useState } from 'react';

type VerseItem = {
  id: string;
  date: string; // YYYY-MM-DD
  category: string;
  reference: string;
  verse: string;
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_daily_manna_365_v1';

const CATEGORIES = [
  'Popular',
  'Birthday',
  'Love',
  'Comfort',
  'Strength',
  'Blessing',
  'Wedding',
  'Peace',
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const THEMES = [
  { id: 'navy', label: 'Royal Teal', bg: 'linear-gradient(135deg,#07131c,#0b2230,#134e4a)', color: '#ffffff' },
  { id: 'gold', label: 'Warm Gold', bg: 'linear-gradient(135deg,#451a03,#92400e,#b45309)', color: '#fef3c7' },
  { id: 'emerald', label: 'Forest Green', bg: 'linear-gradient(135deg,#064e3b,#047857,#0f766e)', color: '#ecfdf5' },
  { id: 'rose', label: 'Dawn Rose', bg: 'linear-gradient(135deg,#4c0519,#9f1239,#be123c)', color: '#fff1f2' },
];

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(dateStr: string, offset: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function makeDefaultVerses(): VerseItem[] {
  const today = getTodayStr();
  return [
    {
      id: 'v-today',
      date: today,
      category: 'Popular',
      reference: 'எரேமியா 17:7-8',
      verse: 'கர்த்தர்மேல் நம்பிக்கைவைத்து, கர்த்தரைத் தன் நம்பிக்கையாகக்கொண்டிருக்கிற மனுஷன் பாக்கியவான். அவன் தண்ணீரண்டையிலே நாட்டப்பட்டதும், கால்வாய் ஓரமாகத் தன்வேர்களை விடுகிறதுமான மரத்தைப்போலிருப்பான்.',
      status: 'PUBLISHED',
    },
    {
      id: 'v-tomorrow',
      date: addDays(today, 1),
      category: 'Comfort',
      reference: 'சங்கீதம் 23:1',
      verse: 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.',
      status: 'PUBLISHED',
    },
    {
      id: 'v-day2',
      date: addDays(today, 2),
      category: 'Strength',
      reference: 'பிலிப்பியர் 4:13',
      verse: 'என்னைப் பெலப்படுத்துகிற கிறிஸ்துவினாலே எல்லாவற்றையுஞ்செய்ய எனக்குப் பெலனுண்டு.',
      status: 'PUBLISHED',
    },
    {
      id: 'v-day3',
      date: addDays(today, 3),
      category: 'Peace',
      reference: 'யோவான் 14:27',
      verse: 'சமாதானத்தை உங்களுக்கு வைத்துப்போகிறேன், என்னுடைய சமாதானத்தையே உங்களுக்குக் கொடுக்கிறேன்.',
      status: 'PUBLISHED',
    },
  ];
}

export default function DailyMannaClient() {
  const todayStr = useMemo(() => getTodayStr(), []);
  const nowYear = useMemo(() => new Date().getFullYear(), []);
  const nowMonth = useMemo(() => new Date().getMonth(), []);

  const [verses, setVerses] = useState<VerseItem[]>(() => makeDefaultVerses());
  const [tab, setTab] = useState<'calendar' | 'list' | 'makeover'>('calendar');
  const [calYear, setCalYear] = useState(nowYear);
  const [calMonth, setCalMonth] = useState(nowMonth);
  const [selectedDate, setSelectedDate] = useState(todayStr);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formDate, setFormDate] = useState(todayStr);
  const [formCat, setFormCat] = useState('Popular');
  const [formRef, setFormRef] = useState('');
  const [formVerse, setFormVerse] = useState('');
  const [trLang, setTrLang] = useState<string>('Tamil');
  const [trBusy, setTrBusy] = useState(false);
  const [formStatus, setFormStatus] = useState<'PUBLISHED' | 'HIDDEN'>('PUBLISHED');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');

  // Makeover state
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [previewRef, setPreviewRef] = useState('');
  const [previewVerse, setPreviewVerse] = useState('');
  const formBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setVerses(parsed);
          const todayItem = parsed.find((v: VerseItem) => v.date === todayStr && v.status === 'PUBLISHED');
          if (todayItem) {
            setPreviewRef(todayItem.reference);
            setPreviewVerse(todayItem.verse);
          }
          return;
        }
      }
      const defaults = makeDefaultVerses();
      setPreviewRef(defaults[0].reference);
      setPreviewVerse(defaults[0].verse);
    } catch {
      // ignore
    }
  }, [todayStr]);

  const byDate = useMemo(() => {
    const map: Record<string, VerseItem> = {};
    for (const v of verses) {
      map[v.date] = v;
    }
    return map;
  }, [verses]);

  const todaysVerse = useMemo(() => {
    const exact = verses.find((v) => v.date === todayStr && v.status === 'PUBLISHED');
    return exact || verses.find((v) => v.status === 'PUBLISHED') || verses[0] || null;
  }, [verses, todayStr]);

  const persist = (next: VerseItem[]) => {
    setVerses(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const pickDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setFormDate(dateStr);
    const existing = byDate[dateStr];
    if (existing) {
      setEditingId(existing.id);
      setFormCat(existing.category);
      setFormRef(existing.reference);
      setFormVerse(existing.verse);
      setFormStatus(existing.status);
    } else {
      setEditingId(null);
      setFormCat('Popular');
      setFormRef('');
      setFormVerse('');
      setFormStatus('PUBLISHED');
    }
    formBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDate || !formRef.trim() || !formVerse.trim()) {
      flash('Date, Reference, மற்றும் Verse text மூணையும் fill பண்ணுங்க.');
      return;
    }

    const existingForDate = verses.find((v) => v.date === formDate);
    let next: VerseItem[];

    if (editingId) {
      next = verses.map((v) =>
        v.id === editingId
          ? {
              ...v,
              date: formDate,
              category: formCat,
              reference: formRef.trim(),
              verse: formVerse.trim(),
              status: formStatus,
            }
          : v
      );
      flash(`Updated verse for ${formDate}!`);
    } else if (existingForDate) {
      next = verses.map((v) =>
        v.id === existingForDate.id
          ? {
              ...v,
              category: formCat,
              reference: formRef.trim(),
              verse: formVerse.trim(),
              status: formStatus,
            }
          : v
      );
      flash(`Updated verse for ${formDate}!`);
    } else {
      const created: VerseItem = {
        id: 'dm-' + Date.now(),
        date: formDate,
        category: formCat,
        reference: formRef.trim(),
        verse: formVerse.trim(),
        status: formStatus,
      };
      next = [created, ...verses];
      flash(`Scheduled verse for ${formDate}!`);
    }

    next.sort((a, b) => a.date.localeCompare(b.date));
    persist(next);
    setSelectedDate(formDate);
  };

  const toggleStatus = (id: string) => {
    const next: VerseItem[] = verses.map((v) =>
      v.id === id
        ? { ...v, status: (v.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED') as 'PUBLISHED' | 'HIDDEN' }
        : v
    );
    persist(next);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this scheduled verse?')) return;
    persist(verses.filter((v) => v.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setFormRef('');
      setFormVerse('');
    }
    flash('Verse deleted.');
  };

  const openMakeover = (v: VerseItem) => {
    setPreviewRef(v.reference);
    setPreviewVerse(v.verse);
    setTab('makeover');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(verses, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-manna-365-${calYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]'));
        if (Array.isArray(parsed)) {
          persist(parsed);
          flash(`Imported ${parsed.length} verses!`);
        }
      } catch {
        flash('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  // Calendar grid days
  const firstDayWeekday = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calendarCells: (string | null)[] = [];
  for (let i = 0; i < firstDayWeekday; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(calMonth + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    calendarCells.push(`${calYear}-${mm}-${dd}`);
  }

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...verses]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter(
        (v) =>
          !q ||
          v.date.includes(q) ||
          v.reference.toLowerCase().includes(q) ||
          v.verse.toLowerCase().includes(q)
      );
  }, [verses, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Daily Manna · 365-Day Auto Scheduler
          </p>
          <h1 className="text-2xl font-extrabold text-[#06295c]">
            Daily Manna Calendar &amp; Makeover ({verses.length} / 365 scheduled)
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('calendar')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
              tab === 'calendar' ? 'bg-[#06295c] text-white' : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            365-Day Calendar
          </button>
          <button
            onClick={() => setTab('list')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
              tab === 'list' ? 'bg-[#06295c] text-white' : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            All Scheduled ({verses.length})
          </button>
          <button
            onClick={() => setTab('makeover')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
              tab === 'makeover' ? 'bg-[#06295c] text-white' : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            Makeover Designer
          </button>
        </div>
      </div>

      {/* Today's Live Auto-Rotating Banner */}
      {todaysVerse && (
        <div
          className="rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
          style={{ background: 'linear-gradient(135deg,#07131c,#0b2230,#134e4a)', color: '#ffffff' }}
        >
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: '#f5ad42' }}>
              Today&apos;s Auto Manna · {todayStr} · {todaysVerse.reference}
            </p>
            <p className="text-sm leading-relaxed" style={{ color: '#e2e8f0' }}>
              {todaysVerse.verse}
            </p>
          </div>
          <button
            onClick={() => openMakeover(todaysVerse)}
            className="shrink-0 px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap"
            style={{ backgroundColor: '#f5ad42', color: '#07131c' }}
          >
            Open in Makeover →
          </button>
        </div>
      )}

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {notice}
        </div>
      )}

      {tab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Month Grid */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear(calYear - 1);
                    } else {
                      setCalMonth(calMonth - 1);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200"
                >
                  &larr; Prev
                </button>
                <span className="text-base font-extrabold text-[#06295c] min-w-[150px] text-center">
                  {MONTHS[calMonth]} {calYear}
                </span>
                <button
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear(calYear + 1);
                    } else {
                      setCalMonth(calMonth + 1);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200"
                >
                  Next &rarr;
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => {
                    setCalYear(nowYear);
                    setCalMonth(nowMonth);
                    pickDate(todayStr);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold"
                >
                  Today
                </button>
                <button
                  onClick={exportJson}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700"
                >
                  Export JSON
                </button>
                <label className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer">
                  Import JSON
                  <input type="file" accept=".json" onChange={importJson} className="hidden" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500 uppercase">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const item = byDate[cell];
                const isToday = cell === todayStr;
                const isSelected = cell === selectedDate;
                const dayNum = Number(cell.slice(-2));
                return (
                  <button
                    key={cell}
                    onClick={() => pickDate(cell)}
                    className={`rounded-xl p-2 min-h-[58px] text-left border transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-200 bg-blue-50'
                        : item
                        ? item.status === 'PUBLISHED'
                          ? 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100'
                          : 'border-slate-300 bg-slate-100 hover:bg-slate-200'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`text-xs font-extrabold ${
                        isToday ? 'text-amber-600 underline' : 'text-slate-800'
                      }`}
                    >
                      {dayNum}
                    </span>
                    {item && (
                      <span
                        className={`text-[9px] font-bold truncate ${
                          item.status === 'PUBLISHED' ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {item.reference}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Form: Add / Edit Verse for Selected Date */}
          <div ref={formBoxRef} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#06295c]">
              {editingId ? `Edit Verse (${formDate})` : `Schedule Verse (${formDate})`}
            </h2>

            <form onSubmit={handleSave} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Date (YYYY-MM-DD)</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormDate(val);
                    if (val) pickDate(val);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                <select
                  value={formCat}
                  onChange={(e) => setFormCat(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Reference</label>
                <input
                  value={formRef}
                  onChange={(e) => setFormRef(e.target.value)}
                  placeholder="e.g., சங்கீதம் 23:1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Verse Text (வசனம்)</label>
                <textarea
                  rows={4}
                  value={formVerse}
                  onChange={(e) => setFormVerse(e.target.value)}
                  placeholder="Type Tamil / English verse for this date..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                <label className="block text-xs font-bold text-slate-700">10 Languages Quick Translate (for this Date)</label>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={trLang}
                    onChange={(e) => setTrLang(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-900"
                  >
                    {ADMIN_MANNA_LANGS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={trBusy || !formVerse.trim()}
                    onClick={async () => {
                      if (!formVerse.trim()) return;
                      setTrBusy(true);
                      try {
                        const res = await fetch('/api/daily-manna/translate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ targetLanguage: trLang, texts: [formVerse.trim()] }),
                        });
                        const data = await res.json();
                        const out = data?.translations?.[0];
                        if (typeof out === 'string' && out.trim()) {
                          setFormVerse(out.trim());
                        }
                      } catch {
                        // ignore
                      } finally {
                        setTrBusy(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {trBusy ? 'Translating...' : `Translate to ${trLang}`}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as 'PUBLISHED' | 'HIDDEN')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="HIDDEN">HIDDEN</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                >
                  {editingId ? 'Update Date Verse' : 'Save to Date'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => handleDelete(editingId)}
                    className="px-3.5 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                  >
                    Delete
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === 'list' && (
        <div className="space-y-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by date, reference, or verse text..."
            className="w-full sm:w-80 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
          />

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[760px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                  <th className="p-4">Date</th>
                  <th className="p-4">Reference &amp; Verse</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((v) => (
                  <tr key={v.id}>
                    <td className="p-4 text-xs font-extrabold text-[#06295c] whitespace-nowrap">
                      {v.date}
                      {v.date === todayStr && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px]">
                          TODAY
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-amber-600 text-xs">{v.reference} · {v.category}</p>
                      <p className="text-slate-800 text-xs mt-1">{v.verse}</p>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          v.status === 'PUBLISHED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          onClick={() => {
                            const [yy, mm] = v.date.split('-').map(Number);
                            setCalYear(yy);
                            setCalMonth(mm - 1);
                            pickDate(v.date);
                            setTab('calendar');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => toggleStatus(v.id)}
                          className={`px-2.5 py-1 rounded-lg text-white text-xs font-semibold ${
                            v.status === 'PUBLISHED' ? 'bg-amber-500' : 'bg-emerald-600'
                          }`}
                        >
                          {v.status === 'PUBLISHED' ? 'Hide' : 'Publish'}
                        </button>
                        <button
                          onClick={() => openMakeover(v)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                        >
                          Makeover
                        </button>
                        <button
                          onClick={() => handleDelete(v.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'makeover' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Reference</label>
                <input
                  value={previewRef}
                  onChange={(e) => setPreviewRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Verse Text</label>
                <textarea
                  rows={5}
                  value={previewVerse}
                  onChange={(e) => setPreviewVerse(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTheme(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      selectedTheme.id === t.id ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="rounded-2xl p-8 flex flex-col justify-center items-center text-center min-h-[280px] shadow-md"
              style={{ background: selectedTheme.bg, color: selectedTheme.color }}
            >
              <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-3">Today&apos;s Manna</p>
              <p className="text-lg font-bold leading-relaxed mb-4">{previewVerse}</p>
              <p className="text-sm font-extrabold opacity-90">{previewRef}</p>
              <p className="text-[11px] opacity-60 mt-6">Christ Rhythm</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
