import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Building2, Upload } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { companyAPI } from '../../services/api';
import { setCompany } from '../../features/auth/authSlice';

export default function RecruiterCompanyPage() {
  const dispatch = useDispatch();
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    name: '',
    industry: '',
    location: '',
    website: '',
    description: '',
  });

  useEffect(() => {
    companyAPI
      .getMy()
      .then(({ data }) => {
        const comp = data.data;
        if (comp) {
          setExisting(comp);
          dispatch(setCompany(comp));
          setForm({
            name: comp.name || '',
            industry: comp.industry || '',
            location: comp.location || '',
            website: comp.website || '',
            description: comp.description || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (logoFile) fd.append('logo', logoFile);

      const { data } = existing
        ? await companyAPI.update(existing._id, fd)
        : await companyAPI.create(fd);

      setExisting(data.data);
      dispatch(setCompany(data.data));
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save company' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <RecruiterShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading company..." />
        </div>
      </RecruiterShell>
    );
  }

  return (
    <RecruiterShell>
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Company Profile</h1>
            <p className="text-sm text-slate-500 mt-1">
              Admin verification is required before publishing open roles.
            </p>
          </div>
          {existing && <StatusBadge status={existing.verificationStatus} />}
        </div>

        {existing?.verificationStatus === 'rejected' && existing.rejectionReason && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            <strong>Rejection Reason:</strong> {existing.rejectionReason}
          </div>
        )}

        {msg.text && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-medium ${
              msg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="hs-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden shrink-0">
              {existing?.logo?.url ? (
                <img src={existing.logo.url} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-6 h-6 text-indigo-600" />
              )}
            </div>
            <label className="hs-btn-secondary h-9 px-4 text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-indigo-600" />
              <span>{logoFile ? logoFile.name : 'Upload Company Logo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Company Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Industry</label>
              <input
                required
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="e.g. Cloud SaaS, FinTech"
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="San Francisco, CA"
                className="hs-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Website</label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://company.com"
                className="hs-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              About Company
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="hs-textarea"
            />
          </div>

          <button type="submit" disabled={saving} className="hs-btn-primary h-10 px-6 text-xs">
            {saving ? 'Saving...' : existing ? 'Update Company' : 'Register Company'}
          </button>
        </form>
      </div>
    </RecruiterShell>
  );
}
