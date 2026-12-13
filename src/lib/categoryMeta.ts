export type CategoryStatus = 'PUBLISHED' | 'HIDDEN';

export interface CategoryMeta {
  desc: string;
  tags: string[];
  status: CategoryStatus;
}

const META_PREFIX = '__CR_META__:';

export function slugifyCategory(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `category-${Date.now()}`;
}

export function parseTagsInput(raw: string | string[] | undefined): string[] {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : raw.split(',');
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of arr) {
    const clean = String(t).trim().replace(/^#+/, '');
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

export function decodeCategoryMeta(rawDescription: string | null | undefined): CategoryMeta {
  if (!rawDescription) return { desc: '', tags: [], status: 'PUBLISHED' };
  if (rawDescription.startsWith(META_PREFIX)) {
    try {
      const parsed = JSON.parse(rawDescription.slice(META_PREFIX.length));
      return {
        desc: typeof parsed.desc === 'string' ? parsed.desc : '',
        tags: parseTagsInput(parsed.tags),
        status: parsed.status === 'HIDDEN' ? 'HIDDEN' : 'PUBLISHED',
      };
    } catch {
      return { desc: rawDescription, tags: [], status: 'PUBLISHED' };
    }
  }
  return { desc: rawDescription, tags: [], status: 'PUBLISHED' };
}

export function encodeCategoryMeta(meta: CategoryMeta): string {
  return (
    META_PREFIX +
    JSON.stringify({
      desc: (meta.desc || '').trim(),
      tags: parseTagsInput(meta.tags),
      status: meta.status === 'HIDDEN' ? 'HIDDEN' : 'PUBLISHED',
    })
  );
}
