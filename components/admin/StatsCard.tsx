export default function StatsCard({
  title,
  value,
  trend,
  tone = 'blue',
}: {
  title: string;
  value: string;
  trend: string;
  tone?: 'blue' | 'green' | 'purple' | 'amber';
}) {
  const badgeMap = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-emerald-100 text-emerald-600',
    purple: 'bg-purple-100 text-purple-600',
    amber: 'bg-amber-100 text-amber-600',
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-2xl font-extrabold text-[#06295c]">{value}</p>
        <p className="text-xs font-medium text-slate-500 mt-1">{title}</p>
      </div>
      <div className="text-right">
        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${badgeMap[tone]}`}>
          ↑ {trend}
        </span>
      </div>
    </div>
  );
}
