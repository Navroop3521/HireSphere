import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Download, Clock, CheckCircle2, XCircle, FileText } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { fetchMyApplications } from '../../features/applications/applicationSlice';
import { applicationAPI } from '../../services/api';

const TABS = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

export default function CandidateApplicationsPage() {
  const dispatch = useDispatch();
  const { myApplications, loading } = useSelector((state) => state.applications);
  const [activeTab, setActiveTab] = useState('All');
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    dispatch(fetchMyApplications());
  }, [dispatch]);

  const filtered =
    activeTab === 'All'
      ? myApplications
      : myApplications.filter((app) => app.status === activeTab);

  const handleDownloadOffer = async (appId) => {
    setDownloadingId(appId);
    try {
      const { data } = await applicationAPI.downloadOfferLetter(appId);
      const blob = new Blob([data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `HireSphere_Offer_${appId.slice(-6)}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">My Applications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track ATS pipeline milestones, transparent skill matching, and offer letters.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="hs-card p-14 flex justify-center">
            <LoadingSpinner label="Loading applications..." />
          </div>
        ) : filtered.length === 0 ? (
          <div className="hs-card p-12 text-center">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <FileText className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-600">
              No applications in &ldquo;{activeTab}&rdquo; stage.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((app) => (
              <div key={app._id} className="hs-card-hover p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/jobs/${app.job?._id}`}
                        className="font-display text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                      >
                        {app.job?.title}
                      </Link>
                      <StatusBadge status={app.status} />
                      <SkillMatchBadge percentage={app.skillMatch?.percentage || 0} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1.5">
                      <span className="font-medium text-slate-700">{app.company?.name}</span> •{' '}
                      {app.job?.location} • Applied {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {app.status === 'Selected' && (
                    <button
                      type="button"
                      disabled={downloadingId === app._id}
                      onClick={() => handleDownloadOffer(app._id)}
                      className="h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 shadow-sm transition-colors disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloadingId === app._id ? 'Generating PDF...' : 'Download Offer Letter'}
                    </button>
                  )}
                </div>

                {/* Transparent Skill Match Breakdown */}
                <div className="flex flex-wrap gap-4 text-xs pt-3 border-t border-slate-100">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="font-semibold text-emerald-700">Matched:</span>
                    {app.skillMatch?.matchedSkills?.length ? (
                      app.skillMatch.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-medium"
                        >
                          <CheckCircle2 className="w-3 h-3" /> {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">None</span>
                    )}
                  </div>
                  {app.skillMatch?.missingSkills?.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="font-semibold text-amber-700">Missing:</span>
                      {app.skillMatch.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70 font-medium"
                        >
                          <XCircle className="w-3 h-3" /> {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status History Timeline */}
                {app.statusHistory?.length > 0 && (
                  <div className="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200/70">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                      Status Timeline
                    </p>
                    <div className="space-y-2">
                      {app.statusHistory.map((h, i) => (
                        <div key={h._id || i} className="flex flex-wrap items-center gap-2 text-xs">
                          <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="font-semibold text-slate-900">{h.status}</span>
                          <span className="text-slate-400 tabular-nums">
                            {new Date(h.changedAt).toLocaleString()}
                          </span>
                          {h.note && <span className="text-slate-600">— {h.note}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateShell>
  );
}
