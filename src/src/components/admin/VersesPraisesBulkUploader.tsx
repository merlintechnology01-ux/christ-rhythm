'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';

const VERSES_SAMPLE = JSON.stringify(
  [
    {
      verse: 'The Lord is my shepherd; I shall not want.',
      reference: 'Psalm 23:1',
      devotional: 'God provides for every need.',
      verseDate: '2026-12-12',
    },
  ],
  null,
  2
);

const PRAISES_SAMPLE = JSON.stringify(
  [
    {
      number: 1,
      title: 'Praise the Lord',
      tamilText: 'கர்த்தரைத் துதியுங்கள்',
      reference: 'Psalm 150:1',
    },
  ],
  null,
  2
);

export default function VersesPraisesBulkUploader() {
  const pathname = usePathname();
  const router = useRouter();

  const isVerses = Boolean(pathname?.startsWith('/admin/verses'));
  const isPraises = Boolean(pathname?.startsWith('/admin/praises'));
  const isActive = isVerses || isPraises;

  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const [bulkJson, setBulkJson] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setMessage('');
    setBulkJson(isVerses ? VERSES_SAMPLE : isPraises ? PRAISES_SAMPLE : '');
    setMountNode(null);
    if (!isActive) return;

    let slot: HTMLElement | null = null;
    const attach = () => {
      const main = document.querySelector<HTMLElement>('main');
      if (!main) return;
      if (!slot) {
        slot = document.createElement('div');
        slot.setAttribute('data-cr-bulk-slot', '1');
      }
      if (slot.parentElement !== main) {
        main.insertBefore(slot, main.firstChild);
        setMountNode(slot);
      }
    };

    const t = setTimeout(attach, 100);
    const observer = new MutationObserver(attach);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(t);
      observer.disconnect();
      if (slot && slot.parentElement) slot.parentElement.removeChild(slot);
    };
  }, [pathname, isActive, isVerses, isPraises]);

  const importRows = async (rows: Record<string, any>[]) => {
    setBusy(true);
    setMessage('');
    try {
      const endpoint = isVerses ? '/api/admin/verses/bulk' : '/api/admin/praises/bulk';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`❌ ${data?.error || 'Import failed'}`);
      } else {
        setMessage(`✅ Imported ${data.count} ${isVerses ? 'Daily Verses' : 'Praises'} successfully!`);
        router.refresh();
      }
    } catch (err: any) {
      setMessage(`❌ ${err?.message || 'Import error'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setMessage('');
    try {
      const buf = await file.arrayBuffer();
      const workbook = XLSX.read(buf, { type: 'array' });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        setMessage('❌ Empty spreadsheet.');
        setBusy(false);
        return;
      }
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(workbook.Sheets[firstSheet], {
        defval: '',
      });
      if (!rows.length) {
        setMessage('❌ No rows found in file.');
        setBusy(false);
        return;
      }

      setBulkJson(JSON.stringify(rows, null, 2));
      await importRows(rows);
    } catch (err: any) {
      setMessage(`❌ ${err?.message || 'Failed to read file'}`);
      setBusy(false);
    } finally {
      e.target.value = '';
    }
  };

  const handleJsonImport = async () => {
    try {
      const parsed = JSON.parse(bulkJson);
      const rows = Array.isArray(parsed) ? parsed : [parsed];
      if (!rows.length) {
        setMessage('❌ JSON array is empty.');
        return;
      }
      await importRows(rows);
    } catch {
      setMessage('❌ Invalid JSON format.');
    }
  };

  if (!isActive || !mountNode) return null;

  return createPortal(
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950 p-5 text-slate-200 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-block rounded-lg bg-[#0a3678] px-3 py-1.5 text-xs font-extrabold text-white">
          Bulk Import ({isVerses ? 'Daily Verses' : '1000 Praises'} JSON / Excel)
        </span>
        {busy && <span className="text-xs font-bold text-amber-300 animate-pulse">⏳ Importing...</span>}
        {message && <span className="text-xs font-bold text-emerald-300">{message}</span>}
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-4">
        <div className="text-xs font-extrabold uppercase tracking-wider text-white mb-2.5">
          UPLOAD EXCEL (.XLSX / .XLS) OR CSV FILE — {isVerses ? 'DAILY VERSES' : '1000 PRAISES'}
        </div>
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          disabled={busy}
          onChange={handleFileChange}
          className="text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-slate-600 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-slate-500 cursor-pointer"
        />
        <p className="mt-2.5 text-xs text-slate-400">
          Columns supported:{' '}
          {isVerses
            ? 'verse, reference, devotional, verseDate'
            : 'number, title, tamilText, reference'}
        </p>
      </div>

      <textarea
        value={bulkJson}
        onChange={(e) => setBulkJson(e.target.value)}
        rows={6}
        className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 font-mono text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400"
        placeholder={isVerses ? 'Paste Daily Verses JSON array...' : 'Paste 1000 Praises JSON array...'}
      />

      <div className="flex items-center justify-end">
        <button
          type="button"
          disabled={busy}
          onClick={handleJsonImport}
          className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-extrabold text-[#06295c] hover:bg-amber-300 transition disabled:opacity-50"
        >
          {busy ? '⏳ Importing...' : `Import ${isVerses ? 'Daily Verses' : '1000 Praises'}`}
        </button>
      </div>
    </div>,
    mountNode
  );
}
