import { useEffect, useState } from 'react';
import { Plus, Trash2, Lock } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { companyAPI, jobAPI } from '../../services/api';

const EMPTY_JOB = {
  title: '',
  description: '',
  responsibilitiesText: '',
  jobType: 'Full-Time',
  experienceLevel: 'Mid',
  location: '',
  minSalary: '',
  maxSalary: '',
  currency: 'USD',
  skillsText: '',
  deadline: '',
  vacancyCount: 1,
};

export default function RecruiterJobsPage() {
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_JOB);
  const [errMsg, setErrMsg] = useState('');

  const loadData = () => {
    Promise.all([companyAPI.getMy(), jobAPI.getMyRecruiterJobs()])
      .then(([compRes, jobsRes]) => {
        setCompany(compRes.data.data);
        setJobs(jobsRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setErrMsg('');
    try {
      await jobAPI.create({
        title: form.title,
        description: form.description,
        responsibilities: form.responsibilitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        jobType: form.jobType,
        experienceLevel: form.experienceLevel,
        location: form.location,
        salaryRange: {
          min: Number(form.minSalary || 0),
          max: Number(form.maxSalary || 0),
          currency: form.currency || 'USD',
        },
        requiredSkills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        deadline: form.deadline,
        vacancyCount: Number(form.vacancyCount || 1),
      });
      setModalOpen(false);
      setForm(EMPTY_JOB);
      loadData();
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Failed to publish job');
    }
  };

  const handleCloseJob = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    await jobAPI.update(job._id, { status: nextStatus });
    loadData();
  };

  const handleDeleteJob = async (id) => {
    await jobAPI.remove(id);
    loadData();
  };

  const isApproved = company?.verificationStatus === 'approved';

  return (
    <RecruiterShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Manage Jobs</h1>
            <p className="text-sm text-slate-500 mt-1">
              Publish, edit, close, or remove job postings.
            </p>
          </div>
          <button
            type="button"
            disabled={!isApproved}
            onClick={() => {
              setErrMsg('');
              setModalOpen(true);
            }}
            className="hs-btn-primary h-10 px-4 text-xs"
          >
            <Plus className="w-4 h-4" /> Create Job Posting
          </button>
        </div>

        {!isApproved && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
            Job creation is locked until your company is approved by a platform Admin.
          </div>
        )}

        {loading ? (
          <div className="hs-card p-14 flex justify-center">
            <LoadingSpinner label="Loading jobs..." />
          </div>
        ) : jobs.length === 0 ? (
          <div className="hs-card p-14 text-center text-sm text-slate-500">No job postings yet.</div>
        ) : (
          <div className="hs-card overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5">Role Title</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Applicants</th>
                  <th className="px-4 py-3.5">Deadline</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">{job.location}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {job.jobType} • {job.experienceLevel}
                    </td>
                    <td className="px-4 py-4 text-xs font-bold text-slate-900 tabular-nums">
                      {job.applicantsCount || 0}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500 tabular-nums">
                      {new Date(job.deadline).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleCloseJob(job)}
                        className="hs-btn-secondary h-8 px-3 text-xs"
                      >
                        <Lock className="w-3 h-3" /> {job.status === 'open' ? 'Close' : 'Reopen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job._id)}
                        className="h-8 px-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 inline-flex items-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish New Job"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateJob} className="space-y-4">
          {errMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {errMsg}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Job Title
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Remote / San Francisco"
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Job Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                className="hs-select w-full"
              >
                {['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Experience Level
              </label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className="hs-select w-full"
              >
                {['Entry', 'Mid', 'Senior', 'Lead', 'Executive'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Min Salary
              </label>
              <input
                type="number"
                min="0"
                value={form.minSalary}
                onChange={(e) => setForm({ ...form, minSalary: e.target.value })}
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Max Salary
              </label>
              <input
                type="number"
                min="0"
                value={form.maxSalary}
                onChange={(e) => setForm({ ...form, maxSalary: e.target.value })}
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Deadline</label>
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vacancy Count
              </label>
              <input
                type="number"
                min="1"
                value={form.vacancyCount}
                onChange={(e) => setForm({ ...form, vacancyCount: e.target.value })}
                className="hs-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Required Skills (comma-separated)
            </label>
            <input
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="react, node.js, mongodb, docker"
              className="hs-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="hs-textarea"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Responsibilities (one per line)
            </label>
            <textarea
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
              className="hs-textarea"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="submit" className="hs-btn-primary h-10 px-6 text-xs">
              Publish Job
            </button>
          </div>
        </form>
      </Modal>
    </RecruiterShell>
  );
}
