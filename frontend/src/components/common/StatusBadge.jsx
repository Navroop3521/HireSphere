const STATUS_STYLES = {
  // Application statuses
  Applied: 'bg-slate-100 text-slate-700 border-slate-200',
  'Under Review': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Shortlisted: 'bg-amber-50 text-amber-700 border-amber-200',
  'Interview Scheduled': 'bg-violet-50 text-violet-700 border-violet-200',
  Selected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',

  // Company / Moderation / Job / Interview statuses
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  closed: 'bg-slate-100 text-slate-600 border-slate-200',
  expired: 'bg-rose-50 text-rose-700 border-rose-200',
  Scheduled: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Rescheduled: 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  dismissed: 'bg-slate-100 text-slate-600 border-slate-200',

  // Scorecard recommendations
  'Strong Hire': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Hire: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Hold: 'bg-amber-50 text-amber-700 border-amber-200',
  'No Hire': 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold tracking-wide capitalize whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
}
