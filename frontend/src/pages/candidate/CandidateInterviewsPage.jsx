import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, Clock, Video, MapPin, Phone } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { fetchMyInterviews } from '../../features/interviews/interviewSlice';

export default function CandidateInterviewsPage() {
  const dispatch = useDispatch();
  const { items: interviews, loading } = useSelector((state) => state.interviews);

  useEffect(() => {
    dispatch(fetchMyInterviews());
  }, [dispatch]);

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">My Interviews</h1>
          <p className="text-sm text-slate-500 mt-1">
            All scheduled, rescheduled, and completed interview rounds.
          </p>
        </div>

        {loading ? (
          <div className="hs-card p-14 flex justify-center">
            <LoadingSpinner label="Loading interview schedule..." />
          </div>
        ) : interviews.length === 0 ? (
          <div className="hs-card p-14 text-center">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Calendar className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-500">No interviews scheduled yet.</p>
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
                      {iv.roundTitle}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {iv.job?.title} • {iv.application?.company?.name}
                    </p>
                  </div>
                  <StatusBadge status={iv.status} />
                </div>

                <div className="space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-100">
                  <p className="flex items-center gap-2 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {new Date(iv.scheduledAt).toLocaleString()}
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {iv.durationMinutes} minutes • {iv.interviewType}
                  </p>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-50/70 border border-indigo-100 text-indigo-700 font-medium">
                    {iv.interviewType === 'Video' ? (
                      <Video className="w-3.5 h-3.5 shrink-0" />
                    ) : iv.interviewType === 'Phone' ? (
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="break-all">{iv.meetingLinkOrLocation}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateShell>
  );
}
