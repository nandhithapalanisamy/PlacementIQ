import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Filter, TrendingDown, CheckCircle2, ArrowDown, 
  Layers, Users, Award, ShieldAlert, AlertCircle 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell 
} from 'recharts';

export default function RecruitmentFunnelView() {
  const [funnelData, setFunnelData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFunnel = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/funnel');
        setFunnelData(res.data);
      } catch (err) {
        console.error('Failed to load recruitment funnel', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFunnel();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
        <p>Analyzing recruitment pipeline throughput & conversion stages...</p>
      </div>
    );
  }

  const stages = funnelData?.stages || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Recruitment Funnel & Attrition Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            End-to-end recruitment stage progression tracking from registration to corporate offers
          </p>
        </div>
        <div className="p-3 bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800/40 rounded-2xl flex items-center gap-3">
          <Award className="w-6 h-6 text-brand-600 dark:text-brand-400" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Funnel Conversion</p>
            <p className="text-lg font-bold text-brand-700 dark:text-brand-300">
              {funnelData?.overall_funnel_conversion}%
            </p>
          </div>
        </div>
      </div>

      {/* Funnel Progress Steps */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <h3 className="font-bold text-slate-900 dark:text-white text-base">
          Pipeline Funnel Breakdown (Cohort Velocity)
        </h3>

        <div className="space-y-3">
          {stages.map((st, idx) => {
            const maxVal = stages[0]?.count || 1;
            const pctOfTotal = ((st.count / maxVal) * 100).toFixed(1);
            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">{st.stage}</span>
                  </div>
                  <div className="flex items-center gap-4 text-slate-500">
                    <span>{st.count} Candidates</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {st.conversion_from_prev}% conversion
                    </span>
                  </div>
                </div>

                {/* Visual Bar */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3.5 rounded-full overflow-hidden flex">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${pctOfTotal}%`,
                      backgroundColor: st.color || '#4f46e5'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage Drop-off Analysis Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            Recruitment Stage Drop-Off & Attrition Factors
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-medium">
              <tr>
                <th className="py-3 px-4">Recruitment Phase</th>
                <th className="py-3 px-4">Stage Count</th>
                <th className="py-3 px-4">Retention %</th>
                <th className="py-3 px-4">Attrition / Drop-off %</th>
                <th className="py-3 px-4">Primary Attrition Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {stages.map((st, idx) => {
                const dropOff = idx === 0 ? 0 : (100 - st.conversion_from_prev).toFixed(1);
                const drivers = [
                  'Baseline student cohort',
                  'Academic backlogs or CGPA below partner cutoff',
                  'Apathy or misalignment with specific job role',
                  'ATS resume parsing failure or lack of project verifications',
                  'Aptitude cutoff misses & coding round elimination',
                  'Technical DSA problem solving & system architecture',
                  'Salary negotiation or candidate opting for higher studies'
                ];
                return (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: st.color }} />
                      {st.stage}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{st.count}</td>
                    <td className="py-3 px-4 text-emerald-600 font-semibold">{st.conversion_from_prev}%</td>
                    <td className="py-3 px-4">
                      {idx === 0 ? (
                        <span className="text-slate-400">-</span>
                      ) : (
                        <span className="text-rose-600 font-semibold flex items-center gap-1">
                          <TrendingDown className="w-3 h-3" /> {dropOff}%
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                      {drivers[idx] || 'General assessment screening'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
