'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

interface ArtistMeta {
  id: number;
  name: string;
  slug: string;
  image: string | null;
}

function cropToSquareImage(file: File, size = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = Math.max(0, (img.height - minSide) / 4);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export default function ArtistLogoUploader() {
  const pathname = usePathname();
  const artistsRef = useRef<ArtistMeta[]>([]);

  useEffect(() => {
    if (!pathname?.startsWith('/admin/artists')) return;
    let cancelled = false;

    const findArtistForRow = (rowEl: HTMLElement): ArtistMeta | null => {
      if (artistsRef.current.length === 0) return null;
      const links = Array.from(rowEl.querySelectorAll<HTMLAnchorElement>('a[href]'));
      for (const a of links) {
        const href = a.getAttribute('href') || '';
        const idMatch = href.match(/\/admin\/artists\/(\d+)/);
        if (idMatch) {
          const found = artistsRef.current.find((ar) => ar.id === Number(idMatch[1]));
          if (found) return found;
        }
        const slugMatch = href.match(/\/artist\/([^/?#]+)/);
        if (slugMatch) {
          const found = artistsRef.current.find((ar) => ar.slug === slugMatch[1]);
          if (found) return found;
        }
      }
      const rowText = (rowEl.textContent || '').toLowerCase();
      return (
        artistsRef.current.find(
          (ar) => rowText.includes(ar.name.toLowerCase()) || rowText.includes(ar.slug.toLowerCase())
        ) || null
      );
    };

    const attachLogoButton = (host: HTMLElement, rowEl: HTMLElement) => {
      if (host.querySelector('[data-cr-artist-logo]')) return;
      const artist = findArtistForRow(rowEl);
      if (!artist) return;

      const wrap = document.createElement('span');
      wrap.setAttribute('data-cr-artist-logo', '1');
      wrap.className = 'inline-flex items-center gap-1.5 ml-1.5';

      const thumb = document.createElement('img');
      thumb.className = 'w-8 h-8 rounded-full object-cover border border-amber-400/70 bg-slate-800 shrink-0';
      if (artist.image) {
        thumb.src = artist.image;
      } else {
        thumb.style.display = 'none';
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/35 border border-indigo-400/40 whitespace-nowrap cursor-pointer';
      btn.textContent = artist.image ? '🖼️ Change JPG/PNG' : '🖼️ Upload JPG/PNG';

      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
      input.style.display = 'none';

      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        btn.disabled = true;
        btn.textContent = '⏳ Saving...';
        try {
          const dataUrl = await cropToSquareImage(file, 400);
          const res = await fetch('/api/admin/artists/image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ artistId: artist.id, image: dataUrl }),
          });
          if (res.ok) {
            artist.image = dataUrl;
            thumb.src = dataUrl;
            thumb.style.display = 'inline-block';
            btn.textContent = '✅ Saved';
            setTimeout(() => {
              btn.textContent = '🖼️ Change JPG/PNG';
            }, 2000);
          } else {
            btn.textContent = '❌ Retry';
          }
        } catch {
          btn.textContent = '❌ Retry';
        } finally {
          btn.disabled = false;
          input.value = '';
        }
      };

      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        input.click();
      };

      wrap.appendChild(thumb);
      wrap.appendChild(btn);
      wrap.appendChild(input);
      host.appendChild(wrap);
    };

    const inject = () => {
      if (cancelled) return;
      const main = document.querySelector('main') || document.body;
      if (!main) return;

      main.querySelectorAll<HTMLElement>('tbody tr').forEach((tr) => {
        const cells = Array.from(tr.querySelectorAll<HTMLElement>('td'));
        const actionCell = cells[cells.length - 1];
        if (!actionCell) return;
        const host = actionCell.querySelector<HTMLElement>('div.flex') || actionCell;
        attachLogoButton(host, tr);
      });

      main.querySelectorAll<HTMLElement>('div.flex').forEach((group) => {
        if (group.closest('table')) return;
        const directBtns = Array.from(group.children).filter(
          (c) => c.tagName === 'BUTTON' || c.tagName === 'A'
        );
        if (directBtns.length === 0) return;
        const card = group.parentElement || group;
        attachLogoButton(group, card);
      });
    };

    fetch(`/api/admin/artists/image?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && Array.isArray(d?.artists)) {
          artistsRef.current = d.artists;
          inject();
        }
      })
      .catch(() => {});

    const observer = new MutationObserver(inject);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
