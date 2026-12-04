import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Briefcase, UserCheck, Building2, ArrowRight } from 'lucide-react';
import { registerUser, clearAuthError } from '../../features/auth/authSlice';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user, token } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('candidate');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (user && token) {
      navigate(user.role === 'recruiter' ? '/recruiter/overview' : '/candidate/overview', {
        replace: true,
      });
    }
  }, [user, token, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(registerUser({ name, email, password, role }));
  };

  return (
    <div className="min-h-screen bg-[#090d18] relative flex items-center justify-center p-4 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 85% 15%, rgba(163, 230, 53, 0.13), transparent 34%), radial-gradient(ellipse at 12% 88%, rgba(99, 102, 241, 0.22), transparent 38%), linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: 'auto, auto, 40px 40px, 40px 40px',
        }}
      />

      <div className="relative z-10 w-full max-w-md bg-[#111827]/95 border border-white/10 rounded-2xl p-8 shadow-[0_30px_90px_-40px_rgba(163,230,53,0.28)] backdrop-blur-sm">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-7">
          <div className="w-9 h-9 rounded-xl bg-lime-300 flex items-center justify-center text-slate-950 shadow-[0_0_24px_rgba(163,230,53,0.24)]">
            <Briefcase className="w-4 h-4" />
          </div>
          <span className="font-display text-lg font-bold text-white">HireSphere</span>
        </Link>

        <h1 className="font-display text-2xl font-bold text-white">Create your account</h1>
        <p className="text-sm text-slate-400 mt-1">Join as a Candidate or Employer Recruiter.</p>

        {error && (
          <div className="mt-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'candidate', label: 'Candidate', icon: UserCheck },
              { id: 'recruiter', label: 'Recruiter', icon: Building2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`h-11 px-3 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-2 transition-all ${
                    role === item.id
                      ? 'bg-lime-300 border-lime-300 text-slate-950 ring-2 ring-lime-300/20'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Chen"
              className="hs-input border-slate-700 bg-slate-900/80 text-slate-100 placeholder:text-slate-500 focus:border-lime-400 focus:bg-slate-900 focus:ring-lime-400/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="hs-input border-slate-700 bg-slate-900/80 text-slate-100 placeholder:text-slate-500 focus:border-lime-400 focus:bg-slate-900 focus:ring-lime-400/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="hs-input border-slate-700 bg-slate-900/80 text-slate-100 placeholder:text-slate-500 focus:border-lime-400 focus:bg-slate-900 focus:ring-lime-400/10"
            />
          </div>

          <button type="submit" disabled={loading} className="hs-btn-primary w-full h-10 bg-lime-300 text-sm text-slate-950 shadow-[0_8px_24px_-10px_rgba(163,230,53,0.8)] hover:bg-lime-200 active:bg-lime-400">
            <span>
              {loading
                ? 'Creating account...'
                : `Register as ${role === 'recruiter' ? 'Recruiter' : 'Candidate'}`}
            </span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-lime-300 hover:text-lime-200 hover:underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
