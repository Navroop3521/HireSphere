import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, Send, Calendar, Bookmark, ArrowRight, Video, MapPin } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import useAuth from '../../hooks/useAuth';
import { fetchMyApplications } from '../../features/applications/applicationSlice';
import { fetchMyInterviews } from '../../features/interviews/interviewSlice';
import { fetchSavedJobs } from '../../features/jobs/jobSlice';

export default function CandidateOverviewPage() {
  const dispatch = useDispatch();
  const { user, profile } = useAuth();
  const { myApplications } = useSelector((state) => state.applications);
  const { items: interviews } = useSelector((state) => state.interviews);
  const { savedJobs } = useSelector((state) => state.jobs);

  useEffect(() => {
    dispatch(fetchMyApplications());
    dispatch(fetchMyInterviews());
    dispatch(fetchSavedJobs());
  }, [dispatch]);

  const strength = profile?.completionPercentage ?? 0;
  const upcomingInterviews = interviews.filter(
    (i) => i.status !== 'Cancelled' && i.status !== 'Completed'
  );

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17233D]">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#61708A] mt-0.5">
              Track your applications, skill match scores, and upcoming interview rounds.
            </p>
          </div>
          <Link
            to="/candidate/profile"
            className="h-9 px-4 rounded-lg-xl border border-[#DCE5F2] bg-white hover:bg-[#F3F6FB] text-xs font-semibold text-[#17233D] inline-flex items-center"
          >
            Update Profile &amp; Resume
          </Link>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white border border-[#DCE5F2] rounded-lg-2xl p-5 shadow-[0_8px_30px_rgba(27,49,89,0.07)]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#61708A]">
              <span>PROFILE STRENGTH</span>
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
            </div>
            <p className="font-display text-3xl font-bold text-[#17233D] mt-2 tabular-nums">
              {strength}%
            </p>
            <div className="h-1.5 w-full rounded-lg-full bg-[#E2E8F0] mt-3 overflow-hidden">
              <div className="h-full bg-[#2563EB] rounded-lg-full" style={{ width: `${strength}%` }} />
            </div>
          </div>

          <div className="bg-white border border-[#DCE5F2] rounded-lg-2xl p-5 shadow-[0_8px_30px_rgba(27,49,89,0.07)]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#61708A]">
              <span>TOTAL APPLICATIONS</span>
              <Send className="w-4 h-4 text-[#2563EB]" />
            </div>
            <p className="font-display text-3xl font-bold text-[#17233D] mt-2 tabular-nums">
              {myApplications.length}
            </p>
            <p className="text-xs text-[#61708A] mt-2">
              {myApplications.filter((a) => a.status === 'Shortlisted').length} shortlisted
            </p>
          </div>

          <div className="bg-white border border-[#DCE5F2] rounded-lg-2xl p-5 shadow-[0_8px_30px_rgba(27,49,89,0.07)]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#61708A]">
              <span>ACTIVE INTERVIEWS</span>
              <Calendar className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <p className="font-display text-3xl font-bold text-[#17233D] mt-2 tabular-nums">
              {upcomingInterviews.length}
            </p>
            <p className="text-xs text-[#61708A] mt-2">
              {upcomingInterviews[0]
                ? `Next: ${new Date(upcomingInterviews[0].scheduledAt).toLocaleDateString()}`
                : 'No upcoming rounds'}
            </p>
          </div>

          <div className="bg-white border border-[#DCE5F2] rounded-lg-2xl p-5 shadow-[0_8px_30px_rgba(27,49,89,0.07)]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#61708A]">
              <span>SAVED OPPORTUNITIES</span>
              <Bookmark className="w-4 h-4 text-[#10B981]" />
            </div>
            <p className="font-display text-3xl font-bold text-[#17233D] mt-2 tabular-nums">
              {savedJobs.length}
            </p>
            <Link
              to="/candidate/saved-jobs"
              className="text-xs font-semibold text-[#2563EB] mt-2 inline-flex items-center gap-1"
            >
              View saved <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Two-column Application Pipeline + Upcoming Interviews */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white border border-[#DCE5F2] rounded-lg-2xl shadow-[0_8px_30px_rgba(27,49,89,0.07)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#DCE5F2] flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#17233D]">
                Application Pipeline
              </h2>
              <Link
                to="/candidate/applications"
                className="text-xs font-semibold text-[#2563EB] hover:underline underline-offset-4"
              >
                View All
              </Link>
            </div>

            {myApplications.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#61708A]">
                You haven&apos;t applied to any roles yet.{' '}
                <Link to="/" className="text-[#2563EB] font-semibold">
                  Browse open jobs
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F3F6FB] text-[11px] font-semibold text-[#61708A] uppercase">
                    <tr>
                      <th className="px-5 py-3">Role &amp; Company</th>
                      <th className="px-4 py-3">Applied</th>
                      <th className="px-4 py-3">Skill Match</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {myApplications.slice(0, 6).map((app) => (
                      <tr key={app._id} className="hover:bg-[#F3F6FB]">
                        <td className="px-5 py-3.5">
                          <Link
                            to={`/jobs/${app.job?._id}`}
                            className="font-semibold text-[#17233D] hover:text-[#2563EB]"
                          >
                            {app.job?.title}
                          </Link>
                          <p className="text-xs text-[#61708A]">{app.company?.name}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#61708A] tabular-nums">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3.5">
                          <SkillMatchBadge percentage={app.skillMatch?.percentage || 0} />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={app.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#DCE5F2] rounded-lg-2xl shadow-[0_8px_30px_rgba(27,49,89,0.07)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#17233D]">
                Upcoming Interviews
              </h2>
              <Link to="/candidate/interviews" className="text-xs font-semibold text-[#2563EB]">
                All
              </Link>
            </div>

            {upcomingInterviews.length === 0 ? (
              <p className="text-xs text-[#61708A] py-6 text-center">
                No scheduled interviews at the moment.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingInterviews.slice(0, 4).map((iv) => (
                  <div
                    key={iv._id}
                    className="p-3.5 rounded-lg-xl border border-[#DCE5F2] bg-[#F3F6FB] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#B45309] tabular-nums">
                        {new Date(iv.scheduledAt).toLocaleString()}
                      </span>
                      <StatusBadge status={iv.status} />
                    </div>
                    <p className="text-sm font-semibold text-[#17233D]">{iv.roundTitle}</p>
                    <p className="text-xs text-[#61708A]">{iv.job?.title}</p>
                    <div className="flex items-center gap-1.5 text-xs text-[#2563EB] pt-1">
                      {iv.interviewType === 'Video' ? (
                        <Video className="w-3.5 h-3.5" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5" />
                      )}
                      <span className="truncate">{iv.meetingLinkOrLocation}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </CandidateShell>
  );
}
