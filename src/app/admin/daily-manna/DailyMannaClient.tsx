'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type VerseItem = {
  id: string;
  category: string;
  reference: string;
  verse: string;
  status: 'PUBLISHED' | 'HIDDEN';
};

const STORAGE_KEY = 'cr_daily_manna_verses_v1';

const CATEGORIES = [
  { id: 'Popular', label: 'Popular' },
  { id: 'Birthday', label: 'Birthday பிறந்தநாள்' },
  { id: 'Love', label: 'Love அன்பு' },
  { id: 'Comfort', label: 'Comfort ஆறுதல்' },
  { id: 'Strength', label: 'Strength பெலன்' },
  { id: 'Blessing', label: 'Blessing ஆசீர்வாதம்' },
  { id: 'Wedding', label: 'Wedding திருமணம்' },
  { id: 'Peace', label: 'Peace சமாதானம்' },
];

const DEFAULT_VERSES: VerseItem[] = [
  {
    id: 'v-1',
    category: 'Popular',
    reference: 'எரேமியா 17:7-8',
    verse: 'கர்த்தர்மேல் நம்பிக்கைவைத்து, கர்த்தரைத் தன் நம்பிக்கையாகக்கொண்டிருக்கிற மனுஷன் பாக்கியவான். அவன் தண்ணீரண்டையிலே நாட்டப்பட்டதும், கால்வாய் ஓரமாகத் தன்வேர்களை விடுகிறதுமான மரத்தைப்போலிருப்பான்.',
    status: 'PUBLISHED',
  },
  {
    id: 'v-2',
    category: 'Popular',
    reference: 'யோவான் 3:16',
    verse: 'தேவன், தம்முடைய ஒரேபேறான குமாரனை விசுவாசிக்கிறவன் எவனோ அவன் கெட்டுப்போகாமல் நித்தியஜீவனை அடையும்படிக்கு, அவரைத் தந்தருளி, இவ்வளவாய் உலகத்தில் அன்புகூர்ந்தார்.',
    status: 'PUBLISHED',
  },
  {
    id: 'v-3',
    category: 'Comfort',
    reference: 'சங்கீதம் 23:1',
    verse: 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.',
    status: 'PUBLISHED',
  },
  {
    id: 'v-4',
    category: 'Strength',
    reference: 'பிலிப்பியர் 4:13',
    verse: 'என்னைப் பெலப்படுத்துகிற கிறிஸ்துவினாலே எல்லாவற்றையுஞ்செய்ய எனக்குப் பெலனுண்டு.',
    status: 'PUBLISHED',
  },
  {
    id: 'v-5',
    category: 'Birthday',
    reference: 'எண்ணாகமம் 6:24-25',
    verse: 'கர்த்தர் உன்னை ஆசீர்வதித்து, உன்னைக் காக்கக்கடவர்; கர்த்தர் தம்முடைய முகத்தை உன்மேல் பிரகாசிக்கப்பண்ணி, உன்மேல் கிருபையாயிருக்கக்கடவர்.',
    status: 'PUBLISHED',
  },
  {
    id: 'v-6',
    category: 'Peace',
    reference: 'யோவான் 14:27',
    verse: 'சமாதானத்தை உங்களுக்கு வைத்துப்போகிறேன், என்னுடைய சமாதானத்தையே உங்களுக்குக் கொடுக்கிறேன்.',
    status: 'PUBLISHED',
  },
];

const THEMES = [
  { id: 'navy', label: 'Royal Navy', bg: 'linear-gradient(135deg,#0f172a,#1e3a8a,#312e81)', color: '#ffffff' },
  { id: 'gold', label: 'Warm Gold', bg: 'linear-gradient(135deg,#451a03,#92400e,#b45309)', color: '#fef3c7' },
  { id: 'emerald', label: 'Forest Green', bg: 'linear-gradient(135deg,#064e3b,#047857,#0f766e)', color: '#ecfdf5' },
  { id: 'rose', label: 'Dawn Rose', bg: 'linear-gradient(135deg,#4c0519,#9f1239,#be123c)', color: '#fff1f2' },
];

export default function DailyMannaClient() {
  const [verses, setVerses] = useState<VerseItem[]>(DEFAULT_VERSES);
  const [tab, setTab] = useState<'manage' | 'makeover'>('manage');
  const [filterCat, setFilterCat] = useState<string>('All');
  const [search, setSearch] = useState('');

  // Form state (Add / Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formCat, setFormCat] = useState('Popular');
  const [formRef, setFormRef] = useState('');
  const [formVerse, setFormVerse] = useState('');
  const [formStatus, setFormStatus] = useState<'PUBLISHED' | 'HIDDEN'>('PUBLISHED');
  const [notice, setNotice] = useState('');

  // Makeover state
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [previewRef, setPreviewRef] = useState(DEFAULT_VERSES[0].reference);
  const [previewVerse, setPreviewVerse] = useState(DEFAULT_VERSES[0].verse);
  const formRefBox = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setVerses(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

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

  const resetForm = () => {
    setEditingId(null);
    setFormCat('Popular');
    setFormRef('');
    setFormVerse('');
    setFormStatus('PUBLISHED');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.trim() || !formVerse.trim()) {
      flash('Reference மற்றும் Verse text இரண்டையும் fill பண்ணுங்க.');
      return;
    }

    if (editingId) {
      const next = verses.map((v) =>
        v.id === editingId
          ? { ...v, category: formCat, reference: formRef.trim(), verse: formVerse.trim(), status: formStatus }
          : v
      );
      persist(next);
      flash('Verse updated successfully!');
    } else {
      const item: VerseItem = {
        id: 'v-' + Date.now(),
        category: formCat,
        reference: formRef.trim(),
        verse: formVerse.trim(),
        status: formStatus,
      };
      persist([item, ...verses]);
      flash('New verse added successfully!');
    }
    resetForm();
  };

  const handleEdit = (v: VerseItem) => {
    setEditingId(v.id);
    setFormCat(v.category);
    setFormRef(v.reference);
    setFormVerse(v.verse);
    setFormStatus(v.status);
    setTab('manage');
    formRefBox.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleStatus = (id: string) => {
    const next = verses.map((v) =>
      v.id === id ? { ...v, status: (v.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED') as 'PUBLISHED' | 'HIDDEN' } : v
    );
    persist(next);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this verse permanently?')) return;
    persist(verses.filter((v) => v.id !== id));
    if (editingId === id) resetForm();
    flash('Verse deleted.');
  };

  const openMakeover = (v: VerseItem) => {
    setPreviewRef(v.reference);
    setPreviewVerse(v.verse);
    setTab('makeover');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return verses.filter((v) => {
      const matchCat = filterCat === 'All' || v.category === filterCat;
      const matchQ = !q || v.reference.toLowerCase().includes(q) || v.verse.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [verses, filterCat, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Daily Manna</p>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Daily Manna Manager &amp; Makeover</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('manage')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === 'manage' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'
            }`}
          >
            Manage Verses ({verses.length})
          </button>
          <button
            onClick={() => setTab('makeover')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === 'makeover' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'
            }`}
          >
            Daily Manna Makeover
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {notice}
        </div>
      )}

      {tab === 'manage' && (
        <>
          <div ref={formRefBox} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#06295c]">
              {editingId ? 'Edit Verse' : '+ Add New Daily Manna Verse'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                  <select
                    value={formCat}
                    onChange={(e) => setFormCat(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white text-slate-900"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Reference</label>
                  <input
                    value={formRef}
                    onChange={(e) => setFormRef(e.target.value)}
                    placeholder="e.g., சங்கீதம் 23:1"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'PUBLISHED' | 'HIDDEN')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white text-slate-900"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="HIDDEN">HIDDEN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Verse Text (வசனம்)</label>
                <textarea
                  rows={3}
                  value={formVerse}
                  onChange={(e) => setFormVerse(e.target.value)}
                  placeholder="Enter Tamil / English Bible verse here..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
                >
                  {editingId ? 'Update Verse' : 'Save Verse'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[{ id: 'All', label: 'All' }, ...CATEGORIES].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setFilterCat(c.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                    filterCat === c.id
                      ? 'bg-[#06295c] text-white'
                      : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search verse..."
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white w-full sm:w-56"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((v) => (
              <div
                key={v.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-amber-600">{v.reference}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                        {v.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          v.status === 'PUBLISHED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{v.verse}</p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleEdit(v)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleStatus(v.id)}
                    className={`px-2.5 py-1 rounded-lg text-white text-xs font-semibold ${
                      v.status === 'PUBLISHED'
                        ? 'bg-amber-500 hover:bg-amber-600'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {v.status === 'PUBLISHED' ? 'Hide' : 'Publish'}
                  </button>
                  <button
                    onClick={() => openMakeover(v)}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    Makeover
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'makeover' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
