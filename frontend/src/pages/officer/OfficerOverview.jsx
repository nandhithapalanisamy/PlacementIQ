import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Award,
  TrendingUp,
  BarChart3,
  ScanSearch,
  Download,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const OfficerOverview = () => {
  const [data, setData] = useState(null);
  const [funnel, setFunnel] = useState(null);
  const [deptData, setDeptData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [oRes, fRes, dRes] = await Promise.all([
          api.get('/analytics/officer'),
          api.get('/analytics/funnel'),
          api.get('/analytics/department')
        ]);
        setData(oRes.data);
        setFunnel(fRes.data);
        setDeptData(dRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const trends = data?.placement_trends || [];
  const cgpaDist = data?.cgpa_distribution || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Institutional Placement Directorate Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Campus-wide recruitment KPIs, conversion funnels, department comparisons, and forecasting.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/officer/reports"
            className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shadow-sm transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Official Reports
          </Link>
        </div>
      </div>

      {/* KPI 8-Card Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Total Enrolled Cohort</span>
          <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{kpis.total_students}</div>
          <span className="text-[10px] text-slate-400">Class of 2026 Seniors</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Placement-Ready</span>
          <div className="mt-1 text-2xl font-black text-brand-600 dark:text-brand-400">{kpis.placement_ready_students}</div>
          <span className="text-[10px] text-brand-600 font-semibold">PRI Score ≥ 70</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Students Placed</span>
          <div className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">{kpis.students_placed}</div>
          <span className="text-[10px] text-emerald-600 font-semibold">{kpis.placement_rate}% Placement Rate</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Total Offers Issued</span>
          <div className="mt-1 text-2xl font-black text-purple-600 dark:text-purple-400">{kpis.total_offers}</div>
          <span className="text-[10px] text-purple-600 font-semibold">Multiple offer index 1.25x</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Company Drives</span>
          <div className="mt-1 text-2xl font-black text-indigo-600 dark:text-indigo-400">{kpis.total_company_drives}</div>
          <span className="text-[10px] text-slate-400">Tier 1 & Tier 2 Active</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Total Applications</span>
          <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{kpis.total_applications}</div>
          <span className="text-[10px] text-slate-400">Tracked in funnel</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Average Package</span>
          <div className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">{kpis.avg_package_lpa} <span className="text-xs font-normal">LPA</span></div>
          <span className="text-[10px] text-emerald-600 font-semibold">+14.2% YoY growth</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-[11px] font-medium text-slate-500">Highest Package</span>
          <div className="mt-1 text-2xl font-black text-amber-500">{kpis.highest_package_lpa} <span className="text-xs font-normal">LPA</span></div>
          <span className="text-[10px] text-slate-400">Product SDE Role</span>
        </div>
      </div>

      {/* Charts Grid: Monthly Placement Trends & CGPA Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Placement Trends (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                Monthly Cumulative Offers & Recruitment Drives
              </h2>
              <p className="text-[11px] text-slate-500">2026 Season hiring velocity</p>
            </div>
          </div>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="offersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="offers" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#offersGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CGPA Distribution (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="mb-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Academic CGPA vs Placement Conversion
            </h2>
            <p className="text-[11px] text-slate-500">Conversion percentage across CGPA brackets</p>
          </div>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cgpaDist} layout="vertical">
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                <YAxis dataKey="range" type="category" tick={{ fontSize: 10 }} width={65} />
                <Tooltip />
                <Bar dataKey="placed_pct" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recruitment Funnel Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              Recruitment Conversion Funnel
            </h2>
            <p className="text-[11px] text-slate-500">
              Registered → Eligible → Applied → Shortlisted → Interviewed → Selected → Offered ({funnel?.overall_funnel_conversion}% Net Conversion)
            </p>
          </div>
          <Link to="/officer/funnel" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            Inspect Funnel Stage Analytics →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {funnel?.stages?.map((st, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase">{st.stage}</span>
              <div className="mt-1 text-lg font-black text-slate-900 dark:text-white">{st.count}</div>
              <span className="text-[10px] text-brand-600 font-semibold">{st.conversion_from_prev}% of prev</span>
            </div>
          ))}
        </div>
      </div>

      {/* Department Comparison Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Department Performance Matrix
            </h2>
            <p className="text-[11px] text-slate-500">Cross-department comparison on CGPA, coding ability, and placement rates</p>
          </div>
          <Link to="/officer/students" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            View Student Cohorts →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-4 rounded-l-lg">Department</th>
                <th className="py-2.5 px-4">Students</th>
                <th className="py-2.5 px-4">Avg CGPA</th>
                <th className="py-2.5 px-4">Coding Score</th>
                <th className="py-2.5 px-4">Placement Rate</th>
                <th className="py-2.5 px-4 rounded-r-lg">Total Offers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {deptData.map((d, i) => (
                <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{d.department}</td>
                  <td className="py-3 px-4 text-slate-500">{d.students}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-700 dark:text-slate-300">{d.avg_cgpa}</td>
                  <td className="py-3 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">{d.coding_score}</td>
                  <td className="py-3 px-4">
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{d.placement_rate}%</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{d.offers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OfficerOverview;
