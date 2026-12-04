import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, LayoutDashboard, Sparkles } from 'lucide-react';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { logout } from '../../features/auth/authSlice';
import NotificationBell from './NotificationBell';

export default function PublicNavbar() {
  const { isAuthenticated, user, role } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const dashboardPath =
    role === 'admin'
      ? '/admin/overview'
      : role === 'recruiter'
        ? '/recruiter/overview'
        : '/candidate/overview';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const isBrowseActive = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#090d18]/95 backdrop-blur-md">
      <div className="h-16 max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-lime-300 flex items-center justify-center text-slate-950 shadow-[0_0_24px_rgba(163,230,53,0.2)] group-hover:shadow-md transition-shadow">
              <Briefcase className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-bold tracking-tight text-white">
                HireSphere
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm">
            <Link
              to="/"
              className={`px-3.5 py-2 rounded-lg font-medium transition-colors ${
                isBrowseActive
                  ? 'bg-lime-300/10 text-lime-300 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Browse Jobs
            </Link>
            {isAuthenticated && (
              <Link
                to={dashboardPath}
                className="px-3.5 py-2 rounded-lg font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lime-300/10 border border-lime-300/20 text-lime-200 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-lime-300 animate-pulse" />
            ATS Network Active
          </div>

          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link
                to={dashboardPath}
                className="hs-btn-primary h-9 px-3.5 bg-lime-300 text-xs text-slate-950 hover:bg-lime-200"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{user?.name?.split(' ')[0] || 'Workspace'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="h-9 px-3.5 rounded-xl text-sm font-medium text-slate-300 hover:text-lime-300 hover:bg-white/5 inline-flex items-center justify-center transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="hs-btn-primary h-9 px-4 bg-lime-300 text-sm text-slate-950 shadow-[0_8px_24px_-10px_rgba(163,230,53,0.8)] hover:bg-lime-200"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Get Started</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
