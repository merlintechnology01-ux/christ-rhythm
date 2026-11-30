export default function AdminTopbar({ adminName }: { adminName: string }) {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
      <div>
        <h2 className="text-lg font-extrabold text-[#06295c]">Admin Dashboard</h2>
        <p className="text-xs text-slate-500">Welcome back, {adminName}!</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-full bg-[#06295c] text-white font-bold flex items-center justify-center text-sm">
          {adminName[0]?.toUpperCase() || 'A'}
        </span>
      </div>
    </header>
  );
}
