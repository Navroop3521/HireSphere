import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Briefcase, ArrowLeft } from 'lucide-react';
import { authAPI } from '../../services/api';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authAPI.resetPassword(token, { password });
      setStatus({ type: 'success', text: data.message });
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Reset failed' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative flex items-center justify-center p-4 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-indigo-50/90 to-transparent"
      />

      <div className="relative z-10 w-full max-w-md bg-white border border-slate-200/90 rounded-2xl p-8 shadow-level3">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
            <Briefcase className="w-4 h-4" />
          </div>
          <span className="font-display text-lg font-bold text-slate-900">HireSphere</span>
        </Link>

        <h1 className="font-display text-xl font-bold text-slate-900">Choose a new password</h1>
        <p className="text-sm text-slate-500 mt-1">
          Create a strong password with at least 6 characters.
        </p>

        {status.text && (
          <div
            className={`mt-4 p-3.5 rounded-xl border text-xs font-medium ${
              status.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="hs-input"
            />
          </div>
          <button type="submit" className="hs-btn-primary w-full h-10 text-sm">
            Update Password
          </button>
        </form>

        <Link
          to="/login"
          className="inline-flex items-center justify-center gap-1.5 w-full mt-5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
