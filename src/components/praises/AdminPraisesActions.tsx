'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function AdminPraisesActions() {
  const pathname = usePathname();
  const hiddenMapRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (!pathname?.startsWith('/admin/praises')) return;
    let cancelled = false;

    const sanitize = (s: string) =>
      s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60);

    const updateBtn = (btn: HTMLButtonElement, key: string) => {
      const isHidden = Boolean(hiddenMapRef.current[key]);
      btn.textContent = isHidden ? '🚀 Publish' : '🟢 Published';
      btn.className = isHidden
        ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap'
        : 'px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer whitespace-nowrap';
    };

    const inject = () => {
      if (cancelled) return;
      const main = document.querySelector('main') || document.body;
      if (!main) return;

      main.querySelectorAll<HTMLElement>('tbody tr').forEach((tr, idx) => {
        const cells = Array.from(tr.querySelectorAll<HTMLElement>('td'));
        const actionCell = cells[cells.length - 1];
        if (!actionCell || actionCell.querySelector('[data-cr-praise-pub]')) return;

        const firstCellTxt = (cells[0]?.textContent || '').trim();
        const key = `praise_item_${sanitize(firstCellTxt || String(idx))}`;

        const pubBtn = document.createElement('button');
        pubBtn.type = 'button';
        pubBtn.setAttribute('data-cr-praise-pub', '1');
        updateBtn(pubBtn, key);

        pubBtn.onclick = async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const nextHidden = !Boolean(hiddenMapRef.current[key]);
          pubBtn.disabled = true;
          try {
            const res = await fetch('/api/admin/visibility', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ key, isHidden: nextHidden }),
            });
            const data = await res.json();
            if (res.ok && data?.hidden) {
              hiddenMapRef.current = data.hidden;
              updateBtn(pubBtn, key);
              window.dispatchEvent(new Event('visibility-updated'));
            }
          } finally {
            pubBtn.disabled = false;
          }
        };

        const host = actionCell.querySelector<HTMLElement>('div.flex') || actionCell;
        host.insertBefore(pubBtn, host.firstChild);
      });
    };

    fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.hidden) {
          hiddenMapRef.current = d.hidden;
          inject();
        }
      })
      .catch(() => inject());

    const observer = new MutationObserver(inject);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
