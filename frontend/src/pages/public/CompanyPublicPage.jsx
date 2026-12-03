import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Globe, Building2, BadgeCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { companyAPI } from '../../services/api';

export default function CompanyPublicPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyAPI
      .getPublic(id)
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNavbar />
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading company profile..." />
        </div>
      </div>
    );
  }

  if (!data?.company) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNavbar />
        <div className="max-w-xl mx-auto p-12 text-center">
          <div className="hs-card p-8 text-sm text-slate-500">Company not found.</div>
        </div>
      </div>
    );
  }

  const { company, jobs } = data;

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Open Roles
        </Link>

        <div className="hs-card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-display text-2xl font-bold text-indigo-700 overflow-hidden shrink-0">
              {company.logo?.url ? (
                <img
                  src={company.logo.url}
                  alt={company.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                company.name.charAt(0)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {company.name}
                </h1>
                {company.verificationStatus === 'approved' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 mt-2">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" /> {company.industry}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> {company.location}
                </span>
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-semibold hover:underline underline-offset-4"
                  >
                    <Globe className="w-3.5 h-3.5" /> Website
                  </a>
                )}
              </div>
              <p className="text-sm text-slate-700 mt-4 leading-relaxed whitespace-pre-line">
                {company.description}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Open Roles ({jobs.length})
            </h2>
          </div>
          {jobs.length === 0 ? (
            <div className="hs-card p-10 text-center text-sm text-slate-500">
              No active open roles right now.
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job._id}
                className="hs-card-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="font-display text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                  >
                    {job.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-1">
                    {job.location} • {job.jobType} • {job.experienceLevel}
                  </p>
                </div>
                <Link
                  to={`/jobs/${job._id}`}
                  className="h-9 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all shrink-0"
                >
                  View Role <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
