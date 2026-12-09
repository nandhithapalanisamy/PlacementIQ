import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Compass, Code, Layers, AlertTriangle, ShieldCheck, 
  TrendingUp, Award, CheckCircle2, ChevronRight 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell 
} from 'recharts';

export default function CampusTalentMap() {
  const [talentMap, setTalentMap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTalentMap = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/talent-map');
        setTalentMap(res.data);
      } catch (err) {
        console.error('Failed to load campus talent map', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTalentMap();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
        <p>Mapping technical skills, domain depth, and campus shortages...</p>
      </div>
    );
  }

  const languages = talentMap?.programming_languages || [];
  const domains = talentMap?.domain_competencies || [];
  const batches = talentMap?.batch_readiness || [];
  const shortages = talentMap?.critical_campus_shortages || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Campus Talent Map & Competency Distribution
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Holistic visualization of campus technical proficiencies, batch-level readiness, and critical talent deficits
        </p>
      </div>

      {/* Top 2 Columns: Languages & Batch Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Programming Languages Distribution */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <Code className="w-5 h-5 text-brand-500" />
              Programming Language Adoption
            </h3>
            <span className="text-xs text-slate-400">% of verified student cohort</span>
          </div>

          <div className="space-y-3 pt-2">
            {languages.map((l, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-800 dark:text-slate-200">{l.language}</span>
                  <span className="text-brand-600 dark:text-brand-400">{l.student_percentage}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-brand-500 h-2.5 rounded-full"
                    style={{ width: `${l.student_percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Batch-wise Placement Readiness */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              Batch-wise Readiness Segments
            </h3>
            <span className="text-xs text-slate-400">Class of 2026 vs 2027</span>
          </div>

          <div className="space-y-4 pt-2">
            {batches.map((b, idx) => (
              <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2 border border-slate-100 dark:border-slate-800">
                <p className="font-bold text-slate-900 dark:text-white text-sm">{b.batch}</p>
                <div className="flex h-3 rounded-full overflow-hidden">
                  <div style={{ width: `${b.ready_pct}%` }} className="bg-emerald-500" title={`Ready: ${b.ready_pct}%`} />
                  <div style={{ width: `${b.developing_pct}%` }} className="bg-amber-500" title={`Developing: ${b.developing_pct}%`} />
                  <div style={{ width: `${b.at_risk_pct}%` }} className="bg-rose-500" title={`At Risk: ${b.at_risk_pct}%`} />
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="text-emerald-600 font-semibold">{b.ready_pct}% Placement Ready</span>
                  <span className="text-amber-600 font-semibold">{b.developing_pct}% Developing</span>
                  <span className="text-rose-600 font-semibold">{b.at_risk_pct}% At Risk</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Domain Competencies Grid */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white text-base">
          Core Domain Competencies & Average Performance (Out of 100)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {domains.map((d, idx) => (
            <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  d.status === 'Strong' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' :
                  d.status === 'Moderate' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' :
                  'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                }`}>
                  {d.status}
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">{d.average_score} / 100</span>
              </div>
              <p className="font-semibold text-slate-900 dark:text-white text-xs">{d.domain}</p>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-1.5 rounded-full ${
                    d.status === 'Strong' ? 'bg-emerald-500' : d.status === 'Moderate' ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${d.average_score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Critical Campus Shortages Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500" />
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            Critical Campus Skill Shortages & Placement Impact
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-medium">
              <tr>
                <th className="py-3 px-4">Deficit Skill Area</th>
                <th className="py-3 px-4">Campus Competency Gap</th>
                <th className="py-3 px-4">Hiring Impact Exposure</th>
                <th className="py-3 px-4">Recommended Placement Cell Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {shortages.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{s.skill}</td>
                  <td className="py-3 px-4 font-mono font-bold text-rose-600">{s.campus_gap}</td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium">{s.impact}</td>
                  <td className="py-3 px-4 text-slate-500">
                    Organize targeted bootcamp and weekend live masterclasses before partner drive dates
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
