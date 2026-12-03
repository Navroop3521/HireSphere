import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ClipboardCheck, XCircle } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { interviewAPI } from '../../services/api';

export default function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInterviews = () => {
    interviewAPI
      .getMy()
      .then((res) => setInterviews(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const handleCancel = async (id) => {
    await interviewAPI.update(id, { status: 'Cancelled' });
    loadInterviews();
  };

  return (
    <RecruiterShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Interviews &amp; Scorecards
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Launch the live split-screen scorecard workspace or manage interview rounds.
          </p>
        </div>

        {loading ? (
          <div className="hs-card p-14 flex justify-center">
            <LoadingSpinner label="Loading interviews..." />
          </div>
        ) : interviews.length === 0 ? (
          <div className="hs-card p-14 text-center text-sm text-slate-500">
            No interviews scheduled yet. Schedule interviews from the Recruitment Overview page.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interviews.map((iv) => (
              <div key={iv._id} className="hs-card-hover p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider">
                      Round {iv.roundNumber}
                    </span>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-1.5">
                      {iv.candidate?.name} — {iv.roundTitle}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{iv.job?.title}</p>
                  </div>
                  <StatusBadge status={iv.status} />
                </div>

                <div className="text-xs text-slate-600 space-y-1.5">
                  <p className="flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(iv.scheduledAt).toLocaleString()} ({iv.durationMinutes}m •{' '}
                    {iv.interviewType})
                  </p>
                  <p className="truncate text-indigo-600 font-medium">{iv.meetingLinkOrLocation}</p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <Link
                    to={`/recruiter/scorecard/${iv._id}`}
                    state={{ interview: iv }}
                    className="hs-btn-primary h-8 px-3.5 text-xs"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" /> Open Live Scorecard
                  </Link>
                  {iv.status !== 'Cancelled' && iv.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(iv._id)}
                      className="h-8 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </RecruiterShell>
  );
}
