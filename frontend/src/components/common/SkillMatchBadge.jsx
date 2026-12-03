export default function SkillMatchBadge({ percentage = 0, showBar = false }) {
  const pct = Math.max(0, Math.min(100, Number(percentage) || 0));

  const tone =
    pct >= 80
      ? {
          pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          bar: 'bg-emerald-500',
          label: 'Strong Match',
        }
      : pct >= 50
        ? {
            pill: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            bar: 'bg-indigo-600',
            label: 'Good Match',
          }
        : {
            pill: 'bg-amber-50 text-amber-700 border-amber-200',
            bar: 'bg-amber-500',
            label: 'Partial Match',
          };

  if (showBar) {
    return (
      <div className="min-w-[120px]">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-bold text-slate-900 tabular-nums">{pct}%</span>
          <span className="text-[11px] font-medium text-slate-500">{tone.label}</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold tabular-nums ${tone.pill}`}
    >
      {pct}% Match
    </span>
  );
}
