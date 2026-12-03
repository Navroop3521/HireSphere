import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  Flag,
  Upload,
  ArrowLeft,
  BadgeCheck,
} from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import useAuth from '../../hooks/useAuth';
import { jobAPI, applicationAPI, reportAPI } from '../../services/api';

export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, role, profile } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [useSavedResume, setUseSavedResume] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applyFeedback, setApplyFeedback] = useState({ type: '', text: '' });

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportMsg, setReportMsg] = useState('');

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const { data } = await jobAPI.getById(id);
        setJob(data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setApplyFeedback({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('jobId', job._id);
      formData.append('coverNote', coverNote);
      if (!useSavedResume && resumeFile) {
        formData.append('resume', resumeFile);
      }

      await applicationAPI.apply(formData);
      setApplyFeedback({ type: 'success', text: 'Application submitted! Redirecting...' });
      setTimeout(() => {
        setApplyOpen(false);
        navigate('/candidate/applications');
      }, 1000);
    } catch (err) {
      setApplyFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit application',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      await reportAPI.create({
        targetType: 'Job',
        targetId: job._id,
        reason: reportReason,
      });
      setReportMsg('Thank you. This listing has been flagged for admin review.');
      setReportReason('');
    } catch (err) {
      setReportMsg(err.response?.data?.message || 'Failed to submit report');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNavbar />
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading role details..." />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNavbar />
        <div className="max-w-xl mx-auto p-12 text-center">
          <div className="hs-card p-8 space-y-3">
            <p className="text-sm font-medium text-rose-600">{error || 'Job not found'}</p>
            <Link to="/" className="hs-btn-primary h-9 px-4 text-xs">
              Back to Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasSavedResume = Boolean(profile?.resume?.url);
  const isClosedOrExpired = job.status !== 'open' || new Date(job.deadline) <= new Date();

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
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5 pb-6 border-b border-slate-100">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-display text-xl font-bold text-indigo-700 shrink-0 overflow-hidden">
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

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/companies/${job.company?._id}`}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
                  >
                    {job.company?.name}
                  </Link>
                  {job.company?.verificationStatus === 'approved' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold">
                      <BadgeCheck className="w-3 h-3" /> Verified Employer
                    </span>
                  )}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                  {job.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 mt-2.5">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" /> {job.jobType} •{' '}
                    {job.experienceLevel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> Deadline:{' '}
                    {new Date(job.deadline).toLocaleDateString()}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users className="w-3.5 h-3.5 text-slate-400" /> {job.applicantsCount || 0}{' '}
                    applicants
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setReportMsg('');
                    setReportOpen(true);
                  }}
                  className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" /> Report
                </button>
              )}

              {!isAuthenticated ? (
                <Link to="/login" className="hs-btn-primary h-10 px-5 text-sm">
                  Sign in to Apply
                </Link>
              ) : role === 'candidate' ? (
                <button
                  type="button"
                  disabled={isClosedOrExpired}
                  onClick={() => {
                    setApplyFeedback({ type: '', text: '' });
                    setUseSavedResume(hasSavedResume);
                    setApplyOpen(true);
                  }}
                  className="hs-btn-primary h-10 px-6 text-sm"
                >
                  {isClosedOrExpired ? 'Applications Closed' : 'Apply Now'}
                </button>
              ) : null}
            </div>
          </div>

          {/* Transparent Skill Match Card */}
          {job.skillMatch && (
            <div className="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Transparent Skill Match Breakdown
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Calculated directly from your profile skills vs. role requirements.
                  </p>
                </div>
                <SkillMatchBadge percentage={job.skillMatch.percentage} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/70">
                  <p className="font-semibold text-emerald-700 mb-2">Matched Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skillMatch.matchedSkills.length === 0 ? (
                      <span className="text-slate-400">None matched yet</span>
                    ) : (
                      job.skillMatch.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium"
                        >
                          <CheckCircle2 className="w-3 h-3" /> {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/70">
                  <p className="font-semibold text-amber-700 mb-2">Missing Skills (Advisory)</p>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skillMatch.missingSkills.length === 0 ? (
                      <span className="text-emerald-700 font-medium">
                        All required skills covered!
                      </span>
                    ) : (
                      job.skillMatch.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-medium"
                        >
                          <XCircle className="w-3 h-3" /> {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Description & Responsibilities */}
          <div className="mt-7 space-y-6 text-sm text-slate-700 leading-relaxed">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 mb-2.5">
                Role Overview
              </h2>
              <p className="whitespace-pre-line">{job.description}</p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 mb-2.5">
                  Key Responsibilities
                </h2>
                <ul className="list-disc pl-5 space-y-2 marker:text-indigo-500">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.requiredSkills?.length > 0 && (
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 mb-2.5">
                  Required Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-200/60 text-slate-700 text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply for ${job.title}`}
        subtitle={`${job.company?.name} • ${job.location}`}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4">
          {applyFeedback.text && (
            <div
              className={`p-3 rounded-xl text-xs font-medium border ${
                applyFeedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {applyFeedback.text}
            </div>
          )}

          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-900">Resume (PDF)</label>
            {hasSavedResume && (
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-xs cursor-pointer transition-colors">
                <input
                  type="radio"
                  checked={useSavedResume}
                  onChange={() => setUseSavedResume(true)}
                  className="accent-indigo-600"
                />
                <span>
                  Use saved profile resume:{' '}
                  <strong className="text-slate-900">
                    {profile.resume.originalName || 'Profile_Resume.pdf'}
                  </strong>
                </span>
              </label>
            )}
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-xs cursor-pointer transition-colors">
              <input
                type="radio"
                checked={!useSavedResume}
                onChange={() => setUseSavedResume(false)}
                className="accent-indigo-600"
              />
              <span>Upload a custom PDF resume for this role</span>
            </label>

            {!useSavedResume && (
              <label className="mt-2 flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/50 rounded-xl p-5 text-xs text-slate-600 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span className="font-medium">
                  {resumeFile ? resumeFile.name : 'Select PDF file (max 5MB)'}
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
              </label>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-900 mb-1.5">
              Cover Note (Optional)
            </label>
            <textarea
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly highlight relevant projects or achievements..."
              className="hs-textarea"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setApplyOpen(false)}
              className="hs-btn-secondary h-9 px-4 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (!useSavedResume && !resumeFile)}
              className="hs-btn-primary h-9 px-5 text-xs"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Job Posting"
        subtitle="Flag misleading, fraudulent, or policy-violating job listings."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          {reportMsg && (
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-medium">
              {reportMsg}
            </div>
          )}
          <textarea
            required
            rows={3}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe why this job posting should be reviewed..."
            className="hs-textarea"
          />
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="hs-btn-secondary h-9 px-4 text-xs"
            >
              Close
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
