import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 1, totalPages = 1, total = 0, onPageChange, dark = false }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className={`text-xs tabular-nums ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
        Page <span className={`font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{page}</span> of{' '}
        <span className={`font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{totalPages}</span> ({total} total)
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={`h-8 px-3 rounded-xl border text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors ${
            dark
              ? 'border-slate-700 bg-[#111827] text-slate-300 hover:bg-slate-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </button>
        {pages.map((p, idx) =>
          p === '...' ? (
            <span key={`dots-${idx}`} className={`px-2 text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              ...
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`h-8 min-w-[32px] px-2.5 rounded-xl text-xs font-semibold tabular-nums transition-all ${
                p === page
                  ? dark
                    ? 'bg-lime-300 text-slate-950 shadow-sm'
                    : 'bg-indigo-600 text-white shadow-sm'
                  : dark
                    ? 'bg-[#111827] border border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={`h-8 px-3 rounded-xl border text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors ${
            dark
              ? 'border-slate-700 bg-[#111827] text-slate-300 hover:bg-slate-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
