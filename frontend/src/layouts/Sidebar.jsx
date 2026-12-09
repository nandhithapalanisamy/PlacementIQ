import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  User,
  Fingerprint,
  Gauge,
  Sparkles,
  Sliders,
  FileText,
  Mic,
  CheckSquare,
  Code2,
  Building2,
  ScanSearch,
  Grid,
  MapPin,
  Award,
  PlayCircle,
  Bell,
  Users,
  LineChart,
  Target,
  BarChart3,
  TrendingUp,
  Download,
  ShieldAlert,
  GraduationCap,
  CalendarDays,
  Settings,
  Layers,
  FileSpreadsheet
} from 'lucide-react';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { role } = useAuth();

  const studentLinks = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/profile', label: 'My Profile', icon: User },
    { to: '/skill-dna', label: 'Skill DNA', icon: Fingerprint },
    { to: '/readiness', label: 'Placement Readiness', icon: Gauge },
    { to: '/prediction', label: 'ML Placement Prediction', icon: Sparkles },
    { to: '/simulator', label: 'What-If Career Simulator', icon: Sliders },
    { to: '/resume', label: 'Smart Resume Analyzer', icon: FileText },
    { to: '/mock-interview', label: 'AI Mock Interview', icon: Mic },
    { to: '/assessments', label: 'Adaptive Assessments', icon: CheckSquare },
    { to: '/coding', label: 'Coding & DSA Analytics', icon: Code2 },
    { to: '/companies', label: 'Company Explorer', icon: Building2 },
    { to: '/eligibility', label: 'Eligibility Scanner', icon: ScanSearch },
    { to: '/skill-gap', label: 'Skill Gap Heatmap', icon: Grid },
    { to: '/roadmap', label: 'Learning Roadmap', icon: MapPin },
    { to: '/passport', label: 'Placement Passport', icon: Award },
    { to: '/recruitment-sim', label: 'Recruitment Simulator', icon: PlayCircle },
    { to: '/notifications', label: 'Notifications', icon: Bell },
  ];

  const officerLinks = [
    { to: '/officer', label: 'Institutional Overview', icon: LayoutDashboard },
    { to: '/officer/students', label: 'Student Directory', icon: Users },
    { to: '/officer/analytics', label: 'Department Analytics', icon: BarChart3 },
    { to: '/officer/companies', label: 'Company Management', icon: Building2 },
    { to: '/officer/drives', label: 'Recruitment Drives', icon: Target },
    { to: '/officer/eligibility', label: 'Bulk Eligibility Scanner', icon: ScanSearch },
    { to: '/officer/funnel', label: 'Recruitment Funnel', icon: Layers },
    { to: '/officer/roles', label: 'Role Matching Engine', icon: Target },
    { to: '/officer/talent-map', label: 'Campus Talent Map', icon: Grid },
    { to: '/officer/demand', label: 'Skill Demand Analytics', icon: LineChart },
    { to: '/officer/forecasting', label: 'Placement Forecasting', icon: TrendingUp },
    { to: '/officer/reports', label: 'Official Reports & Exports', icon: FileSpreadsheet },
  ];

  const adminLinks = [
    { to: '/admin', label: 'System Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/departments', label: 'Departments', icon: GraduationCap },
    { to: '/admin/batches', label: 'Academic Batches', icon: CalendarDays },
    { to: '/admin/audit-logs', label: 'Security Audit Logs', icon: ShieldAlert },
  ];

  let navItems = studentLinks;
  if (role === 'officer') navItems = officerLinks;
  if (role === 'admin') navItems = adminLinks;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 border-r border-slate-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 h-16 px-6 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 text-white font-black text-sm shadow-md">
            IQ
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">PlacementIQ</h1>
            <p className="text-[10px] text-brand-400 font-medium capitalize">
              {role === 'officer' ? 'Placement Cell Portal' : role === 'admin' ? 'Administration Console' : 'Student Intelligence'}
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            {role === 'officer' ? 'Institutional Modules' : role === 'admin' ? 'System Controls' : 'Student Modules'}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/' || item.to === '/officer' || item.to === '/admin'}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                    isActive
                      ? 'bg-brand-600 text-white font-semibold shadow-md shadow-brand-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/30 text-[11px] text-slate-500 text-center">
          PlacementIQ Platform v1.0.0
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
