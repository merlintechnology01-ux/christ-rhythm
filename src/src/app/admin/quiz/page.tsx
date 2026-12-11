import AdminQuizManager from '@/components/quiz/AdminQuizManager';

export const dynamic = 'force-dynamic';

export default function AdminQuizPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Bible Quiz Manager</h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage Children&apos;s &amp; Adult Bible Quizzes, Hide/Release visibility, and track logged-in participants.
        </p>
      </div>
      <AdminQuizManager />
    </div>
  );
}
