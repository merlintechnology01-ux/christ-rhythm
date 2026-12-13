import OurTestManager from '@/components/admin/OurTestManager';

export const dynamic = 'force-dynamic';

export default function AdminTestsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Our Tests</h1>
        <p className="text-sm text-slate-500">
          Add, Edit, Publish/Live, Hide, or Delete quiz and test items.
        </p>
      </div>
      <OurTestManager />
    </div>
  );
}
