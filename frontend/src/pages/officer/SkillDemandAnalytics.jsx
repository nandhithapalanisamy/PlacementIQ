import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  TrendingUp, BarChart2, Briefcase, DollarSign, Layers, 
  ArrowUpRight, ArrowDownRight, Award, Target, CheckCircle2 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from 'recharts';

export default function SkillDemandAnalytics() {
  const [demandData, setDemandData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDemand = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/demand');
        setDemandData(res.data);
      } catch (err) {
        console.error('Failed to load skill demand data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDemand();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
        <p>Analyzing recruiter demand vs campus supply equilibrium...</p>
      </div>
    );
  }

  const skills = demandData?.top_demanded_skills || [];
  const roles = demandData?.role_wise_openings || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Recruiter Skill Demand vs Campus Supply Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Comparing industry hiring criteria against student cohort competency levels to optimize placement training
        </p>
      </div>

      {/* Recruiter Skill Demand vs Campus Supply Chart */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Demand vs Supply Gap Analysis (%)
          </h3>
          <span className="text-xs text-slate-400">Aggregated from active recruiter criteria</span>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={skills} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="skill" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={45} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '11px' }} 
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="industry_demand_pct" name="Industry Demand %" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              <Bar dataKey="campus_supply_pct" name="Campus Supply %" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2-Columns: Role Openings & Supply Deficit Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Role Wise Campus Openings & Packages */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-brand-500" />
            Recruitment Openings by Engineering Role
          </h3>

          <div className="space-y-3">
            {roles.map((r, idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{r.role}</p>
                  <p className="text-slate-400 mt-0.5">{r.openings} Projected Vacancies</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    {r.avg_package} LPA
                  </span>
                  <p className="text-[10px] text-slate-400">Avg CTC</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Competency Gap Deficit Table */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-500" />
            Direct Supply Shortage Deficits
          </h3>

          <div className="space-y-2.5">
            {skills.map((s, idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{s.skill}</p>
                  <p className="text-slate-400 mt-0.5">
                    Demand: {s.industry_demand_pct}% • Supply: {s.campus_supply_pct}%
                  </p>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 font-bold rounded-lg text-xs">
                    {s.gap}% Gap
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
