'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

function sanitizeKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

export default function AdminRowVisibilityEnhancer() {
  const pathname = usePathname();
  const hiddenMapRef = useRef<Record<string, boolean>>({});
  const busyKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!pathname?.startsWith('/admin')) return;
    // Quiz & Christ Kids already have native per-item Live / Publish / Hide controls
    if (pathname.startsWith('/admin/quiz') || pathname.startsWith('/admin/kids')) return;

    let cancelled = false;

    const updateControlAppearance = (wrapper: HTMLElement, key: string) => {
      const isHidden = Boolean(hiddenMapRef.current[key]);
      const isBusy = busyKeysRef.current.has(key);

      const badge = wrapper.querySelector('[data-cr-badge]') as HTMLElement | null;
      const pubBtn = wrapper.querySelector('[data-cr-pub]') as HTMLButtonElement | null;
      const hideBtn = wrapper.querySelector('[data-cr-hide]') as HTMLButtonElement | null;

      if (badge) {
        badge.textContent = isHidden ? '🔴 Hidden' : '🟢 Live';
        badge.className = isHidden
          ? 'px-2 py-1 rounded-lg text-[10px] font-extrabold bg-rose-500/20 text-rose-300 whitespace-nowrap'
          : 'px-2 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 whitespace-nowrap';
      }
      if (pubBtn) {
        pubBtn.disabled = isBusy || !isHidden;
        pubBtn.className = !isHidden
          ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 text-emerald-300/60 cursor-default whitespace-nowrap'
          : 'px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap';
      }
      if (hideBtn) {
        hideBtn.disabled = isBusy || isHidden;
        hideBtn.className = isHidden
          ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-500/30 text-rose-200 cursor-default whitespace-nowrap'
          : 'px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 cursor-pointer whitespace-nowrap';
      }
    };

    const toggleKey = async (key: string, nextHidden: boolean, wrapper: HTMLElement) => {
      if (busyKeysRef.current.has(key)) return;
      busyKeysRef.current.add(key);
      updateControlAppearance(wrapper, key);
      try {
        const res = await fetch('/api/admin/visibility', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key, isHidden: nextHidden }),
        });
        const data = await res.json();
        if (res.ok && data?.hidden) {
          hiddenMapRef.current = data.hidden;
          window.dispatchEvent(new Event('visibility-updated'));
        }
      } catch {
        // ignore network errors
      } finally {
        busyKeysRef.current.delete(key);
        refreshAllExistingControls();
      }
    };

    const refreshAllExistingControls = () => {
      document.querySelectorAll<HTMLElement>('[data-cr-vis-controls]').forEach((el) => {
        const key = el.getAttribute('data-cr-key');
        if (key) updateControlAppearance(el, key);
      });
    };

    const deriveRowKey = (rowEl: HTMLElement, idx: number): string => {
      const link = rowEl.querySelector<HTMLAnchorElement>('a[href]');
      const href = link?.getAttribute('href');
      if (href && href !== '#' && !href.startsWith('http')) {
        return `row_${sanitizeKey(href)}`;
      }
      const firstCell = rowEl.querySelector('td') || rowEl;
      const rawText = (firstCell.textContent || '').trim().slice(0, 50);
      return `row_${sanitizeKey(pathname)}_${sanitizeKey(rawText || String(idx))}`;
    };

    const injectIntoRows = () => {
      if (cancelled) return;
      const main = document.querySelector('main') || document.body;
      if (!main) return;

      // 1. Table rows (tr)
      const rows = Array.from(main.querySelectorAll<HTMLElement>('tbody tr'));
      rows.forEach((tr, idx) => {
        const cells = Array.from(tr.querySelectorAll<HTMLElement>('td'));
        const actionCell = cells[cells.length - 1];
        if (!actionCell) return;

        const hasActionBtn = Array.from(actionCell.querySelectorAll('a, button')).some((b) =>
          /modify|edit|view|delete|save|remove/i.test((b.textContent || '').trim())
        );
        if (!hasActionBtn) return;

        const key = deriveRowKey(tr, idx);
        const existing = actionCell.querySelector<HTMLElement>('[data-cr-vis-controls]');
        if (existing) {
          existing.setAttribute('data-cr-key', key);
          updateControlAppearance(existing, key);
          return;
        }

        const host =
          actionCell.querySelector<HTMLElement>('div.flex') ||
          actionCell;

        const wrapper = document.createElement('span');
        wrapper.setAttribute('data-cr-vis-controls', '1');
        wrapper.setAttribute('data-cr-key', key);
        wrapper.className = 'inline-flex flex-wrap items-center gap-1.5 ml-1.5';

        const badge = document.createElement('span');
        badge.setAttribute('data-cr-badge', '1');

        const pubBtn = document.createElement('button');
        pubBtn.type = 'button';
        pubBtn.setAttribute('data-cr-pub', '1');
        pubBtn.textContent = '🚀 Publish';
        pubBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleKey(key, false, wrapper);
        };

        const hideBtn = document.createElement('button');
        hideBtn.type = 'button';
        hideBtn.setAttribute('data-cr-hide', '1');
        hideBtn.textContent = '🙈 Hide';
        hideBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleKey(key, true, wrapper);
        };

        wrapper.appendChild(badge);
        wrapper.appendChild(pubBtn);
        wrapper.appendChild(hideBtn);
        host.appendChild(wrapper);
        updateControlAppearance(wrapper, key);
      });

      // 2. Non-table card rows that contain Modify/Edit + Delete buttons
      const buttonGroups = Array.from(main.querySelectorAll<HTMLElement>('div.flex'));
      buttonGroups.forEach((group, idx) => {
        if (group.closest('table')) return;
        if (group.querySelector('[data-cr-vis-controls]')) return;

        const directBtns = Array.from(group.children).filter(
          (c) => c.tagName === 'BUTTON' || c.tagName === 'A'
        );
        const hasModifyOrEdit = directBtns.some((b) =>
          /^(modify|edit|save|view)$/i.test((b.textContent || '').trim().replace(/[^\w\s]/g, '').trim())
        );
        const hasDelete = directBtns.some((b) =>
          /^(delete|remove)$/i.test((b.textContent || '').trim().replace(/[^\w\s]/g, '').trim())
        );
        if (!hasModifyOrEdit || !hasDelete) return;

        const card = group.parentElement || group;
        const key = deriveRowKey(card, idx);

        const wrapper = document.createElement('span');
        wrapper.setAttribute('data-cr-vis-controls', '1');
        wrapper.setAttribute('data-cr-key', key);
        wrapper.className = 'inline-flex flex-wrap items-center gap-1.5';

        const badge = document.createElement('span');
        badge.setAttribute('data-cr-badge', '1');

        const pubBtn = document.createElement('button');
        pubBtn.type = 'button';
        pubBtn.setAttribute('data-cr-pub', '1');
        pubBtn.textContent = '🚀 Publish';
        pubBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleKey(key, false, wrapper);
        };

        const hideBtn = document.createElement('button');
        hideBtn.type = 'button';
        hideBtn.setAttribute('data-cr-hide', '1');
        hideBtn.textContent = '🙈 Hide';
        hideBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleKey(key, true, wrapper);
        };

        wrapper.appendChild(badge);
        wrapper.appendChild(pubBtn);
        wrapper.appendChild(hideBtn);
        group.appendChild(wrapper);
        updateControlAppearance(wrapper, key);
      });
    };

    const loadVisibility = async () => {
      try {
        const res = await fetch(`/api/admin/visibility?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();
        if (!cancelled && data?.hidden) {
          hiddenMapRef.current = data.hidden;
          injectIntoRows();
        }
      } catch {
        // ignore
      }
    };

    loadVisibility();
    const timer = setTimeout(injectIntoRows, 250);
    const observer = new MutationObserver(() => {
      injectIntoRows();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('visibility-updated', loadVisibility);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('visibility-updated', loadVisibility);
    };
  }, [pathname]);

  return null;
}
