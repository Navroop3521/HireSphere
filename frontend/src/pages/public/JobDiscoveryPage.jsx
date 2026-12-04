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
    <div className="min-h-screen flex flex-col bg-[#0b1220]">
      <PublicNavbar />

      {/* Hero Search Section */}
      <section className="relative bg-[#090d18] border-b border-white/10 px-4 sm:px-8 py-12 sm:py-14 overflow-hidden">
        {/* Subtle ambient gradient accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 h-72 bg-gradient-to-b from-lime-300/10 via-indigo-500/10 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -top-12 -translate-x-1/2 w-[640px] h-48 rounded-full bg-indigo-500/20 blur-3xl"
        />

        <div className="max-w-[1200px] mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lime-300/10 border border-lime-300/20 text-xs font-semibold text-lime-200 mb-5">
            <span className="w-2 h-2 rounded-full bg-lime-300" />
            Verified Employer ATS Network
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl mx-auto leading-[1.12]">
            Find your next role at{' '}
            <span className="bg-gradient-to-r from-lime-300 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              verified companies
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3.5 max-w-2xl mx-auto leading-relaxed">
            Direct ATS integration with transparent skill matching, structured interview tracking, and
            zero recruiter spam.
          </p>

          {/* Search Box */}
          <div className="mt-8 max-w-4xl mx-auto bg-[#111827] p-2 rounded-2xl border border-white/10 shadow-[0_24px_70px_-35px_rgba(0,0,0,0.9)] flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0b1220] border border-white/10 focus-within:bg-[#111827] focus-within:border-lime-300/70 focus-within:ring-4 focus-within:ring-lime-300/10 transition-all">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Job title, keywords, or skills (e.g. React, Backend)"
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            <div className="w-full md:w-60 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0b1220] border border-white/10 focus-within:bg-[#111827] focus-within:border-lime-300/70 focus-within:ring-4 focus-within:ring-lime-300/10 transition-all">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="City or Remote"
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setPage(1)}
              className="hs-btn-primary h-11 px-6 bg-lime-300 text-sm text-slate-950 shrink-0 shadow-[0_8px_24px_-10px_rgba(163,230,53,0.8)] hover:bg-lime-200 active:bg-lime-400"
            >
              <Search className="w-4 h-4" />
              <span>Search Jobs</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-5 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-400 font-medium mr-1">
              <Sparkles className="w-3.5 h-3.5 text-lime-300" />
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
                    ? 'bg-lime-300 border-lime-300 text-slate-950 shadow-sm'
                    : 'bg-white/5 border-white/10 hover:bg-lime-300/10 hover:border-lime-300/30 text-slate-300 hover:text-lime-200'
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
          <aside className="w-full lg:w-[280px] shrink-0 rounded-2xl border border-white/10 bg-[#111827] p-5 shadow-[0_20px_60px_-35px_rgba(0,0,0,0.9)] space-y-6 lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <SlidersHorizontal className="w-4 h-4 text-lime-300" />
                Filter Jobs
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-lime-300 hover:text-lime-200"
              >
                <RotateCcw className="w-3 h-3" />
                Clear All
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Job Type
              </p>
              <div className="space-y-2.5">
                {JOB_TYPES.map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedJobTypes.includes(type)}
                      onChange={() => toggleItem(setSelectedJobTypes, type)}
                      className="w-4 h-4 rounded border-slate-600 accent-lime-300 cursor-pointer"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Experience Level
              </p>
              <div className="space-y-2.5">
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <label
                    key={lvl}
                    className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedExpLevels.includes(lvl)}
                      onChange={() => toggleItem(setSelectedExpLevels, lvl)}
                      className="w-4 h-4 rounded border-slate-600 accent-lime-300 cursor-pointer"
                    />
                    <span>{lvl}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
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
                className="hs-input border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:border-lime-400 focus:bg-slate-900 focus:ring-lime-400/10"
              />
            </div>
          </aside>

          {/* Job List */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
              <p className="text-sm text-slate-300 tabular-nums">
                Showing <span className="font-bold text-white">{pagination.total}</span>{' '}
                verified open roles
              </p>

              <div className="flex items-center gap-2.5">
                <span className="text-xs font-medium text-slate-400">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="hs-select h-9 border-slate-700 bg-[#111827] text-xs font-semibold text-slate-100 focus:border-lime-400 focus:ring-lime-400/10"
                >
                  <option value="newest">Most Recent</option>
                  <option value="salaryHighToLow">Salary: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-2xl bg-rose-400/10 border border-rose-400/20 text-xs font-medium text-rose-300">
                {error}
              </div>
            )}

            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-14 flex justify-center">
                <LoadingSpinner label="Searching open roles..." dark />
              </div>
            ) : jobs.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-14 text-center shadow-[0_20px_60px_-35px_rgba(0,0,0,0.9)]">
                <div className="w-12 h-12 rounded-2xl bg-lime-300/10 border border-lime-300/10 flex items-center justify-center mx-auto mb-3.5 text-lime-300">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h3 className="font-display text-base font-bold text-white">
                  No matching jobs found
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Try clearing some filters or searching with broader keywords.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {jobs.map((job) => {
                  const isSaved = savedIds.includes(job._id);
                  const salaryText = formatSalary(job.salaryRange);

                  return (
                    <div key={job._id} className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6 shadow-[0_12px_40px_-30px_rgba(0,0,0,0.9)] transition-all duration-200 hover:border-lime-300/20 hover:shadow-[0_20px_55px_-30px_rgba(163,230,53,0.18)] group">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-lime-300/10 border border-lime-300/15 flex items-center justify-center font-display text-lg font-bold text-lime-200 shrink-0 overflow-hidden">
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
                                className="text-xs font-semibold text-slate-300 hover:text-lime-300 transition-colors"
                              >
                                {job.company?.name || 'Verified Employer'}
                              </Link>
                              {job.company?.verificationStatus === 'approved' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-lime-300/10 border border-lime-300/20 text-lime-200 text-[11px] font-semibold">
                                  <BadgeCheck className="w-3 h-3" /> Verified
                                </span>
                              )}
                              {job.skillMatch && (
                                <SkillMatchBadge percentage={job.skillMatch.percentage} />
                              )}
                            </div>

                            <Link
                              to={`/jobs/${job._id}`}
                              className="block font-display text-lg font-bold text-white group-hover:text-lime-200 transition-colors mt-1"
                            >
                              {job.title}
                            </Link>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 mt-2">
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
                                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-lime-300/10 border border-lime-300/15 text-lime-200 text-xs font-semibold tabular-nums">
                                  <DollarSign className="w-3.5 h-3.5" />
                                  {salaryText}
                                </div>
                              )}

                              {job.requiredSkills?.length > 0 &&
                                job.requiredSkills.slice(0, 6).map((skill) => (
                                  <span
                                    key={skill}
                                    className="px-2.5 py-1 rounded-lg bg-white/5 text-slate-300 text-[11px] font-medium"
                                  >
                                    {skill}
                                  </span>
                                ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                          {(!isAuthenticated || role === 'candidate') && (
                            <button
                              type="button"
                              onClick={(e) => handleBookmark(e, job._id)}
                              title={isSaved ? 'Remove from saved' : 'Save job'}
                              className={`p-2 rounded-xl border transition-all ${
                                isSaved
                                  ? 'bg-lime-300/10 border-lime-300/30 text-lime-200'
                                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-lime-200 hover:border-lime-300/30'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          )}

                          <Link
                            to={`/jobs/${job._id}`}
                            className="h-9 px-4 rounded-xl bg-lime-300 text-slate-950 hover:bg-lime-200 text-xs font-bold inline-flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap"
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
              dark
            />
          </div>
        </div>
      </main>
    </div>
  );
}
