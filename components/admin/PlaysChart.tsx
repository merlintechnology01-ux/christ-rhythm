export default function PlaysChart() {
  const days = [
    { label: 'Mon', h: 'h-16' },
    { label: 'Tue', h: 'h-20' },
    { label: 'Wed', h: 'h-24' },
    { label: 'Thu', h: 'h-28' },
    { label: 'Fri', h: 'h-32' },
    { label: 'Sat', h: 'h-36' },
    { label: 'Sun', h: 'h-40' },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-extrabold text-[#06295c]">Song Plays Overview</h3>
        <span className="text-xs text-slate-500 border border-slate-200 px-2.5 py-1 rounded-lg">Last 7 Days</span>
      </div>
      <div className="flex items-end justify-between gap-3 h-44 pt-4">
        {days.map((d) => (
          <div key={d.label} className="flex-1 flex flex-col items-center gap-2">
            <div className={`w-full max-w-[32px] bg-blue-600 rounded-t-lg ${d.h}`} />
            <span className="text-xs text-slate-500">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
