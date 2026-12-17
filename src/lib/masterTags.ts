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
  { key: 'sections', title: 'Sections & Collections', subtitle: 'Published Seasonal Collections & Sections' },
  { key: 'artists', title: 'Artists', subtitle: 'Front page (Featured) Artists only' },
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

/**
 * Reads ONLY the artists placed on the Home / Front Page
 * (featured === true && status !== 'HIDDEN') from cr_top_artists_v2.
 */
function readFrontPageArtists(): {
  featuredList: { name: string; status?: string; featured?: boolean }[];
  featuredKeys: Set<string>;
} {
  const featuredList: { name: string; status?: string; featured?: boolean }[] = [];
  const featuredKeys = new Set<string>();
  if (typeof window === 'undefined') {
    return { featuredList, featuredKeys };
  }
  try {
    const raw = window.localStorage.getItem('cr_top_artists_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((a) => {
          if (!a || !a.name) return;
          if (a.featured === true && a.status !== 'HIDDEN') {
            const k = normalizeTagKey(String(a.name));
            if (k && !featuredKeys.has(k)) {
              featuredKeys.add(k);
              featuredList.push(a);
            }
          }
        });
      }
    }
  } catch {}
  return { featuredList, featuredKeys };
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

  // 2. Sections & Published Seasonal Collections (deduped globally)
  DEFAULT_SECTIONS.forEach((s) => dedupePush(out, seen, 'sections', s, 'sec'));
  const seasonal = readStoredSeasonal();
  seasonal.list.forEach((sc) => {
    if (sc && sc.en && sc.status !== 'HIDDEN') {
      dedupePush(out, seen, 'sections', sc.en, 'sec');
    }
  });

  // 3. ONLY Front Page (Featured) Artists from Admin -> Artists
  const { featuredList } = readFrontPageArtists();
  featuredList.forEach((a) => {
    dedupePush(out, seen, 'artists', a.name, 'art');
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
 * Strictly returns ONLY unique, PUBLISHED tags:
 * - Artists: ONLY Front Page (featured === true && status !== 'HIDDEN') artists!
 * - Sections: excludes HIDDEN seasonal collections
 * - Categories & A-Z: PUBLISHED only
 */
export function getVisiblePublishedTags(extraCategoryNames: string[] = []): MasterTagItem[] {
  const base = loadMasterTags(extraCategoryNames);
  const { featuredList, featuredKeys } = readFrontPageArtists();
  const seasonal = readStoredSeasonal();

  // Keep non-artist published tags
  const nonArtist = base.filter((it) => {
    if (!it || it.status !== 'PUBLISHED') return false;
    if (it.folder === 'artists') return false;
    const key = normalizeTagKey(it.label);
    if (!key) return false;
    if (it.folder === 'sections' && seasonal.hiddenKeys.has(key)) return false;
    return true;
  });

  // Replace artist tags strictly with Front Page (Featured) artists only
  const out = deduplicateMasterTags(nonArtist);
  const seen = new Set(out.map((it) => normalizeTagKey(it.label)));
  featuredList.forEach((a) => {
    const k = normalizeTagKey(a.name);
    if (k && featuredKeys.has(k) && !seen.has(k)) {
      seen.add(k);
      out.push({
        id: `art-front-${k}`,
        label: a.name.trim(),
        folder: 'artists',
        status: 'PUBLISHED',
      });
    }
  });

  return out;
}

export function saveMasterTags(items: MasterTagItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = deduplicateMasterTags(items);
    window.localStorage.setItem(MASTER_TAGS_STORAGE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new Event('cr-master-tags-updated'));
  } catch {}
}
