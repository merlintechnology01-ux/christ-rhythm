'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

export interface ScrollerItem {
  id: string;
  label: string;
  href: string;
}

export default function TopAutoScroller({
  serverSongs,
}: {
  serverSongs: { id: number; title: string; slug: string }[];
}) {
  const [quoteItems, setQuoteItems] = useState<ScrollerItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/quotes', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        const list = Array.isArray(d) ? d : Array.isArray(d?.quotes) ? d.quotes : [];
        const mapped: ScrollerItem[] = list
          .map((q: any, idx: number) => {
            const rawText = String(q?.text || '').trim();
            if (!rawText) return null;
            const firstLine = rawText.split(/\r?\n/)[0]?.trim() || rawText;
            const href =
              q?.href && String(q.href).trim()
                ? String(q.href).trim()
                : `/songs?q=${encodeURIComponent(firstLine.split(/\s+/).slice(0, 4).join(' '))}`;
            return {
              id: `q-${q?.id ?? idx}`,
              label: firstLine,
              href,
            };
          })
          .filter(Boolean) as ScrollerItem[];
        setQuoteItems(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const items = useMemo(() => {
    const merged: ScrollerItem[] = [];
    const seen = new Set<string>();

    // Admin-selected home_marquee songs first
    for (const s of serverSongs) {
      const key = (s.title || '').trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push({
        id: `s-${s.id}`,
        label: s.title,
        href: `/song/${s.slug}`,
      });
    }

    // Also include songs saved earlier via Promotion -> Quotes
    for (const q of quoteItems) {
      const key = q.label.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push(q);
    }

    return merged;
  }, [serverSongs, quoteItems]);

  if (items.length === 0) return null;

  // Repeat enough times so the seamless track always exceeds viewport width (even for 1 song)
  const repeatFactor = Math.max(2, Math.ceil(10 / items.length));
  const halfTrack: ScrollerItem[] = [];
  for (let r = 0; r < repeatFactor; r++) {
    items.forEach((it, idx) => halfTrack.push({ ...it, id: `${it.id}-r${r}-${idx}` }));
  }
  const fullTrack = [...halfTrack, ...halfTrack];

  return (
    <div
      className="cr-scroller-wrap overflow-hidden border-b border-amber-400/35 py-2"
      style={{ backgroundColor: '#071930', color: '#fef3c7' }}
    >
      <div className="cr-marquee-track">
        {fullTrack.map((item, idx) => (
          <Link
            key={`${item.id}-${idx}`}
            href={item.href}
            className="inline-flex items-center gap-2 px-3.5 py-1 mx-2 rounded-full text-xs font-bold whitespace-nowrap transition hover:brightness-110 shrink-0"
            style={{
              backgroundColor: 'rgba(245, 173, 66, 0.16)',
              border: '1px solid rgba(245, 173, 66, 0.5)',
              color: '#fef3c7',
            }}
          >
            <span style={{ color: '#f5ad42' }}>★</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
