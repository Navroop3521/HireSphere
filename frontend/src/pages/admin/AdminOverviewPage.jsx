import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Briefcase, TrendingUp, Check, X } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../services/api';

export default function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState(null);
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [openReports, setOpenReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = () => {
    Promise.all([
      adminAPI.getAnalytics(),
      adminAPI.getCompanies({ status: 'pending' }),
      adminAPI.getReports({ status: 'open' }),
    ])
      .then(([aRes, cRes, rRes]) => {
        setAnalytics(aRes.data.data);
        setPendingCompanies(cRes.data.data || []);
        setOpenReports(rRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleQuickApprove = async (id) => {
    await adminAPI.verifyCompany(id, { verificationStatus: 'approved' });
    loadAll();
  };

  const handleQuickResolveReport = async (id, status) => {
    await adminAPI.resolveReport(id, { status });
    loadAll();
  };

  if (loading) {
    return (
      <AdminShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading platform telemetry..." />
        </div>
      </AdminShell>
    );
  }

  const maxStageCount = Math.max(
    1,
    ...(analytics?.applications?.funnel?.map((f) => f.count) || [1])
  );

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Admin Control Center &amp; Operations Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Platform governance, company verification queue, and hiring funnel analytics.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="hs-card p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>Total Platform Users</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
              {analytics?.users?.total || 0}
            </p>
            <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
              {analytics?.users?.candidates || 0} Candidates • {analytics?.users?.recruiters || 0}{' '}
              Recruiters
            </p>
          </div>

          <div className="hs-card p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>Verified Companies</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
              {analytics?.companies?.approved || 0}
            </p>
            <p className="text-xs text-amber-600 mt-1.5 font-semibold tabular-nums">
              {analytics?.companies?.pending || 0} pending review
            </p>
          </div>

          <div className="hs-card p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>Active Job Postings</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
              {analytics?.jobs?.open || 0}
            </p>
            <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
              {analytics?.jobs?.total || 0} total posted
            </p>
          </div>

          <div className="hs-card p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>Placement Conversion</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 mt-3 tabular-nums">
              {analytics?.applications?.conversionRate || 0}%
            </p>
            <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
              Avg Skill Match: {analytics?.applications?.avgSkillMatch || 0}%
            </p>
          </div>
        </div>

        {/* Queue + Funnel + Reports */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Pending Company Verification Queue */}
          <div className="xl:col-span-2 hs-card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                Pending Company Verification Queue ({pendingCompanies.length})
              </h2>
              <Link
                to="/admin/companies"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Review All
              </Link>
            </div>
            {pendingCompanies.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                All company verification requests are up to date.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] text-left text-sm">
                  <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3">Company</th>
                      <th className="px-4 py-3">Industry &amp; Location</th>
                      <th className="px-4 py-3">Owner</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pendingCompanies.slice(0, 5).map((comp) => (
                      <tr key={comp._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-3.5 font-semibold text-slate-900">{comp.name}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {comp.industry} • {comp.location}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">{comp.owner?.email}</td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleQuickApprove(comp._id)}
                            className="h-8 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right Rail: Funnel Throughput + Flagged Reports */}
          <div className="space-y-6">
            <div className="hs-card p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                Hiring Funnel Throughput
              </h2>
              <div className="space-y-3">
                {(analytics?.applications?.funnel || []).map((item) => {
                  const widthPct = Math.round((item.count / maxStageCount) * 100);
                  return (
                    <div key={item.stage} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700">{item.stage}</span>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hs-card p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Open Reports ({openReports.length})
                </h2>
                <Link
                  to="/admin/reports"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View All
                </Link>
              </div>
              {openReports.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No open moderation reports.</p>
              ) : (
                <div className="space-y-2.5">
                  {openReports.slice(0, 3).map((rep) => (
                    <div
                      key={rep._id}
                      className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200/80 text-xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-rose-700">
                          {rep.targetType} Flagged
                        </span>
                        <StatusBadge status={rep.status} />
                      </div>
                      <p className="text-slate-800 line-clamp-2">{rep.reason}</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickResolveReport(rep._id, 'resolved')}
                          className="h-7 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-colors"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResolveReport(rep._id, 'dismissed')}
                          className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 font-semibold inline-flex items-center gap-1 transition-colors"
                        >
                          <X className="w-3 h-3" /> Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
