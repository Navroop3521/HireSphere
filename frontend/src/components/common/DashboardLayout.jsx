import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, Menu, X, ExternalLink, ChevronRight } from 'lucide-react';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { logout } from '../../features/auth/authSlice';
import NotificationBell from './NotificationBell';

export default function DashboardLayout({
  navItems = [],
  roleBadge = 'WORKSPACE',
  darkSidebar = false,
  headerActions = null,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const sidebarTheme = darkSidebar
    ? 'bg-slate-950 text-slate-200 border-r border-slate-800/90'
    : 'bg-white text-slate-900 border-r border-slate-200/90';

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div
          className={`h-16 px-5 flex items-center justify-between border-b ${
            darkSidebar ? 'border-slate-800/80' : 'border-slate-200/80'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <span
                className={`font-display text-base font-bold block leading-tight ${
                  darkSidebar ? 'text-white' : 'text-slate-900'
                }`}
              >
                HireSphere
              </span>
              <span
                className={`text-[10px] font-semibold tracking-wider uppercase ${
                  darkSidebar ? 'text-indigo-400' : 'text-indigo-600'
                }`}
              >
                {roleBadge}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <p
            className={`text-[10px] font-semibold uppercase tracking-wider px-2 ${
              darkSidebar ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            Workspace
          </p>
        </div>

        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? darkSidebar
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-indigo-50 text-indigo-700 font-semibold'
                      : darkSidebar
                        ? 'text-slate-300 hover:bg-white/5 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      {Icon && (
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive
                              ? darkSidebar
                                ? 'text-white'
                                : 'text-indigo-600'
                              : darkSidebar
                                ? 'text-slate-400 group-hover:text-slate-200'
                                : 'text-slate-400 group-hover:text-slate-700'
                          }`}
                        />
                      )}
                      <span>{item.label}</span>
                    </span>
                    {item.badge != null ? (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                          darkSidebar ? 'bg-white/15 text-white' : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : (
                      isActive && (
                        <ChevronRight
                          className={`w-3.5 h-3.5 opacity-70 ${
                            darkSidebar ? 'text-white' : 'text-indigo-500'
                          }`}
                        />
                      )
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div
        className={`p-3 border-t space-y-1 ${darkSidebar ? 'border-slate-800/80' : 'border-slate-200/80'}`}
      >
        <div
          className={`px-3 py-2.5 mb-1.5 rounded-xl flex items-center gap-2.5 ${
            darkSidebar ? 'bg-slate-900/90 border border-slate-800' : 'bg-slate-50 border border-slate-200/70'
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white text-xs font-bold flex items-center justify-center uppercase shrink-0">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="min-w-0">
            <p
              className={`text-xs font-semibold truncate ${
                darkSidebar ? 'text-white' : 'text-slate-900'
              }`}
            >
              {user?.name || 'User'}
            </p>
            <p
              className={`text-[11px] truncate ${
                darkSidebar ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {user?.email || roleBadge}
            </p>
          </div>
        </div>

        <Link
          to="/"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
            darkSidebar
              ? 'text-slate-300 hover:bg-white/5 hover:text-white'
              : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
          }`}
        >
          <ExternalLink className="w-4 h-4 text-slate-400" />
          <span>Public Job Board</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
            darkSidebar
              ? 'text-rose-400 hover:bg-rose-500/10'
              : 'text-rose-600 hover:bg-rose-50'
          }`}
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop persistent sidebar */}
      <aside className={`hidden lg:block w-64 shrink-0 sticky top-0 h-screen ${sidebarTheme}`}>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className={`relative w-72 max-w-[82vw] h-full z-10 shadow-level3 ${sidebarTheme}`}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold uppercase tracking-wider text-[10px]">
                {roleBadge}
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Signed in as <span className="font-semibold text-slate-900">{user?.name}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {headerActions}
            <NotificationBell />
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white text-xs font-bold flex items-center justify-center uppercase shadow-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
