'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';

export default function VersesPraisesBulkUploader() {
  const pathname = usePathname();
  const router = useRouter();

  const isVerses = Boolean(pathname?.startsWith('/admin/verses'));
  const isPraises = Boolean(pathname?.startsWith('/admin/praises'));
  const isActive = isVerses || isPraises;

  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setMessage('');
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
  }, [pathname, isActive]);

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
        return;
      }
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(workbook.Sheets[firstSheet], {
        defval: '',
      });
      if (!rows.length) {
        setMessage('❌ No rows found in file.');
        return;
      }

      const endpoint = isVerses ? '/api/admin/verses/bulk' : '/api/admin/praises/bulk';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`❌ ${data?.error || 'Upload failed'}`);
      } else {
        setMessage(`✅ Imported ${data.count} ${isVerses ? 'Daily Verses' : 'Praises'} successfully!`);
        router.refresh();
      }
    } catch (err: any) {
      setMessage(`❌ ${err?.message || 'Failed to read file'}`);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  if (!isActive || !mountNode) return null;

  return createPortal(
    <div className="mb-6 rounded-2xl border border-slate-700 bg-slate-900/90 p-5 text-slate-200 shadow-sm">
      <div className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">
        UPLOAD EXCEL (.XLSX / .XLS) OR CSV FILE — {isVerses ? 'DAILY VERSES' : '1000 PRAISES'}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          disabled={busy}
          onChange={handleFileChange}
          className="text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-slate-600 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-slate-500 cursor-pointer"
        />
        {busy && <span className="text-xs font-bold text-amber-300 animate-pulse">⏳ Importing...</span>}
        {message && <span className="text-xs font-bold text-emerald-300">{message}</span>}
      </div>
      <p className="mt-2.5 text-xs text-slate-400">
        Columns supported:{' '}
        {isVerses
          ? 'verse, reference, devotional, verseDate'
          : 'number, title, tamilText, reference'}
      </p>
    </div>,
    mountNode
  );
}
