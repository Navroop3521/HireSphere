import { LayoutDashboard, Building2, Briefcase, Calendar, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../common/DashboardLayout';

const recruiterNav = [
  { to: '/recruiter/overview', label: 'Recruitment & ATS', icon: LayoutDashboard },
  { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
  { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
  { to: '/recruiter/interviews', label: 'Interviews & Scorecards', icon: Calendar },
];

export default function RecruiterShell({ children }) {
  return (
    <DashboardLayout
      navItems={recruiterNav}
      roleBadge="ATS RECRUITER"
      headerActions={
        <Link to="/recruiter/jobs" className="hs-btn-primary h-9 px-3.5 text-xs">
          <Plus className="w-3.5 h-3.5" />
          <span>Post New Job</span>
        </Link>
      }
    >
      {children}
    </DashboardLayout>
  );
}
