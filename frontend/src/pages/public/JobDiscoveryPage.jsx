import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  ArrowRight,
  SlidersHorizontal,
  BadgeCheck,
  DollarSign,
  Users,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import useDebounce from '../../hooks/useDebounce';
import useAuth from '../../hooks/useAuth';
import { fetchJobs, fetchSavedJobs, toggleSaveJob } from '../../features/jobs/jobSlice';

const JOB_TYPES = ['Full-Time', 'Remote', 'Contract', 'Internship', 'Part-Time'];
const EXPERIENCE_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];
const POPULAR_TAGS = ['React', 'Node.js', 'TypeScript', 'Python', 'DevOps'];

export default function JobDiscoveryPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const { items: rawJobs, pagination, savedIds, loading, error } = useSelector((state) => state.jobs);
  const jobs = Array.isArray(rawJobs) ? rawJobs : [];

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [selectedJobTypes, setSelectedJobTypes] = useState([]);
  const [selectedExpLevels, setSelectedExpLevels] = useState([]);
  const [minSalary, setMinSalary] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);
  const debouncedLocation = useDebounce(location, 350);

  useEffect(() => {
    if (isAuthenticated && role === 'candidate') {
      dispatch(fetchSavedJobs());
    }
  }, [dispatch, isAuthenticated, role]);

  useEffect(() => {
    dispatch(
      fetchJobs({
        search: debouncedSearch || undefined,
        location: debouncedLocation || undefined,
        jobType: selectedJobTypes.length ? selectedJobTypes.join(',') : undefined,
        experienceLevel: selectedExpLevels.length ? selectedExpLevels.join(',') : undefined,
        minSalary: minSalary || undefined,
        sort,
        page,
        limit: 10,
      })
    );
  }, [
    dispatch,
    debouncedSearch,
    debouncedLocation,
    selectedJobTypes,
    selectedExpLevels,
    minSalary,
    sort,
    page,
  ]);

  const toggleItem = (setter, value) => {
    setPage(1);
    setter((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };

  const clearFilters = () => {
    setSearch('');
    setLocation('');
    setSelectedJobTypes([]);
    setSelectedExpLevels([]);
    setMinSalary('');
    setSort('newest');
    setPage(1);
  };

  const handleBookmark = (e, jobId) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role === 'candidate') {
      dispatch(toggleSaveJob(jobId));
    }
  };

  const formatSalary = (range) => {
    if (!range || (!range.min && !range.max)) return null;
    const curr = range.currency || 'USD';
    return `${curr} ${Number(range.min || 0).toLocaleString()} – ${Number(
      range.max || range.min || 0
    ).toLocaleString()}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      {/* Hero Search Section */}
      <section className="relative bg-white border-b border-slate-200/80 px-4 sm:px-8 py-12 sm:py-14 overflow-hidden">
        {/* Subtle ambient gradient accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 h-72 bg-gradient-to-b from-indigo-50/80 via-violet-50/30 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -top-12 -translate-x-1/2 w-[640px] h-48 rounded-full bg-indigo-200/20 blur-3xl"
        />

        <div className="max-w-[1200px] mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700 mb-5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Verified Employer ATS Network
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 max-w-3xl mx-auto leading-[1.12]">
            Find your next role at{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              verified companies
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3.5 max-w-2xl mx-auto leading-relaxed">
            Direct ATS integration with transparent skill matching, structured interview tracking, and
            zero recruiter spam.
          </p>

          {/* Search Box */}
          <div className="mt-8 max-w-4xl mx-auto bg-white p-2 rounded-2xl border border-slate-200 shadow-level3 flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200/70 focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Job title, keywords, or skills (e.g. React, Backend)"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
              />
            </div>

            <div className="w-full md:w-60 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200/70 focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="City or Remote"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setPage(1)}
              className="hs-btn-primary h-11 px-6 text-sm shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Search Jobs</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-5 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-400 font-medium mr-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Popular:
            </span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearch(tag);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full font-medium transition-all duration-150 border ${
                  search === tag
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100/80 border-slate-200/80 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content: Left Filter Rail + Job Cards */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 flex-1">
        <div className="flex flex-col lg:flex-row gap-7 items-start">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-[280px] shrink-0 hs-card p-5 space-y-6 lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                Filter Jobs
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <RotateCcw className="w-3 h-3" />
                Clear All
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Job Type
              </p>
              <div className="space-y-2.5">
                {JOB_TYPES.map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-slate-900 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedJobTypes.includes(type)}
                      onChange={() => toggleItem(setSelectedJobTypes, type)}
                      className="w-4 h-4 rounded border-slate-300 accent-indigo-600 cursor-pointer"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Experience Level
              </p>
              <div className="space-y-2.5">
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <label
                    key={lvl}
                    className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-slate-900 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedExpLevels.includes(lvl)}
                      onChange={() => toggleItem(setSelectedExpLevels, lvl)}
                      className="w-4 h-4 rounded border-slate-300 accent-indigo-600 cursor-pointer"
                    />
                    <span>{lvl}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Minimum Salary (Annual)
              </label>
              <input
                type="number"
                min="0"
                step="5000"
                value={minSalary}
                onChange={(e) => {
                  setMinSalary(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. 80000"
                className="hs-input"
              />
            </div>
          </aside>

          {/* Job List */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
              <p className="text-sm text-slate-600 tabular-nums">
                Showing <span className="font-bold text-slate-900">{pagination.total}</span>{' '}
                verified open roles
              </p>

              <div className="flex items-center gap-2.5">
                <span className="text-xs font-medium text-slate-500">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="hs-select h-9 text-xs font-semibold"
                >
                  <option value="newest">Most Recent</option>
                  <option value="salaryHighToLow">Salary: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="hs-card p-14 flex justify-center">
                <LoadingSpinner label="Searching open roles..." />
              </div>
            ) : jobs.length === 0 ? (
              <div className="hs-card p-14 text-center">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3.5 text-slate-400">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  No matching jobs found
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Try clearing some filters or searching with broader keywords.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {jobs.map((job) => {
                  const isSaved = savedIds.includes(job._id);
                  const salaryText = formatSalary(job.salaryRange);

                  return (
                    <div key={job._id} className="hs-card-hover p-5 sm:p-6 group">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-display text-lg font-bold text-indigo-700 shrink-0 overflow-hidden">
                            {job.company?.logo?.url ? (
                              <img
                                src={job.company.logo.url}
                                alt={job.company.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              job.company?.name?.charAt(0) || 'H'
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/companies/${job.company?._id}`}
                                className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
                              >
                                {job.company?.name || 'Verified Employer'}
                              </Link>
                              {job.company?.verificationStatus === 'approved' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold">
                                  <BadgeCheck className="w-3 h-3" /> Verified
                                </span>
                              )}
                              {job.skillMatch && (
                                <SkillMatchBadge percentage={job.skillMatch.percentage} />
                              )}
                            </div>

                            <Link
                              to={`/jobs/${job._id}`}
                              className="block font-display text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mt-1"
                            >
                              {job.title}
                            </Link>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 mt-2">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                {job.location}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                                {job.jobType} • {job.experienceLevel}
                              </span>
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                {job.applicantsCount || 0} applicants
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-3.5">
                              {salaryText && (
                                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-xs font-semibold tabular-nums">
                                  <DollarSign className="w-3.5 h-3.5" />
                                  {salaryText}
                                </div>
                              )}

                              {job.requiredSkills?.length > 0 &&
                                job.requiredSkills.slice(0, 6).map((skill) => (
                                  <span
                                    key={skill}
                                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium"
                                  >
                                    {skill}
                                  </span>
                                ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          {(!isAuthenticated || role === 'candidate') && (
                            <button
                              type="button"
                              onClick={(e) => handleBookmark(e, job._id)}
                              title={isSaved ? 'Remove from saved' : 'Save job'}
                              className={`p-2 rounded-xl border transition-all ${
                                isSaved
                                  ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          )}

                          <Link
                            to={`/jobs/${job._id}`}
                            className="h-9 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap"
                          >
                            View &amp; Apply <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
