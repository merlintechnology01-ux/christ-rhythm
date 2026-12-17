'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';

const LANGS = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'] as const;
type Lang = (typeof LANGS)[number];

interface PraiseRow {
  id: number;
  number: number;
  title: string;
  tamilText?: string | null;
}

const PAGE_SIZE = 50;

function parseRawPraiseRows(matrix: any[][]): Record<string, any>[] {
  const result: Record<string, any>[] = [];
  let autoNum = 1;
  for (const row of matrix) {
    const cells = (row || []).map((c) => String(c ?? '').trim()).filter(Boolean);
    if (cells.length === 0) continue;
    if (cells.length >= 2 && /^\d+$/.test(cells[0])) {
      const num = Number(cells[0]);
      result.push({ number: num, title: cells[1], tamilText: null, reference: null });
      autoNum = num + 1;
      continue;
    }
    let text = cells.join(' ').trim();
    const glued = text.match(/^ஸ்தோத்திரங்கள்\s*\d+\s*-\s*\d+?(\d{3})[\.\)\s]+(.+)$/);
    if (glued) {
      const num = Number(glued[1]);
      result.push({ number: num, title: glued[2].trim(), tamilText: null, reference: null });
      autoNum = num + 1;
      continue;
    }
    if (/^ஸ்தோத்திரங்கள்\s*\d+\s*-\s*\d+\s*$/.test(text)) continue;
    text = text.replace(/^ஸ்தோத்திரங்கள்\s*\d+\s*-\s*\d+\s*/, '').trim();
    if (!text) continue;
    const m = text.match(/^(\d+)[\.\)\s]+(.+)$/);
    if (m) {
      const num = Number(m[1]);
      result.push({ number: num, title: m[2].trim(), tamilText: null, reference: null });
      autoNum = num + 1;
    } else {
      result.push({ number: autoNum++, title: text, tamilText: null, reference: null });
    }
  }
  return result;
}

export default function AdminPraisesClean({ initialPraises }: { initialPraises: PraiseRow[] }) {
  const [items, setItems] = useState<PraiseRow[]>(initialPraises);
  const [language, setLanguage] = useState<Lang>('Tamil');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [hiddenMap, setHiddenMap] = useState<Record<string, boolean>>({});
  const [translating, setTranslating] = useState(false);
  const [translations, setTranslations] = useState<Record<string, Record<string, string>>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const cacheRef = useRef<Record<string, Record<string, string>>>({});

  useEffect(() => {
    fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.hidden) setHiddenMap(d.hidden);
      })
      .catch(() => {});
  }, []);

  const getBaseText = (p: PraiseRow) =>
    (p.title || p.tamilText || '').replace(/^\d+[\.\)\s]+/, '').trim();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((p) => {
      const base = getBaseText(p).toLowerCase();
      return String(p.number).includes(q) || base.includes(q);
    });
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  useEffect(() => {
    if (language === 'Tamil' || pageItems.length === 0) return;
    const bucket = cacheRef.current[language] || {};
    const missing = pageItems.map(getBaseText).filter((t) => t && !bucket[t]);
    if (missing.length === 0) return;

    let cancelled = false;
    setTranslating(true);
    fetch('/api/praises/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: missing, targetLanguage: language }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const arr: string[] = Array.isArray(data?.translations) ? data.translations : [];
        const next = { ...(cacheRef.current[language] || {}) };
        missing.forEach((orig, i) => {
          if (arr[i]) next[orig] = arr[i];
        });
        cacheRef.current[language] = next;
        setTranslations({ ...cacheRef.current });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [language, pageItems]);

  const displayText = (p: PraiseRow) => {
    const base = getBaseText(p);
    if (language === 'Tamil') return base;
    return translations[language]?.[base] || cacheRef.current[language]?.[base] || base;
  };

  const toggleVisibility = async (num: number, nextHidden: boolean) => {
    const key = `praise_num_${num}`;
    try {
      const res = await fetch('/api/admin/visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, isHidden: nextHidden }),
      });
      const data = await res.json();
      if (res.ok && data?.hidden) {
        setHiddenMap(data.hidden);
        window.dispatchEvent(new Event('visibility-updated'));
      }
    } catch {
      setMsg('Failed to update status.');
    }
  };

  const saveEdit = async (id: number) => {
    if (!editText.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/praises/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editText.trim() }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((p) => (p.id === id ? { ...p, title: editText.trim(), tamilText: null } : p))
        );
        setEditingId(null);
        setEditText('');
        setMsg('✅ Saved.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this praise?')) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/praises/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setItems((prev) => prev.filter((p) => p.id !== id));
        setMsg('🗑️ Deleted.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setMsg('');
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const matrix = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' });
      const rows = parseRawPraiseRows(matrix);
      if (!rows.length) {
        setMsg('❌ No rows found.');
        return;
      }
      const res = await fetch('/api/admin/praises/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(`✅ Imported ${data.count} praises. Refreshing...`);
        setTimeout(() => window.location.reload(), 600);
      } else {
        setMsg(`❌ ${data?.error || 'Import failed'}`);
      }
    } catch {
      setMsg('❌ Failed to read Excel.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">1000 Praises</h1>
        <label className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-[#06295c] hover:bg-amber-300 cursor-pointer">
          {busy ? '⏳ Importing...' : '📂 Upload Excel'}
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            disabled={busy}
            onChange={handleExcelUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Single Language Row */}
      <div className="flex flex-wrap items-center gap-2">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLanguage(l)}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
              language === l
                ? 'bg-amber-400 text-[#06295c]'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {l}
          </button>
        ))}
        {translating && (
          <span className="text-xs font-bold text-amber-300 animate-pulse ml-2">
            Translating to {language}...
          </span>
        )}
        {msg && <span className="text-xs font-bold text-emerald-300 ml-2">{msg}</span>}
      </div>

      {/* Search + Page */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search number or text..."
          className="w-full sm:w-72 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs text-white"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="text-xs font-bold text-slate-300">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Single clean line per praise + Publish / Hide / Edit / Delete */}
      <div className="divide-y divide-slate-800 rounded-2xl bg-[#0d1117] border border-slate-800 px-4 py-2">
        {pageItems.map((p) => {
          const isHidden = Boolean(hiddenMap[`praise_num_${p.number}`]);
          const isEditing = editingId === p.id;
          return (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="flex-1 rounded-lg bg-slate-800 border border-amber-400 px-3 py-1.5 text-sm text-white"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => saveEdit(p.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <p className={`text-sm ${isHidden ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                    {p.number}. {displayText(p)}
                  </p>
                )}
              </div>

              {!isEditing && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={!isHidden}
                    onClick={() => toggleVisibility(p.number, false)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      !isHidden
                        ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    }`}
                  >
                    Publish
                  </button>
                  <button
                    type="button"
                    disabled={isHidden}
                    onClick={() => toggleVisibility(p.number, true)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      isHidden
                        ? 'bg-rose-500/30 text-rose-200 cursor-default'
                        : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                    }`}
                  >
                    Hide
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(p.id);
                      setEditText(getBaseText(p));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 text-xs font-bold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-bold"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
