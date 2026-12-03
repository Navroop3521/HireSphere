import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../services/api';

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ open: false, id: '', name: '', reason: '' });

  const loadCompanies = () => {
    setLoading(true);
    adminAPI
      .getCompanies({ status: statusFilter === 'all' ? undefined : statusFilter })
      .then((res) => setCompanies(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCompanies();
  }, [statusFilter]);

  const handleApprove = async (id) => {
    await adminAPI.verifyCompany(id, { verificationStatus: 'approved' });
    loadCompanies();
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    await adminAPI.verifyCompany(rejectModal.id, {
      verificationStatus: 'rejected',
      rejectionReason: rejectModal.reason,
    });
    setRejectModal({ open: false, id: '', name: '', reason: '' });
    loadCompanies();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Company Approvals</h1>
          <p className="text-sm text-slate-500 mt-1">
            Approve or reject employer registrations before allowing job postings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['pending', 'approved', 'rejected', 'all'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold capitalize transition-all ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="hs-card p-14 flex justify-center">
            <LoadingSpinner label="Loading companies..." />
          </div>
        ) : companies.length === 0 ? (
          <div className="hs-card p-14 text-center text-sm text-slate-500">
            No companies in &ldquo;{statusFilter}&rdquo; state.
          </div>
        ) : (
          <div className="hs-card overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5">Company</th>
                  <th className="px-4 py-3.5">Industry &amp; Location</th>
                  <th className="px-4 py-3.5">Recruiter Owner</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{c.name}</p>
                      {c.website && (
                        <a
                          href={c.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-indigo-600 hover:underline underline-offset-4"
                        >
                          {c.website}
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {c.industry} • {c.location}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {c.owner?.name} ({c.owner?.email})
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={c.verificationStatus} />
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      {c.verificationStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(c._id)}
                          className="h-8 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                      )}
                      {c.verificationStatus !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() =>
                            setRejectModal({ open: true, id: c._id, name: c.name, reason: '' })
                          }
                          className="h-8 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={rejectModal.open}
        onClose={() => setRejectModal({ open: false, id: '', name: '', reason: '' })}
        title={`Reject ${rejectModal.name}`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <textarea
            required
            rows={3}
            value={rejectModal.reason}
            onChange={(e) => setRejectModal((p) => ({ ...p, reason: e.target.value }))}
            placeholder="Provide reason for rejection..."
            className="hs-textarea"
          />
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
