'use client';

import Link from 'next/link';
import { useState } from 'react';

type TabKey = 'stories' | 'quiz' | 'memory' | 'match' | 'worksheets' | 'activities';

const STORIES = [
  {
    id: 1,
    title: 'David and Goliath',
    ref: '1 Samuel 17',
    color: '#fef3c7',
    accent: '#b45309',
    summary: 'Young David trusted God and stayed brave even when everyone else was afraid of the giant Goliath.',
    lesson: 'With God on our side, we can be brave even when something looks very big!',
  },
  {
    id: 2,
    title: "Noah's Ark",
    ref: 'Genesis 6–9',
    color: '#e0f2fe',
    accent: '#0369a1',
    summary: 'Noah listened carefully to God and built a big boat to keep his family and all the animals safe during the flood.',
    lesson: 'God always keeps His promises — the rainbow reminds us of His love!',
  },
  {
    id: 3,
    title: 'Daniel in the Lions’ Den',
    ref: 'Daniel 6',
    color: '#ede9fe',
    accent: '#6d28d9',
    summary: 'Daniel kept praying to God every day. Even in the lions’ den, God sent an angel to protect him.',
    lesson: 'Never stop praying — God hears us and protects us.',
  },
  {
    id: 4,
    title: 'The Good Samaritan',
    ref: 'Luke 10:25–37',
    color: '#dcfce7',
    accent: '#15803d',
    summary: 'A kind traveller stopped to help a hurt stranger when others walked right past him.',
    lesson: 'Jesus teaches us to show kindness to everyone.',
  },
];

const QUIZ_QUESTIONS = [
  {
    q: 'Who built the big ark to save his family and the animals?',
    options: ['Noah', 'Moses', 'David', 'Peter'],
    answer: 'Noah',
  },
  {
    q: 'Which brave shepherd boy defeated Goliath with God’s help?',
    options: ['Joseph', 'David', 'Joshua', 'Samuel'],
    answer: 'David',
  },
  {
    q: 'Who was kept safe inside the lions’ den?',
    options: ['Elijah', 'Jonah', 'Daniel', 'Paul'],
    answer: 'Daniel',
  },
  {
    q: 'Who led the Israelites safely across the Red Sea?',
    options: ['Abraham', 'Moses', 'Solomon', 'Isaac'],
    answer: 'Moses',
  },
  {
    q: 'What sign did God put in the sky as a promise after the flood?',
    options: ['A star', 'A rainbow', 'A cloud', 'A dove'],
    answer: 'A rainbow',
  },
];

const MEMORY_TARGET = ['The', 'Lord', 'is', 'my', 'shepherd', 'Psalm', '23:1'];
const MEMORY_SCRAMBLED = ['shepherd', '23:1', 'Lord', 'is', 'The', 'Psalm', 'my'];

const MATCH_PAIRS = [
  { id: 'noah', person: 'Noah', clue: 'Built an ark & saw a rainbow' },
  { id: 'david', person: 'David', clue: 'Wrote Psalms & beat Goliath' },
  { id: 'daniel', person: 'Daniel', clue: 'Prayed & stayed safe with lions' },
  { id: 'moses', person: 'Moses', clue: 'Crossed the Red Sea' },
];

const WORKSHEETS = [
  {
    title: 'Memory Verse Tracing Sheet',
    body: [
      'Trace & write slowly:',
      '',
      '"The Lord is my shepherd." — Psalm 23:1',
      '',
      '"Children, obey your parents in the Lord." — Ephesians 6:1',
      '',
      'Draw a happy heart around your favourite word!',
    ].join('\n'),
  },
  {
    title: 'Bible Word Scramble',
    body: [
      'Unscramble these Bible words:',
      '',
      '1. HANO  ->  ________  (Built an ark)',
      '2. VDDIA ->  ________  (Shepherd king)',
      '3. LEINAD -> ________  (Lions’ den)',
      '4. OSEMS ->  ________  (Red Sea)',
    ].join('\n'),
  },
  {
    title: 'Kindness Rainbow Drawing',
    body: [
      'Draw a big 7-colour rainbow on this page.',
      'Inside each stripe, write one kind thing you can do this week:',
      '• Share a smile',
      '• Help at home',
      '• Pray for a friend',
      '• Say thank you',
    ].join('\n'),
  },
];

const KINDNESS_TASKS = [
  'Say a short thank-you prayer before bed',
  'Help a parent or sibling with one small chore',
  'Read or listen to one Bible story today',
  'Share a kind word with a friend',
  'Practice your memory verse aloud',
];

export default function KidsActivitiesClient() {
  const [tab, setTab] = useState<TabKey>('stories');

  // Quiz state
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  // Memory verse game state
  const [builtWords, setBuiltWords] = useState<string[]>([]);
  const [memMsg, setMemMsg] = useState('');

  // Matching game state
  const [selPerson, setSelPerson] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [matchMsg, setMatchMsg] = useState('');

  // Checklist state (local only, never uploaded)
  const [doneTasks, setDoneTasks] = useState<number[]>([]);

  const handleQuizPick = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === QUIZ_QUESTIONS[qIdx].answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQ = () => {
    if (qIdx + 1 >= QUIZ_QUESTIONS.length) {
      setQuizDone(true);
    } else {
      setQIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const resetQuiz = () => {
    setQIdx(0);
    setScore(0);
    setPicked(null);
    setQuizDone(false);
  };

  const tapMemoryWord = (w: string) => {
    if (builtWords.includes(w)) return;
    const next = [...builtWords, w];
    setBuiltWords(next);
    if (next.length === MEMORY_TARGET.length) {
      const ok = next.every((val, i) => val === MEMORY_TARGET[i]);
      setMemMsg(ok ? 'Wonderful job! You got the whole verse right!' : 'Good try! Tap Reset and put the words in order again.');
    }
  };

  const tryMatchClue = (id: string) => {
    if (!selPerson || matched.includes(id)) return;
    if (selPerson === id) {
      setMatched((m) => [...m, id]);
      setMatchMsg('Great match!');
      setSelPerson(null);
    } else {
      setMatchMsg('Almost! Try matching a different clue.');
    }
  };

  const toggleTask = (i: number) => {
    setDoneTasks((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const tabs: Array<{ key: TabKey; label: string; bg: string }> = [
    { key: 'stories', label: 'Bible Stories', bg: '#f59e0b' },
    { key: 'quiz', label: 'Character Quiz', bg: '#8b5cf6' },
    { key: 'memory', label: 'Memory Verse Game', bg: '#10b981' },
    { key: 'match', label: 'Matching Game', bg: '#0ea5e9' },
    { key: 'worksheets', label: 'Printable Sheets', bg: '#ec4899' },
    { key: 'activities', label: 'Kindness Checklist', bg: '#f97316' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Safe Child-Friendly Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 shadow-lg text-center border"
        style={{ background: 'linear-gradient(135deg, #2a184a 0%, #0b2444 60%, #4c1d95 100%)', borderColor: '#f5ad42', color: '#ffffff' }}
      >
        <span
          className="inline-block px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-2"
          style={{ backgroundColor: '#f5ad42', color: '#071930' }}
        >
          100% Child-Safe · No Chat · No Sign-Up Required
        </span>
        <h1 className="text-3xl sm:text-4xl font-black" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          Christ Kids Activity Zone
        </h1>
        <p className="text-sm sm:text-base mt-2 max-w-2xl mx-auto" style={{ color: '#e2e8f0' }}>
          Colourful Bible stories, quizzes, memory verse puzzles, matching games, and printable sheets made for joyful family learning.
        </p>
        <div className="mt-4">
          <Link
            href="/kids"
            className="inline-block px-5 py-2 rounded-full text-xs font-extrabold border"
            style={{ borderColor: '#f5ad42', color: '#fde68a' }}
          >
            ← Back to 10-Language Kids Zone
          </Link>
        </div>
      </div>

      {/* Colourful Tab Buttons */}
      <div className="flex flex-wrap justify-center gap-2">
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition cursor-pointer shadow-sm"
              style={
                active
                  ? { backgroundColor: t.bg, color: '#ffffff', transform: 'translateY(-1px)' }
                  : { backgroundColor: '#ffffff', color: '#0b2444', border: '2px solid #e2e8f0' }
              }
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. Bible Stories */}
      {tab === 'stories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STORIES.map((s) => (
            <div key={s.id} className="rounded-3xl p-6 border shadow-sm" style={{ backgroundColor: s.color, borderColor: s.accent }}>
              <span className="text-[11px] font-black uppercase tracking-wider" style={{ color: s.accent }}>
                {s.ref}
              </span>
              <h2 className="text-xl font-black mt-1" style={{ color: '#0f172a' }}>{s.title}</h2>
              <p className="text-sm mt-2 leading-relaxed" style={{ color: '#1e293b' }}>{s.summary}</p>
              <div className="mt-4 p-3 rounded-2xl text-xs font-bold" style={{ backgroundColor: 'rgba(255,255,255,0.75)', color: s.accent }}>
                Lesson: {s.lesson}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Bible Character Quiz */}
      {tab === 'quiz' && (
        <div className="cr-card border rounded-3xl p-6 sm:p-8 shadow-sm max-w-2xl mx-auto text-center">
          {quizDone ? (
            <div className="space-y-4">
              <h2 className="cr-heading text-2xl font-black">Great Job!</h2>
              <p className="cr-subtext text-lg font-bold">
                You scored {score} out of {QUIZ_QUESTIONS.length}!
              </p>
              <button
                type="button"
                onClick={resetQuiz}
                className="px-6 py-2.5 rounded-full text-sm font-extrabold cursor-pointer"
                style={{ backgroundColor: '#f5ad42', color: '#071930' }}
              >
                Play Again
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="cr-subtext text-xs font-black uppercase tracking-wider">
                Question {qIdx + 1} of {QUIZ_QUESTIONS.length} · Score: {score}
              </p>
              <h2 className="cr-heading text-xl font-extrabold">{QUIZ_QUESTIONS[qIdx].q}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {QUIZ_QUESTIONS[qIdx].options.map((opt) => {
                  const isRight = opt === QUIZ_QUESTIONS[qIdx].answer;
                  const chosen = picked === opt;
                  let bg = '#f8fafc';
                  let border = '#cbd5e1';
                  if (picked && isRight) {
                    bg = '#dcfce7';
                    border = '#16a34a';
                  } else if (chosen && !isRight) {
                    bg = '#fee2e2';
                    border = '#dc2626';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleQuizPick(opt)}
                      className="py-3 px-4 rounded-2xl text-sm font-extrabold border-2 transition cursor-pointer"
                      style={{ backgroundColor: bg, borderColor: border, color: '#0f172a' }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {picked && (
                <button
                  type="button"
                  onClick={handleNextQ}
                  className="mt-3 px-6 py-2.5 rounded-full text-sm font-extrabold cursor-pointer"
                  style={{ backgroundColor: '#0b2444', color: '#f5ad42' }}
                >
                  Next Question →
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Memory Verse Game */}
      {tab === 'memory' && (
        <div className="cr-card border rounded-3xl p-6 sm:p-8 shadow-sm max-w-2xl mx-auto text-center space-y-4">
          <h2 className="cr-heading text-xl font-black">Build the Memory Verse</h2>
          <p className="cr-subtext text-sm">Tap the words in the right order to complete Psalm 23:1.</p>
          <div className="min-h-[56px] p-4 rounded-2xl border-2 border-dashed flex flex-wrap justify-center gap-2" style={{ borderColor: '#f5ad42' }}>
            {builtWords.length === 0 ? (
              <span className="cr-subtext text-xs">Your verse will appear here...</span>
            ) : (
              builtWords.map((w, i) => (
                <span key={`${w}-${i}`} className="px-3 py-1 rounded-full text-sm font-extrabold" style={{ backgroundColor: '#fef3c7', color: '#92400e' }}>
                  {w}
                </span>
              ))
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {MEMORY_SCRAMBLED.map((w) => {
              const used = builtWords.includes(w);
              return (
                <button
                  key={w}
                  type="button"
                  disabled={used}
                  onClick={() => tapMemoryWord(w)}
                  className="px-4 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer disabled:opacity-40"
                  style={{ backgroundColor: '#e0f2fe', borderColor: '#0284c7', color: '#0c4a6e' }}
                >
                  {w}
                </button>
              );
            })}
          </div>
          {memMsg && <p className="cr-heading text-sm font-extrabold pt-1">{memMsg}</p>}
          <button
            type="button"
            onClick={() => { setBuiltWords([]); setMemMsg(''); }}
            className="px-5 py-2 rounded-full text-xs font-extrabold cursor-pointer"
            style={{ backgroundColor: '#0b2444', color: '#f5ad42' }}
          >
            Reset Game
          </button>
        </div>
      )}

      {/* 4. Bible Matching Game */}
      {tab === 'match' && (
        <div className="cr-card border rounded-3xl p-6 sm:p-8 shadow-sm max-w-3xl mx-auto space-y-4">
          <div className="text-center">
            <h2 className="cr-heading text-xl font-black">Match the Bible Hero to the Clue</h2>
            <p className="cr-subtext text-xs mt-1">First tap a name on the left, then tap the matching clue on the right.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              {MATCH_PAIRS.map((p) => {
                const isDone = matched.includes(p.id);
                const isSel = selPerson === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isDone}
                    onClick={() => setSelPerson(p.id)}
                    className="w-full py-3 px-4 rounded-2xl text-sm font-extrabold border-2 text-left cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: isDone ? '#dcfce7' : isSel ? '#fef3c7' : '#ffffff',
                      borderColor: isDone ? '#16a34a' : isSel ? '#f59e0b' : '#cbd5e1',
                      color: '#0f172a',
                    }}
                  >
                    {p.person} {isDone ? '✓' : ''}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2.5">
              {[MATCH_PAIRS[2], MATCH_PAIRS[0], MATCH_PAIRS[3], MATCH_PAIRS[1]].map((p) => {
                const isDone = matched.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isDone}
                    onClick={() => tryMatchClue(p.id)}
                    className="w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold border-2 text-left cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: isDone ? '#dcfce7' : '#f8fafc',
                      borderColor: isDone ? '#16a34a' : '#cbd5e1',
                      color: '#0f172a',
                    }}
                  >
                    {p.clue}
                  </button>
                );
              })}
            </div>
          </div>
          {matchMsg && <p className="text-center cr-heading text-sm font-extrabold">{matchMsg}</p>}
          {matched.length === MATCH_PAIRS.length && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setMatched([]); setSelPerson(null); setMatchMsg(''); }}
                className="px-5 py-2 rounded-full text-xs font-extrabold cursor-pointer"
                style={{ backgroundColor: '#f5ad42', color: '#071930' }}
              >
                Play Again
              </button>
            </div>
          )}
        </div>
      )}

      {/* 5. Printable Worksheets */}
      {tab === 'worksheets' && (
        <div className="space-y-4">
          <div className="text-center">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-6 py-2.5 rounded-full text-sm font-extrabold shadow-sm cursor-pointer"
              style={{ backgroundColor: '#ec4899', color: '#ffffff' }}
            >
              Print Activity Sheets
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {WORKSHEETS.map((w) => (
              <div key={w.title} className="bg-white border-2 border-dashed rounded-3xl p-6 shadow-sm" style={{ borderColor: '#f5ad42', color: '#0f172a' }}>
                <h2 className="text-lg font-black mb-2">{w.title}</h2>
                <pre className="whitespace-pre-wrap text-xs sm:text-sm font-sans leading-relaxed">{w.body}</pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Kids Learning Activities / Kindness Checklist */}
      {tab === 'activities' && (
        <div className="cr-card border rounded-3xl p-6 sm:p-8 shadow-sm max-w-2xl mx-auto">
          <h2 className="cr-heading text-xl font-black mb-1">Daily Kindness &amp; Faith Checklist</h2>
          <p className="cr-subtext text-xs mb-4">
            Stays privately on your device — no names, no emails, and no online sharing.
          </p>
          <div className="space-y-2.5">
            {KINDNESS_TASKS.map((task, i) => {
              const checked = doneTasks.includes(i);
              return (
                <button
                  key={task}
                  type="button"
                  onClick={() => toggleTask(i)}
                  className="w-full p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 text-sm font-bold cursor-pointer transition"
                  style={{
                    backgroundColor: checked ? '#dcfce7' : '#ffffff',
                    borderColor: checked ? '#16a34a' : '#cbd5e1',
                    color: '#0f172a',
                  }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                    style={{ backgroundColor: checked ? '#16a34a' : '#e2e8f0', color: checked ? '#ffffff' : '#475569' }}
                  >
                    {checked ? '✓' : ''}
                  </span>
                  <span>{task}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
