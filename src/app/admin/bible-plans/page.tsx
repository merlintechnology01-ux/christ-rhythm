import BiblePlansManager from '@/components/admin/BiblePlansManager';

export const dynamic = 'force-dynamic';

export default function AdminBiblePlansPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Bible Study Plans</h1>
        <p className="text-sm text-slate-500">
          Add, Edit, Publish/Live, Hide, or Delete Bible reading plans.
        </p>
      </div>
      <BiblePlansManager />
    </div>
  );
}
