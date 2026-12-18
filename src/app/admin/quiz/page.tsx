'use client';

import { useState } from 'react';
import Link from 'next/link';
import BibleQuizClient from '@/components/quiz/BibleQuizClient';

export default function AdminQuizPage() {
  const [section, setSection] = useState<'children' | 'adult'>('children');

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c] dark:text-white">
            Quiz Manager (10 Languages)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Manage and preview Children&apos;s &amp; Adult Bible Quizzes across all 10 languages with Romanized mode and audio.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/kids"
            className="px-4 py-2 rounded-xl bg-[#06295c] text-white text-xs font-extrabold hover:bg-blue-900"
          >
            + Add / Edit Quiz Questions
          </Link>
          <Link
            href="/quiz"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-amber-400 text-[#06295c] text-xs font-extrabold hover:bg-amber-300"
          >
            Open Live Quiz →
          </Link>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSection('children')}
          className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
            section === 'children'
              ? 'bg-[#06295c] text-white'
              : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
          }`}
        >
          🧒 Children&apos;s Quiz
        </button>
        <button
          type="button"
          onClick={() => setSection('adult')}
          className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
            section === 'adult'
              ? 'bg-[#06295c] text-white'
              : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
          }`}
        >
          🧑 Adult Quiz
        </button>
      </div>

      <BibleQuizClient initialType={section} />
    </div>
  );
}
