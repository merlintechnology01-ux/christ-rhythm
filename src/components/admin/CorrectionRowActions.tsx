'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Props = {
  id: number;
  songTitle: string;
  userName?: string | null;
  userEmail?: string | null;
  message: string;
  status: string;
};

export default function CorrectionRowActions({
  id,
  songTitle,
  userName,
  userEmail,
  message,
  status,
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  const [formTitle, setFormTitle] = useState(songTitle || '');
  const [formName, setFormName] = useState(userName || '');
  const [formEmail, setFormEmail] = useState(userEmail || '');
  const [formMessage, setFormMessage] = useState(message || '');
  const [formStatus, setFormStatus] = useState(status || 'PENDING');

  const upper = (status || 'PENDING').toUpperCase();
  const isHidden = upper === 'HIDDEN';
  const isPublished = upper === 'PUBLISHED';
  const isCompleted = upper === 'COMPLETED';

  const patch = async (payload: Record<string, string>) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/corrections/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Update failed');
      setEditing(false);
      router.refresh();
    } catch {
      alert('Update failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm('Delete this correction permanently?')) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/corrections/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      router.refresh();
    } catch {
      alert('Delete failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const badgeClass =
    isCompleted || isPublished
      ? 'bg-emerald-100 text-emerald-700'
      : isHidden
      ? 'bg-slate-200 text-slate-600'
      : 'bg-amber-100 text-amber-700';

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap justify-end gap-1.5 items-center">
        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeClass}`}>
          {upper}
        </span>

        <button
          disabled={busy}
          onClick={() => setEditing(true)}
          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold hover:bg-slate-200 disabled:opacity-50"
        >
          Edit
        </button>

        {isHidden ? (
          <button
            disabled={busy}
            onClick={() => patch({ status: 'PUBLISHED' })}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
          >
            Publish
          </button>
        ) : (
          <button
            disabled={busy}
            onClick={() => patch({ status: 'HIDDEN' })}
            className="px-2.5 py-1 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 disabled:opacity-50"
          >
            Hide
          </button>
        )}

        {!isCompleted && (
          <button
            disabled={busy}
            onClick={() => patch({ status: 'COMPLETED' })}
            className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            Mark Complete
          </button>
        )}

        <button
          disabled={busy}
          onClick={remove}
          className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
        >
          Delete
        </button>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 text-left">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#06295c]">Edit Correction #{id}</h2>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Song Title</label>
                <input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Submitted By</label>
                  <input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                  <input
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Correction Details</label>
                <textarea
                  rows={4}
                  value={formMessage}
                  onChange={(e) => setFormMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 bg-white"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="HIDDEN">HIDDEN</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                disabled={busy}
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  patch({
                    songTitle: formTitle,
                    userName: formName,
                    userEmail: formEmail,
                    message: formMessage,
                    status: formStatus,
                  })
                }
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
