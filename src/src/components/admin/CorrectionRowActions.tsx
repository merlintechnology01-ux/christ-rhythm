'use client';

import { useRouter } from 'next/navigation';

export default function CorrectionRowActions({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const markDone = async () => {
    await fetch(`/api/corrections/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'COMPLETED' }),
    });
    router.refresh();
  };
  return status === 'COMPLETED' ? (
    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">COMPLETED</span>
  ) : (
    <button onClick={markDone} className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
      Mark Complete
    </button>
  );
}
