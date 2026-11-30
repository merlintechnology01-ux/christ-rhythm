export interface SongItem {
  id: number;
  title: string;
  tamilTitle?: string | null;
  slug: string;
  lyrics: string;
  chords?: string | null;
  duration?: string | null;
  language: string;
  views: number;
  status: 'DRAFT' | 'PUBLISHED';
  artist?: { id: number; name: string; slug: string } | null;
  category?: { id: number; name: string; slug: string } | null;
}

export interface PraiseItem {
  id: number;
  number: number;
  title: string;
  tamilText?: string | null;
  reference?: string | null;
}

export interface DailyVerseItem {
  id: number;
  verse: string;
  reference: string;
  devotional?: string | null;
  verseDate: string | Date;
}
