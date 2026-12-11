import BibleQuizClient from '@/components/quiz/BibleQuizClient';

export const dynamic = 'force-dynamic';

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <BibleQuizClient initialType={sp?.type || 'children'} />
    </div>
  );
}
