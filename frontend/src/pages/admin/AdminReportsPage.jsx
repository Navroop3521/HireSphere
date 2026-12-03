import { useEffect, useState } from 'react';
import AdminShell from '../../components/admin/AdminShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../services/api';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState('open');
  const [loading, setLoading] = useState(true);

  const loadReports = () => {
    setLoading(true);
    adminAPI
      .getReports({ status: filter === 'all' ? undefined : filter })
      .then((res) => setReports(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, [filter]);

  const handleResolve = async (id, status, action) => {
    await adminAPI.resolveReport(id, { status, action });
    loadReports();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Reports &amp; Moderation
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review flagged job postings and user accounts and apply moderation actions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['open', 'resolved', 'dismissed', 'all'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold capitalize transition-all ${
                filter === st
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="hs-card p-14 flex justify-center">
            <LoadingSpinner label="Loading reports..." />
          </div>
        ) : reports.length === 0 ? (
          <div className="hs-card p-14 text-center text-sm text-slate-500">No reports found.</div>
        ) : (
          <div className="space-y-3.5">
            {reports.map((rep) => (
              <div
                key={rep._id}
                className="hs-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
                      {rep.targetType} Report
                    </span>
                    <StatusBadge status={rep.status} />
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Target: {rep.targetId?.title || rep.targetId?.name || 'Removed Target'}
                  </p>
                  <p className="text-xs text-slate-600">Reason: {rep.reason}</p>
                  <p className="text-[11px] text-slate-400">
                    Reported by {rep.reporter?.name} ({rep.reporter?.email}) •{' '}
                    {new Date(rep.createdAt).toLocaleString()}
                  </p>
                </div>

                {rep.status === 'open' && (
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {rep.targetType === 'Job' && (
                      <button
                        type="button"
                        onClick={() => handleResolve(rep._id, 'resolved', 'closeJob')}
                        className="h-8 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                      >
                        Close Job &amp; Resolve
                      </button>
                    )}
                    {rep.targetType === 'User' && (
                      <button
                        type="button"
                        onClick={() => handleResolve(rep._id, 'resolved', 'suspendUser')}
                        className="h-8 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                      >
                        Suspend User &amp; Resolve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleResolve(rep._id, 'resolved')}
                      className="h-8 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold transition-colors"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolve(rep._id, 'dismissed')}
                      className="hs-btn-secondary h-8 px-3 text-xs"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
