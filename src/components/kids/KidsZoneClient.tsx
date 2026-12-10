'use client';

import { useEffect, useState } from 'react';

const STORIES = [
  {
    title: "Noah's Big Ark",
    ref: 'Genesis 6–9',
    summary:
      'God asked Noah to build a big boat and kept Noah, his family, and the animals safe through the flood, then put a rainbow in the sky as His promise.',
    lesson: 'Always trust and obey God, even when it looks hard!',
  },
  {
    title: 'David & Goliath',
    ref: '1 Samuel 17',
    summary:
      'Young shepherd David trusted God and defeated the giant Goliath with just one smooth stone and a sling.',
    lesson: 'With God on your side, you are never too small!',
  },
  {
    title: "Daniel in the Lions' Den",
    ref: 'Daniel 6',
    summary:
      'Daniel prayed to God three times every day. God sent an angel to shut the mouths of the lions and keep Daniel completely safe.',
    lesson: 'Never be afraid to pray to Jesus every day!',
  },
  {
    title: 'Jesus Feeds 5,000',
    ref: 'John 6:1–14',
    summary:
      'A little boy shared his 5 loaves of bread and 2 small fish with Jesus, and Jesus multiplied them to feed over 5,000 people!',
    lesson: 'When we share what we have with Jesus, He can do miracles!',
  },
];

const KIDS_SONGS = [
  {
    title: 'Jesus Loves Me',
    lyrics:
      'Jesus loves me! this I know,\nFor the Bible tells me so;\nLittle ones to Him belong,\nThey are weak, but He is strong.\n\nYes, Jesus loves me!\nYes, Jesus loves me!\nYes, Jesus loves me!\nThe Bible tells me so.',
  },
  {
    title: 'This Little Light of Mine',
    lyrics:
      "This little light of mine, I'm gonna let it shine,\nThis little light of mine, I'm gonna let it shine,\nThis little light of mine, I'm gonna let it shine,\nLet it shine, let it shine, let it shine!",
  },
  {
    title: "He's Got the Whole World in His Hands",
    lyrics:
      "He's got the whole world in His hands,\nHe's got the whole wide world in His hands,\nHe's got the whole world in His hands,\nHe's got the whole world in His hands.",
  },
];

const MEMORY_VERSES = [
  { ref: 'John 3:16', text: 'For God so loved the world that He gave His only begotten Son.' },
  { ref: 'Psalm 23:1', text: 'The Lord is my shepherd; I shall not want.' },
  { ref: 'Philippians 4:13', text: 'I can do all things through Christ who strengthens me.' },
  { ref: 'Proverbs 3:5', text: 'Trust in the Lord with all your heart.' },
];

const QUIZ = [
  {
    q: 'Who built the big ark to save his family and the animals?',
    options: ['Moses', 'Noah', 'David', 'Peter'],
    answer: 1,
  },
  {
    q: 'What did David use to defeat Goliath?',
    options: ['A sword', 'A spear', 'A sling and a stone', 'A trumpet'],
    answer: 2,
  },
  {
    q: 'How many loaves of bread did the little boy share with Jesus?',
    options: ['5 loaves', '12 loaves', '2 loaves', '10 loaves'],
    answer: 0,
  },
  {
    q: 'Who shut the mouths of the lions to protect Daniel?',
    options: ['King Darius', 'An angel from God', 'Elijah', 'Jonah'],
    answer: 1,
  },
];

export default function KidsZoneClient({ initialTab = 'stories' }: { initialTab?: string }) {
  const [tab, setTab] = useState<'stories' | 'songs' | 'verses' | 'quiz'>(
    (['stories', 'songs', 'verses', 'quiz'].includes(initialTab) ? initialTab : 'stories') as any
  );
  const [stars, setStars] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    if (['stories', 'songs', 'verses', 'quiz'].includes(initialTab)) {
      setTab(initialTab as any);
    }
  }, [initialTab]);

  const toggleStar = (ref: string) => {
    setStars((prev) => (prev.includes(ref) ? prev.filter((r) => r !== ref) : [...prev, ref]));
  };

  const score = QUIZ.reduce((acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc), 0);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#06295c] via-blue-800 to-indigo-800 rounded-3xl p-8 text-white shadow-md">
        <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-[#06295c] text-xs font-extrabold uppercase mb-3">
          Christ Kids Zone
        </span>
        <h1 className="text-3xl font-extrabold">Welcome to Christ Kids!</h1>
        <p className="text-sm text-blue-100 mt-1">
          Bible Stories, Sunday School Worship Songs, Memory Verses, and Fun Bible Quizzes.
        </p>

        <div className="flex flex-wrap gap-2 mt-6">
          {[
            ['stories', '📖 Bible Stories'],
            ['songs', '🎵 Kids Songs'],
            ['verses', '⭐ Memory Verses'],
            ['quiz', '🎮 Bible Quiz'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === key ? 'bg-amber-400 text-[#06295c]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'stories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STORIES.map((s) => (
            <div key={s.title} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#06295c]">{s.title}</h2>
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">
                  {s.ref}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{s.summary}</p>
              <div className="p-3 rounded-xl bg-blue-50 text-xs font-bold text-[#06295c]">
                Lesson: {s.lesson}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'songs' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {KIDS_SONGS.map((song) => (
            <div key={song.title} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <h2 className="text-lg font-extrabold text-[#06295c]">🎵 {song.title}</h2>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">
                {song.lyrics}
              </pre>
            </div>
          ))}
        </div>
      )}

      {tab === 'verses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MEMORY_VERSES.map((v) => {
            const gotStar = stars.includes(v.ref);
            return (
              <div key={v.ref} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold text-amber-600 uppercase">{v.ref}</div>
                  <p className="text-base font-bold text-[#06295c] mt-1">&ldquo;{v.text}&rdquo;</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleStar(v.ref)}
                  className={`self-start px-4 py-2 rounded-xl text-xs font-bold transition ${
                    gotStar ? 'bg-amber-400 text-[#06295c]' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {gotStar ? '⭐ Memorized!' : 'Mark as Memorized'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'quiz' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#06295c]">Kids Bible Quiz</h2>
            <span className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
              Score: {score} / {QUIZ.length}
            </span>
          </div>
          <div className="space-y-5">
            {QUIZ.map((item, qIdx) => (
              <div key={item.q} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-sm text-[#06295c]">
                  {qIdx + 1}. {item.q}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, oIdx) => {
                    const picked = answers[qIdx] === oIdx;
                    const isCorrect = item.answer === oIdx;
                    let cls = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100';
                    if (answers[qIdx] !== undefined) {
                      if (isCorrect) cls = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                      else if (picked) cls = 'bg-rose-100 border-rose-400 text-rose-900';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`text-left px-3.5 py-2 rounded-lg border text-xs transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
