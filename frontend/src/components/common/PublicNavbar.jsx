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
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <div className="h-16 max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm group-hover:shadow-md transition-shadow">
              <Briefcase className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-bold tracking-tight text-slate-900">
                HireSphere
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm">
            <Link
              to="/"
              className={`px-3.5 py-2 rounded-lg font-medium transition-colors ${
                isBrowseActive
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              Browse Jobs
            </Link>
            {isAuthenticated && (
              <Link
                to={dashboardPath}
                className="px-3.5 py-2 rounded-lg font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-colors"
              >
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            ATS Network Active
          </div>

          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link
                to={dashboardPath}
                className="hs-btn-primary h-9 px-3.5 text-xs"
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
                className="h-9 px-3.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 inline-flex items-center justify-center transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="hs-btn-primary h-9 px-4 text-sm"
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
