'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function AdminPraisesActions() {
  const pathname = usePathname();
  const hiddenMapRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (!pathname?.startsWith('/admin/praises')) return;
    let cancelled = false;

    const updateControls = (wrap: HTMLElement, key: string) => {
      const isHidden = Boolean(hiddenMapRef.current[key]);
      const badge = wrap.querySelector<HTMLElement>('[data-cr-badge]');
      const pubBtn = wrap.querySelector<HTMLButtonElement>('[data-cr-pub]');
      const hideBtn = wrap.querySelector<HTMLButtonElement>('[data-cr-hide]');
      if (badge) {
        badge.textContent = isHidden ? '🔴 Hidden' : '🟢 Live';
        badge.className = isHidden
          ? 'px-2 py-1 rounded-lg text-[10px] font-extrabold bg-rose-500/20 text-rose-300 whitespace-nowrap'
          : 'px-2 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 whitespace-nowrap';
      }
      if (pubBtn) {
        pubBtn.disabled = !isHidden;
        pubBtn.className = !isHidden
          ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 text-emerald-300/60 cursor-default whitespace-nowrap'
          : 'px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap';
      }
      if (hideBtn) {
        hideBtn.disabled = isHidden;
        hideBtn.className = isHidden
          ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-500/30 text-rose-200 cursor-default whitespace-nowrap'
          : 'px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 cursor-pointer whitespace-nowrap';
      }
    };

    const toggle = async (wrap: HTMLElement, key: string, nextHidden: boolean) => {
      try {
        const res = await fetch('/api/admin/visibility', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key, isHidden: nextHidden }),
        });
        const data = await res.json();
        if (res.ok && data?.hidden) {
          hiddenMapRef.current = data.hidden;
          updateControls(wrap, key);
          window.dispatchEvent(new Event('visibility-updated'));
        }
      } catch {
        // ignore
      }
    };

    const inject = () => {
      if (cancelled) return;
      const main = document.querySelector('main') || document.body;
      if (!main) return;

      // Remove any "Daily Praise of the Lord" label if present
      main.querySelectorAll<HTMLElement>('p, span, div, h2, h3').forEach((el) => {
        if (el.children.length === 0 && /daily\s*praise\s*of\s*the\s*lord/i.test((el.textContent || '').trim())) {
          el.style.display = 'none';
        }
      });

      // Hide duplicate TAMIL column when it repeats the PRAISE column text
      main.querySelectorAll<HTMLTableElement>('table').forEach((table) => {
        const headers = Array.from(table.querySelectorAll<HTMLElement>('thead th'));
        const praiseIdx = headers.findIndex((h) => /^praise$/i.test((h.textContent || '').trim()));
        const tamilIdx = headers.findIndex((h) => /^tamil$/i.test((h.textContent || '').trim()));
        if (praiseIdx >= 0 && tamilIdx >= 0) {
          headers[tamilIdx].style.display = 'none';
          table.querySelectorAll<HTMLElement>('tbody tr').forEach((tr) => {
            const tds = Array.from(tr.querySelectorAll<HTMLElement>('td'));
            if (tds[tamilIdx]) tds[tamilIdx].style.display = 'none';
          });
        }
      });

      main.querySelectorAll<HTMLElement>('tbody tr').forEach((tr, idx) => {
        const cells = Array.from(tr.querySelectorAll<HTMLElement>('td'));
        if (cells.length === 0) return;

        // Deduplicate repeated praise text inside the same row cell
        cells.forEach((cell) => {
          const children = Array.from(cell.children).filter(
            (c): c is HTMLElement => c instanceof HTMLElement && (c.textContent || '').trim().length > 4
          );
          if (children.length >= 2) {
            const seen = new Set<string>();
            children.forEach((ch) => {
              const t = (ch.textContent || '').replace(/\s+/g, ' ').trim();
              if (seen.has(t)) ch.style.display = 'none';
              else seen.add(t);
            });
          }
        });

        const actionCell = cells[cells.length - 1];
        if (!actionCell || actionCell.querySelector('[data-cr-praise-controls]')) return;

        const numMatch = (cells[0]?.textContent || '').match(/\d+/);
        const key = `praise_num_${numMatch ? numMatch[0] : idx + 1}`;

        const wrap = document.createElement('span');
        wrap.setAttribute('data-cr-praise-controls', '1');
        wrap.className = 'inline-flex flex-wrap items-center gap-1.5 mr-1.5';

        const badge = document.createElement('span');
        badge.setAttribute('data-cr-badge', '1');

        const pubBtn = document.createElement('button');
        pubBtn.type = 'button';
        pubBtn.setAttribute('data-cr-pub', '1');
        pubBtn.textContent = '🚀 Publish';
        pubBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle(wrap, key, false);
        };

        const hideBtn = document.createElement('button');
        hideBtn.type = 'button';
        hideBtn.setAttribute('data-cr-hide', '1');
        hideBtn.textContent = '🙈 Hide';
        hideBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle(wrap, key, true);
        };

        wrap.appendChild(badge);
        wrap.appendChild(pubBtn);
        wrap.appendChild(hideBtn);
        updateControls(wrap, key);

        const host = actionCell.querySelector<HTMLElement>('div.flex') || actionCell;
        host.insertBefore(wrap, host.firstChild);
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
