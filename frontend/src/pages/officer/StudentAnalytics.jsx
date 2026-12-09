import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from 'recharts';
import { 
  Users, Award, TrendingUp, AlertTriangle, Layers, BookOpen, CheckCircle, ShieldAlert 
} from 'lucide-react';

export default function StudentAnalytics() {
  const [departments, setDepartments] = useState([]);
  const [bottlenecks, setBottlenecks] = useState([]);
  const [deptBottlenecks, setDeptBottlenecks] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [deptRes, bRes] = await Promise.all([
          api.get('/analytics/department'),
          api.get('/analytics/bottlenecks')
        ]);
        setDepartments(deptRes.data || []);
        setBottlenecks(bRes.data.bottlenecks || []);
        setDeptBottlenecks(bRes.data.department_bottlenecks || {});
      } catch (err) {
        console.error('Failed to load student analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
        <p>Synthesizing department intelligence & campus bottlenecks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Departmental Analytics & Skill Bottlenecks
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Comparative benchmarking across engineering branches and root-cause placement friction detection
        </p>
      </div>

      {/* Top Department KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((d, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-slate-900 dark:text-white truncate max-w-[200px]" title={d.department}>
                {d.department}
              </span>
              <span className="px-2.5 py-1 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-bold rounded-lg">
                {d.placement_rate}% Placed
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
              <div>
                <p className="text-[11px] text-slate-400">Avg CGPA</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{d.avg_cgpa}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Coding Score</p>
                <p className="text-sm font-bold text-brand-600">{d.coding_score}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Offers</p>
                <p className="text-sm font-bold text-emerald-600">{d.offers}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Placement Rate Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Placement Conversion Rate by Branch (%)
            </h3>
            <span className="text-xs text-slate-400">Target Benchmark: 80%</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departments} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="department" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={45} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                  formatter={(val) => [`${val}%`, 'Placement Rate']}
                />
                <Bar dataKey="placement_rate" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Technical vs Aptitude Competencies */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Coding vs Aptitude Competency Averages
            </h3>
            <span className="text-xs text-slate-400">Scale 0 - 100</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departments} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="department" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={45} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="coding_score" name="Coding Score" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                <Bar dataKey="aptitude_score" name="Aptitude Score" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Placement Bottlenecks Detector */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-rose-500" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Placement Friction & Bottleneck Root-Cause Detector
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Identifies critical elimination stages and skill deficits causing student rejection across campus recruitment rounds
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bottlenecks.map((b, idx) => (
            <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">{b.category}</span>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  b.severity === 'Critical' ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300' :
                  b.severity === 'High' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' :
                  'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                }`}>
                  {b.severity} Severity
                </span>
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{b.cause}</h4>
              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-slate-500">Affected Candidates:</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">{b.affected_students_pct}% of Cohort</span>
              </div>
            </div>
          ))}
        </div>

        {/* Department Bottleneck Interventions */}
        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-xl space-y-2">
          <h4 className="font-semibold text-amber-900 dark:text-amber-200 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Branch-Specific Training Recommendations
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs pt-1">
            {Object.entries(deptBottlenecks).map(([dept, focus], idx) => (
              <div key={idx} className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-amber-100 dark:border-amber-800/20">
                <p className="font-bold text-slate-900 dark:text-white">{dept}</p>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Focus Area: <span className="font-medium text-amber-700 dark:text-amber-300">{focus}</span></p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
