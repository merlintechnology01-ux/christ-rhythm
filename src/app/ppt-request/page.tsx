import BulkPptRequestBar from '@/components/ppt/BulkPptRequestBar';

export default function PptRequestPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12 space-y-4">
      <h1 className="text-2xl font-extrabold text-[#06295c]">Bulk PPT Song Request</h1>
      <p className="text-xs text-slate-600">
        Need 50, 100, or all Worship PPT songs? Submit your Name &amp; Email below for Admin approval.
      </p>
      <BulkPptRequestBar />
    </main>
  );
}
