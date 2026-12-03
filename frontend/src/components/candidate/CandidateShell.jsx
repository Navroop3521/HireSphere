import { LayoutDashboard, FileText, Bookmark, Calendar, UserCheck, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../common/DashboardLayout';

const candidateNav = [
  { to: '/candidate/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/candidate/applications', label: 'My Applications', icon: FileText },
  { to: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
  { to: '/candidate/interviews', label: 'Interviews', icon: Calendar },
  { to: '/candidate/profile', label: 'Profile & Resume', icon: UserCheck },
];

export default function CandidateShell({ children }) {
  return (
    <DashboardLayout
      navItems={candidateNav}
      roleBadge="CANDIDATE PORTAL"
      headerActions={
        <Link to="/" className="hs-btn-primary h-9 px-3.5 text-xs">
          <Search className="w-3.5 h-3.5" />
          <span>Find Roles</span>
        </Link>
      }
    >
      {children}
    </DashboardLayout>
  );
}
