import { POPULAR_TAMIL_ARTISTS } from '@/lib/topArtistsPresets';
import {
  DEFAULT_SEASONAL_COLLECTIONS,
  SEASONAL_STORAGE_KEY,
} from '@/lib/seasonalCollections';

export type TagFolderKey = 'categories' | 'sections' | 'artists' | 'atoz';

export interface MasterTagItem {
  id: string;
  label: string;
  folder: TagFolderKey;
  status: 'PUBLISHED' | 'HIDDEN';
}

export const MASTER_TAGS_STORAGE_KEY = 'cr_master_tags_v1';

export const TAG_FOLDERS: {
  key: TagFolderKey;
  title: string;
  subtitle: string;
}[] = [
  { key: 'categories', title: 'Categories / Worship', subtitle: 'Worship, Praise, Christmas, Inspirational' },
  { key: 'sections', title: 'Sections & Collections', subtitle: 'All Seasonal Collections & Sections' },
  { key: 'artists', title: 'Artists', subtitle: 'All Top Worship Leaders (Auto-loaded)' },
  { key: 'atoz', title: 'A to Z', subtitle: 'Alphabetical song index tags (A–Z)' },
];

const DEFAULT_CATEGORIES = [
  'Worship',
  'Praise',
  'Christmas',
  'Inspirational',
  'Easter',
  'Thanksgiving',
  'Prayer',
  'Choir',
];

const DEFAULT_SECTIONS = [
  'Recent',
  'Trending',
  'Popular',
  'New Release',
  'Old Tamil Songs',
];

function dedupePush(
  out: MasterTagItem[],
  seen: Set<string>,
  folder: TagFolderKey,
  label: string,
  prefix: string
) {
  const clean = label.trim();
  if (!clean) return;
  const key = `${folder}::${clean.toLowerCase()}`;
  if (seen.has(key)) return;
  seen.add(key);
  out.push({
    id: `${prefix}-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${out.length}`,
    label: clean,
    folder,
    status: 'PUBLISHED',
  });
}

export function buildDefaultMasterTags(extraCategoryNames: string[] = []): MasterTagItem[] {
  const out: MasterTagItem[] = [];
  const seen = new Set<string>();

  // 1. Categories
  [...DEFAULT_CATEGORIES, ...extraCategoryNames].forEach((name) => {
    dedupePush(out, seen, 'categories', name, 'cat');
  });

  // 2. Sections & Seasonal Collections
  DEFAULT_SECTIONS.forEach((s) => dedupePush(out, seen, 'sections', s, 'sec'));
  let seasonalList = DEFAULT_SEASONAL_COLLECTIONS;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(SEASONAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          seasonalList = parsed;
        }
      }
    } catch {}
  }
  seasonalList.forEach((sc) => {
    if (sc && sc.en && sc.status !== 'HIDDEN') {
      dedupePush(out, seen, 'sections', sc.en, 'sec');
    }
  });

  // 3. All Top Artists
  let artistList: { name: string; status?: string }[] = POPULAR_TAMIL_ARTISTS;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('cr_top_artists_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          artistList = parsed;
        }
      }
    } catch {}
  }
  artistList.forEach((a) => {
    if (a && a.name && a.status !== 'HIDDEN') {
      dedupePush(out, seen, 'artists', a.name, 'art');
    }
  });

  // 4. A to Z
  for (let code = 65; code <= 90; code++) {
    dedupePush(out, seen, 'atoz', String.fromCharCode(code), 'az');
  }

  return out;
}

export function loadMasterTags(extraCategoryNames: string[] = []): MasterTagItem[] {
  if (typeof window === 'undefined') return buildDefaultMasterTags(extraCategoryNames);
  try {
    const raw = window.localStorage.getItem(MASTER_TAGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure newly added DB categories are still included once
        const items = parsed as MasterTagItem[];
        const existingCat = new Set(
          items
            .filter((t) => t.folder === 'categories')
            .map((t) => t.label.toLowerCase())
        );
        const merged = [...items];
        for (const name of extraCategoryNames) {
          const clean = name.trim();
          if (clean && !existingCat.has(clean.toLowerCase())) {
            merged.push({
              id: `cat-db-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
              label: clean,
              folder: 'categories',
              status: 'PUBLISHED',
            });
          }
        }
        return merged;
      }
    }
  } catch {}
  return buildDefaultMasterTags(extraCategoryNames);
}

export function saveMasterTags(items: MasterTagItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTER_TAGS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('cr-master-tags-updated'));
  } catch {}
}
