import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Upload, Plus, Trash2, FileText, Save } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { candidateAPI } from '../../services/api';
import { setProfile } from '../../features/auth/authSlice';

export default function CandidateProfilePage() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    name: '',
    headline: '',
    phone: '',
    location: '',
    bio: '',
    skillsText: '',
    socialLinks: { linkedin: '', github: '', portfolio: '' },
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    resume: null,
    completionPercentage: 0,
  });

  useEffect(() => {
    candidateAPI
      .getProfile()
      .then(({ data }) => {
        const p = data.data;
        dispatch(setProfile(p));
        setForm({
          name: p.user?.name || '',
          headline: p.headline || '',
          phone: p.phone || '',
          location: p.location || '',
          bio: p.bio || '',
          skillsText: (p.skills || []).join(', '),
          socialLinks: p.socialLinks || { linkedin: '', github: '', portfolio: '' },
          experience: p.experience || [],
          education: p.education || [],
          projects: p.projects || [],
          certifications: p.certifications || [],
          resume: p.resume || null,
          completionPercentage: p.completionPercentage || 0,
        });
      })
      .finally(() => setLoading(false));
  }, [dispatch]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setBanner({ type: '', text: '' });

    try {
      const payload = {
        name: form.name,
        headline: form.headline,
        phone: form.phone,
        location: form.location,
        bio: form.bio,
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        socialLinks: form.socialLinks,
        experience: form.experience,
        education: form.education,
        projects: form.projects,
        certifications: form.certifications,
      };

      const { data } = await candidateAPI.updateProfile(payload);
      dispatch(setProfile(data.data));
      setForm((prev) => ({
        ...prev,
        completionPercentage: data.data.completionPercentage,
        skillsText: (data.data.skills || []).join(', '),
      }));
      setBanner({ type: 'success', text: 'Profile saved and completion score updated.' });
    } catch (err) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setBanner({ type: '', text: '' });

    try {
      const fd = new FormData();
      fd.append('resume', file);
      const { data } = await candidateAPI.uploadResume(fd);
      setForm((prev) => ({
        ...prev,
        resume: data.data.resume,
        completionPercentage: data.data.completionPercentage,
      }));
      setBanner({ type: 'success', text: 'PDF resume uploaded successfully.' });
    } catch (err) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Resume upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const addExperience = () =>
    setForm((p) => ({
      ...p,
      experience: [
        ...p.experience,
        { title: '', company: '', location: '', startDate: '2023-01-01', current: false, description: '' },
      ],
    }));

  const addEducation = () =>
    setForm((p) => ({
      ...p,
      education: [
        ...p.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: 2019, endYear: 2023 },
      ],
    }));

  const addProject = () =>
    setForm((p) => ({
      ...p,
      projects: [...p.projects, { title: '', description: '', liveUrl: '', repoUrl: '' }],
    }));

  if (loading) {
    return (
      <CandidateShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading profile..." />
        </div>
      </CandidateShell>
    );
  }

  return (
    <CandidateShell>
      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Profile &amp; Resume</h1>
            <p className="text-sm text-slate-500 mt-1">
              Profile strength drives accurate skill matching with recruiter requisitions.
            </p>
          </div>
          <button type="submit" disabled={saving} className="hs-btn-primary h-10 px-5 text-xs">
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>

        {/* Completion Bar */}
        <div className="hs-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold mb-2.5">
            <span className="text-slate-800">Profile Completion</span>
            <span className="text-indigo-600 font-bold tabular-nums">
              {form.completionPercentage}%
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
              style={{ width: `${form.completionPercentage}%` }}
            />
          </div>
        </div>

        {banner.text && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-medium ${
              banner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Resume Upload */}
        <div className="hs-card p-6 space-y-3.5">
          <h2 className="font-display text-base font-bold text-slate-900">
            Resume (PDF, max 5MB)
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              {form.resume?.url ? (
                <a
                  href={form.resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
                >
                  {form.resume.originalName || 'Uploaded_Resume.pdf'}
                </a>
              ) : (
                <span>No resume uploaded yet</span>
              )}
            </div>
            <label className="hs-btn-secondary h-9 px-4 text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-indigo-600" />
              <span>{uploading ? 'Uploading...' : 'Upload / Replace PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleResumeUpload}
              />
            </label>
          </div>
        </div>

        {/* Basic Info & Skills */}
        <div className="hs-card p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-slate-900">
            Basic Details &amp; Skills
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Headline</label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                placeholder="e.g. Senior Full-Stack Engineer"
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, Country / Remote"
                className="hs-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="react, typescript, node.js, mongodb, docker"
              className="hs-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Bio / Summary
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="hs-textarea"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="url"
              placeholder="LinkedIn URL"
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })
              }
              className="hs-input"
            />
            <input
              type="url"
              placeholder="GitHub URL"
              value={form.socialLinks.github}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })
              }
              className="hs-input"
            />
            <input
              type="url"
              placeholder="Portfolio URL"
              value={form.socialLinks.portfolio}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, portfolio: e.target.value } })
              }
              className="hs-input"
            />
          </div>
        </div>

        {/* Experience Section */}
        <div className="hs-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">Experience</h2>
            <button
              type="button"
              onClick={addExperience}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Experience
            </button>
          </div>
          {form.experience.map((exp, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500">Role #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, experience: p.experience.filter((_, i) => i !== idx) }))
                  }
                  className="p-1 rounded-lg text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Job Title"
                  value={exp.title}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setForm({ ...form, experience: next });
                  }}
                  className="hs-input"
                />
                <input
                  required
                  placeholder="Company"
                  value={exp.company}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...next[idx], company: e.target.value };
                    setForm({ ...form, experience: next });
                  }}
                  className="hs-input"
                />
                <input
                  type="date"
                  required
                  value={exp.startDate ? String(exp.startDate).slice(0, 10) : ''}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...next[idx], startDate: e.target.value };
                    setForm({ ...form, experience: next });
                  }}
                  className="hs-input"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Education & Projects */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="hs-card p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">Education</h2>
              <button
                type="button"
                onClick={addEducation}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {form.education.map((edu, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, education: p.education.filter((_, i) => i !== idx) }))
                    }
                    className="p-1 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  required
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...form.education];
                    next[idx] = { ...next[idx], institution: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                  className="hs-input"
                />
                <input
                  required
                  placeholder="Degree (e.g. B.Tech CS)"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...form.education];
                    next[idx] = { ...next[idx], degree: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                  className="hs-input"
                />
              </div>
            ))}
          </div>

          <div className="hs-card p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">Projects</h2>
              <button
                type="button"
                onClick={addProject}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {form.projects.map((proj, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, projects: p.projects.filter((_, i) => i !== idx) }))
                    }
                    className="p-1 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  required
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={(e) => {
                    const next = [...form.projects];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setForm({ ...form, projects: next });
                  }}
                  className="hs-input"
                />
                <input
                  placeholder="Repository or Live URL"
                  value={proj.repoUrl || ''}
                  onChange={(e) => {
                    const next = [...form.projects];
                    next[idx] = { ...next[idx], repoUrl: e.target.value };
                    setForm({ ...form, projects: next });
                  }}
                  className="hs-input"
                />
              </div>
            ))}
          </div>
        </div>
      </form>
    </CandidateShell>
  );
}
