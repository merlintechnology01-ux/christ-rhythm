export type SeasonalCollectionItem = {
  id: string;
  en: string;
  ta: string;
  q: string;
  gradient: string;
  iconIndex: number;
  status: 'PUBLISHED' | 'HIDDEN';
};

export const SEASONAL_STORAGE_KEY = 'cr_seasonal_collections_v1';

export const DEFAULT_SEASONAL_COLLECTIONS: SeasonalCollectionItem[] = [
  { id: 'sc-wedding', en: 'Wedding', ta: 'திருமண பாடல்கள்', q: 'wedding', gradient: 'linear-gradient(135deg,#f59e0b,#b45309)', iconIndex: 6, status: 'PUBLISHED' },
  { id: 'sc-communion', en: 'Communion', ta: 'திருவிருந்து பாடல்கள்', q: 'communion', gradient: 'linear-gradient(135deg,#be123c,#881337)', iconIndex: 3, status: 'PUBLISHED' },
  { id: 'sc-thanksgiving', en: 'Thanksgiving', ta: 'நன்றி பாடல்கள்', q: 'thanks', gradient: 'linear-gradient(135deg,#0d9488,#0f766e)', iconIndex: 5, status: 'PUBLISHED' },
  { id: 'sc-easter', en: 'Easter', ta: 'உயிர்த்தெழுதல்', q: 'easter', gradient: 'linear-gradient(135deg,#0284c7,#1d4ed8)', iconIndex: 3, status: 'PUBLISHED' },
  { id: 'sc-good-friday', en: 'Good Friday', ta: 'புனித வெள்ளி', q: 'cross', gradient: 'linear-gradient(135deg,#475569,#1e293b)', iconIndex: 3, status: 'PUBLISHED' },
  { id: 'sc-christmas', en: 'Christmas', ta: 'கிறிஸ்துமஸ் பாடல்கள்', q: 'christmas', gradient: 'linear-gradient(135deg,#dc2626,#15803d)', iconIndex: 5, status: 'PUBLISHED' },
  { id: 'sc-new-year', en: 'New Year', ta: 'புத்தாண்டு பாடல்கள்', q: 'new year', gradient: 'linear-gradient(135deg,#7c3aed,#db2777)', iconIndex: 5, status: 'PUBLISHED' },
  { id: 'sc-praise-worship', en: 'Praise & Worship', ta: 'துதி பாடல்கள்', q: 'praise', gradient: 'linear-gradient(135deg,#6366f1,#4338ca)', iconIndex: 0, status: 'PUBLISHED' },
  { id: 'sc-prayer', en: 'Prayer', ta: 'ஜெப பாடல்கள்', q: 'prayer', gradient: 'linear-gradient(135deg,#0891b2,#0e7490)', iconIndex: 6, status: 'PUBLISHED' },
  { id: 'sc-healing', en: 'Healing', ta: 'சுகமளிக்கும் பாடல்கள்', q: 'healing', gradient: 'linear-gradient(135deg,#059669,#047857)', iconIndex: 4, status: 'PUBLISHED' },
  { id: 'sc-holy-spirit', en: 'Holy Spirit', ta: 'பரிசுத்த ஆவியானவர்', q: 'spirit', gradient: 'linear-gradient(135deg,#ea580c,#c2410c)', iconIndex: 7, status: 'PUBLISHED' },
  { id: 'sc-cross-blood', en: 'Cross & Blood', ta: 'சிலுவை பாடல்கள்', q: 'blood', gradient: 'linear-gradient(135deg,#9f1239,#4c0519)', iconIndex: 3, status: 'PUBLISHED' },
  { id: 'sc-comfort', en: 'Comfort', ta: 'ஆறுதல் பாடல்கள்', q: 'comfort', gradient: 'linear-gradient(135deg,#0f766e,#115e59)', iconIndex: 4, status: 'PUBLISHED' },
  { id: 'sc-revival', en: 'Revival', ta: 'எழுப்புதல் பாடல்கள்', q: 'revival', gradient: 'linear-gradient(135deg,#d97706,#92400e)', iconIndex: 7, status: 'PUBLISHED' },
  { id: 'sc-victory', en: 'Victory', ta: 'ஜெய கீதங்கள்', q: 'victory', gradient: 'linear-gradient(135deg,#2563eb,#1e3a8a)', iconIndex: 2, status: 'PUBLISHED' },
  { id: 'sc-old-tamil', en: 'Old Tamil Songs', ta: 'பழைய கிறிஸ்தவ பாடல்கள்', q: 'old', gradient: 'linear-gradient(135deg,#7e22ce,#581c87)', iconIndex: 4, status: 'PUBLISHED' },
];
