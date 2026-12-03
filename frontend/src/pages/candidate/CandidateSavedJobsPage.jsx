import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bookmark, MapPin, ArrowRight } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import { fetchSavedJobs, toggleSaveJob } from '../../features/jobs/jobSlice';

export default function CandidateSavedJobsPage() {
  const dispatch = useDispatch();
  const { savedJobs } = useSelector((state) => state.jobs);

  useEffect(() => {
    dispatch(fetchSavedJobs());
  }, [dispatch]);

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Saved Jobs</h1>
          <p className="text-sm text-slate-500 mt-1">Roles bookmarked for quick application.</p>
        </div>

        {savedJobs.length === 0 ? (
          <div className="hs-card p-14 text-center">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Bookmark className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-600">
              Your saved jobs list is empty.{' '}
              <Link
                to="/"
                className="text-indigo-600 hover:text-indigo-700 font-semibold hover:underline underline-offset-4"
              >
                Discover roles
              </Link>
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedJobs.map((item) => (
              <div
                key={item._id}
                className="hs-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-indigo-600">
                        {item.job?.company?.name}
                      </p>
                      <Link
                        to={`/jobs/${item.job?._id}`}
                        className="font-display text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors mt-0.5 block"
                      >
                        {item.job?.title}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => dispatch(toggleSaveJob(item.job?._id))}
                      className="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100 transition-colors shrink-0"
                      title="Remove from saved"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 mt-2.5 inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {item.job?.location} •{' '}
                    {item.job?.jobType}
                  </p>
                </div>

                <Link to={`/jobs/${item.job?._id}`} className="hs-btn-primary h-9 px-4 text-xs">
                  View &amp; Apply <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateShell>
  );
}
