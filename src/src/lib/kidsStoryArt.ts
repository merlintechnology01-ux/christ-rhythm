export type StoryMotif =
  | 'creation'
  | 'ark'
  | 'shepherd'
  | 'david'
  | 'star'
  | 'sea'
  | 'lion'
  | 'crown'
  | 'cross'
  | 'dove';

export interface StoryArtScene {
  id: number;
  title: string;
  motif: StoryMotif;
  sky: string;
  sun: string;
  hills: string;
  subject: string;
  accent: string;
}

const SCENE_TITLES = [
  'God Creates the World',
  'Adam & Eve in Eden',
  "Noah's Ark & Rainbow",
  'The Tower of Babel',
  "Abraham's Starry Promise",
  'God Provides for Isaac',
  "Jacob's Ladder Dream",
  "Joseph's Colorful Coat",
  'Baby Moses in the Basket',
  'The Burning Bush',
  'Crossing the Red Sea',
  'The Ten Commandments',
  'Walls of Jericho Fall',
  "Gideon's 300 Torchbearers",
  'Samson & God’s Strength',
  'Ruth & Naomi’s Kindness',
  'Hannah’s Prayer for Samuel',
  'Young Samuel Hears God',
  'David & Goliath',
  'David & Jonathan',
  "Solomon's Wise Heart",
  'Elijah Fed by Ravens',
  'Elijah & Chariot of Fire',
  'Naaman Healed in Jordan',
  'Brave Queen Esther',
  'Faithful Job',
  "Daniel in the Lions' Den",
  'Three Friends in the Fire',
  'Jonah & the Big Fish',
  'Birth of Jesus in Bethlehem',
  'Wise Men Follow the Star',
  'Boy Jesus in the Temple',
  'Jesus Baptized in Jordan',
  'Jesus Calls Fishermen',
  'Wedding at Cana Miracle',
  'Jesus Feeds 5,000',
  'Jesus Walks on Water',
  'The Good Samaritan',
  'The Prodigal Son Returns',
  'The Lost Sheep Found',
  'Zacchaeus Climbs a Tree',
  'Jesus Heals Blind Bartimaeus',
  'Jesus Blesses Little Children',
  'Lazarus Raised to Life',
  'Palm Sunday Hosanna',
  'The Last Supper',
  'Jesus on the Cross',
  'Jesus Is Risen!',
  'Road to Emmaus',
  'Pentecost Holy Spirit Fire',
];

const MOTIFS: StoryMotif[] = [
  'creation', 'dove', 'ark', 'crown', 'star',
  'dove', 'star', 'crown', 'sea', 'cross',
  'sea', 'crown', 'david', 'star', 'lion',
  'dove', 'star', 'dove', 'david', 'shepherd',
  'crown', 'dove', 'star', 'sea', 'crown',
  'dove', 'lion', 'star', 'sea', 'star',
  'star', 'crown', 'dove', 'sea', 'crown',
  'shepherd', 'sea', 'shepherd', 'shepherd', 'shepherd',
  'shepherd', 'star', 'dove', 'cross', 'crown',
  'cross', 'cross', 'cross', 'dove', 'star',
];

const PALETTES: Array<[string, string, string, string, string]> = [
  ['#38bdf8', '#fde047', '#22c55e', '#f97316', '#ec4899'],
  ['#60a5fa', '#fef08a', '#16a34a', '#a855f7', '#f43f5e'],
  ['#0ea5e9', '#facc15', '#0284c7', '#b45309', '#f472b6'],
  ['#818cf8', '#fde68a', '#10b981', '#eab308', '#ef4444'],
  ['#1e3a8a', '#fde047', '#312e81', '#f59e0b', '#38bdf8'],
  ['#7dd3fc', '#fef9c3', '#4ade80', '#d97706', '#fb7185'],
  ['#312e81', '#fef08a', '#4338ca', '#fbbf24', '#c084fc'],
  ['#fb923c', '#fde047', '#15803d', '#ec4899', '#3b82f6'],
  ['#22d3ee', '#fef08a', '#0ea5e9', '#d97706', '#22c55e'],
  ['#f97316', '#fef08a', '#9a3412', '#ef4444', '#facc15'],
];

export const STORY_SCENES: StoryArtScene[] = SCENE_TITLES.map((title, idx) => {
  const pal = PALETTES[idx % PALETTES.length];
  return {
    id: idx + 1,
    title,
    motif: MOTIFS[idx % MOTIFS.length],
    sky: pal[0],
    sun: pal[1],
    hills: pal[2],
    subject: pal[3],
    accent: pal[4],
  };
});

export function getStoryScene(storyNumber: number): StoryArtScene {
  const index = Math.max(0, Math.min(STORY_SCENES.length - 1, (storyNumber || 1) - 1));
  return STORY_SCENES[index];
}
