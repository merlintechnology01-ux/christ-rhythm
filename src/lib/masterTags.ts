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
  { key: 'artists', title: 'Artists', subtitle: 'Open / Published Worship Leaders only' },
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

/**
 * Normalizes a label for strict global deduplication.
 * e.g. "New Year" & "newyear" -> "newyear"
 *      "Fr. S. J. Berchmans" & "Fr S J Berchmans" -> "frsjberchmans"
 */
export function normalizeTagKey(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9஀-௿ഀ-ൿఀ-౿ऀ-ॿಀ-೿]+/g, '')
    .trim();
}

function dedupePush(
  out: MasterTagItem[],
  seen: Set<string>,
  folder: TagFolderKey,
  label: string,
  prefix: string,
  status: 'PUBLISHED' | 'HIDDEN' = 'PUBLISHED'
) {
  const clean = label.trim();
  if (!clean) return;
  const key = normalizeTagKey(clean);
  if (!key || seen.has(key)) return;
  seen.add(key);
  out.push({
    id: `${prefix}-${key}-${out.length}`,
    label: clean,
    folder,
    status,
  });
}

function readStoredArtists(): { hasSaved: boolean; publishedKeys: Set<string>; hiddenKeys: Set<string>; list: { name: string; status?: string }[] } {
  const publishedKeys = new Set<string>();
  const hiddenKeys = new Set<string>();
  if (typeof window === 'undefined') {
    return { hasSaved: false, publishedKeys, hiddenKeys, list: POPULAR_TAMIL_ARTISTS };
  }
  try {
    const raw = window.localStorage.getItem('cr_top_artists_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((a) => {
          if (!a || !a.name) return;
          const k = normalizeTagKey(String(a.name));
          if (!k) return;
          if (a.status === 'HIDDEN') {
            hiddenKeys.add(k);
          } else {
            publishedKeys.add(k);
          }
        });
        return { hasSaved: true, publishedKeys, hiddenKeys, list: parsed };
      }
    }
  } catch {}
  return { hasSaved: false, publishedKeys, hiddenKeys, list: POPULAR_TAMIL_ARTISTS };
}

function readStoredSeasonal(): { hiddenKeys: Set<string>; list: { en?: string; status?: string }[] } {
  const hiddenKeys = new Set<string>();
  if (typeof window === 'undefined') {
    return { hiddenKeys, list: DEFAULT_SEASONAL_COLLECTIONS };
  }
  try {
    const raw = window.localStorage.getItem(SEASONAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((sc) => {
          if (!sc || !sc.en) return;
          const k = normalizeTagKey(String(sc.en));
          if (k && sc.status === 'HIDDEN') hiddenKeys.add(k);
        });
        return { hiddenKeys, list: parsed };
      }
    }
  } catch {}
  return { hiddenKeys, list: DEFAULT_SEASONAL_COLLECTIONS };
}

export function deduplicateMasterTags(items: MasterTagItem[]): MasterTagItem[] {
  const out: MasterTagItem[] = [];
  const seen = new Set<string>();
  items.forEach((it) => {
    if (!it || !it.label) return;
    const clean = it.label.trim();
    const key = normalizeTagKey(clean);
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push({ ...it, label: clean });
  });
  return out;
}

export function buildDefaultMasterTags(extraCategoryNames: string[] = []): MasterTagItem[] {
  const out: MasterTagItem[] = [];
  const seen = new Set<string>();

  // 1. Categories
  [...DEFAULT_CATEGORIES, ...extraCategoryNames].forEach((name) => {
    dedupePush(out, seen, 'categories', name, 'cat');
  });

  // 2. Sections & Seasonal Collections (only PUBLISHED, no duplicates with Categories)
  DEFAULT_SECTIONS.forEach((s) => dedupePush(out, seen, 'sections', s, 'sec'));
  const seasonal = readStoredSeasonal();
  seasonal.list.forEach((sc) => {
    if (sc && sc.en && sc.status !== 'HIDDEN') {
      dedupePush(out, seen, 'sections', sc.en, 'sec');
    }
  });

  // 3. Only OPEN / PUBLISHED Artists from Admin -> Artists
  const artists = readStoredArtists();
  artists.list.forEach((a) => {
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
      if (Array.isArray(parsed)) {
        return deduplicateMasterTags(parsed as MasterTagItem[]);
      }
    }
  } catch {}
  return buildDefaultMasterTags(extraCategoryNames);
}

/**
 * Strictly returns ONLY unique, PUBLISHED tags synced with:
 * - Admin -> Tag Folders (PUBLISHED only)
 * - Admin -> Artists (excludes HIDDEN or removed artists when saved list exists)
 * - Admin -> Seasonal Collections (excludes HIDDEN collections)
 */
export function getVisiblePublishedTags(extraCategoryNames: string[] = []): MasterTagItem[] {
  const base = loadMasterTags(extraCategoryNames);
  const artists = readStoredArtists();
  const seasonal = readStoredSeasonal();

  const filtered = base.filter((it) => {
    if (!it || it.status !== 'PUBLISHED') return false;
    const key = normalizeTagKey(it.label);
    if (!key) return false;

    if (it.folder === 'artists') {
      if (artists.hiddenKeys.has(key)) return false;
      if (artists.hasSaved && artists.publishedKeys.size > 0 && !artists.publishedKeys.has(key)) {
        return false;
      }
    }

    if (it.folder === 'sections' && seasonal.hiddenKeys.has(key)) {
      return false;
    }

    return true;
  });

  return deduplicateMasterTags(filtered);
}

export function saveMasterTags(items: MasterTagItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = deduplicateMasterTags(items);
    window.localStorage.setItem(MASTER_TAGS_STORAGE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new Event('cr-master-tags-updated'));
  } catch {}
}
