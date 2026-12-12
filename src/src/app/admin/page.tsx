import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  let songsCount = 0;
  let praisesCount = 0;
  let versesCount = 0;
  let artistsCount = 0;

  try {
    const [s, p, v, a] = await Promise.all([
      prisma.song.count().catch(() => 0),
      prisma.praise.count().catch(() => 0),
      prisma.dailyVerse.count().catch(() => 0),
      prisma.artist.count().catch(() => 0),
    ]);
    songsCount = s;
    praisesCount = p;
    versesCount = v;
    artistsCount = a;
  } catch (err) {
    console.error('Admin overview DB warning:', err);
  }

  const stats = [
    { label: 'Total Songs', value: songsCount, href: '/admin/songs' },
    { label: '1000 Praises', value: praisesCount, href: '/admin/praises' },
    { label: 'Daily Verses', value: versesCount, href: '/admin/verses' },
    { label: 'Artists', value: artistsCount, href: '/admin/artists' },
  ];

  const sections = [
    { icon: '🎵', title: 'Songs', desc: 'Add, edit, publish, or hide 5-language songs', href: '/admin/songs' },
    { icon: '🙏', title: '1000 Praises', desc: 'Clean single-line view with Publish / Hide / Edit / Delete', href: '/admin/praises' },
    { icon: '📖', title: 'Daily Verses', desc: 'Edit verses & bulk upload Excel/CSV', href: '/admin/verses' },
    { icon: '🖼️', title: 'Verse Images', desc: 'Create & edit Tamil/English verse image cards', href: '/admin/verse-images' },
    { icon: '📚', title: 'Bible Hub & Presenter', desc: 'Manage 66 books hub, plans & church present mode', href: '/admin/bible-hub' },
    { icon: '✨', title: 'Daily Devotion', desc: 'Edit Devotion, கவிதை, கதை & விளக்கவுரைகள்', href: '/admin/devotion' },
    { icon: '📽️', title: 'PPT Presenter', desc: 'Manage church song projection slides', href: '/admin/ppt-presenter' },
    { icon: '🎤', title: 'Top Artists', desc: 'Manage Singers & Composers list (letter badge pills)', href: '/admin/artists' },
    { icon: '🧒', title: 'Christ Kids', desc: 'Stories, memory verses, puzzles & colouring', href: '/admin/kids' },
    { icon: '❓', title: 'Bible Quiz', desc: 'Children & Adult quiz management', href: '/admin/quiz' },
  ];

  return (
    <div className="min-h-screen bg-[#0f1115] text-white p-6 sm:p-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
            Christ Rhythm Admin
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Dashboard Overview
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/verse-image"
            className="rounded-xl bg-[#3b2a82] hover:bg-[#4c37a3] px-4 py-2 text-xs font-bold text-white transition"
          >
            Verse Images
          </Link>
          <Link
            href="/bible/hub"
            className="rounded-xl bg-[#171a21] border border-slate-700 hover:border-[#f5ad42] px-4 py-2 text-xs font-bold text-slate-200 transition"
          >
            Bible Hub
          </Link>
          <Link
            href="/"
            className="rounded-xl bg-[#f5ad42] hover:bg-amber-400 px-4 py-2 text-xs font-bold text-[#0f1115] transition"
          >
            View Live Site →
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => (
          <Link
            key={st.label}
            href={st.href}
            className="rounded-2xl bg-[#171a21] border border-slate-800 hover:border-[#f5ad42]/70 p-5 transition"
          >
            <p className="text-xs font-semibold text-slate-400">{st.label}</p>
            <p className="text-3xl font-extrabold text-white mt-2">{st.value}</p>
          </Link>
        ))}
      </div>

      {/* All Manageable Features */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Manage All Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((sec) => (
            <Link
              key={sec.title}
              href={sec.href}
              className="rounded-2xl bg-[#171a21] border border-slate-800 hover:border-[#f5ad42]/70 p-5 space-y-1.5 transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg">{sec.icon}</span>
                <h3 className="text-base font-bold text-white">{sec.title}</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{sec.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
