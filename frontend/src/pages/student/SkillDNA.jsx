import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Fingerprint,
  Award,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip
} from 'recharts';

const SkillDNA = () => {
  const [dna, setDna] = useState(null);
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('software_engineer');
  const [roleMatch, setRoleMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDna = async () => {
      try {
        const [dnaRes, rolesRes] = await Promise.all([
          api.get('/skills/me/dna'),
          api.get('/matching/roles')
        ]);
        setDna(dnaRes.data);
        setRoles(rolesRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDna();
  }, []);

  useEffect(() => {
    if (selectedRole) {
      api.get(`/matching/me?role_key=${selectedRole}`)
        .then((res) => setRoleMatch(res.data))
        .catch((err) => console.error(err));
    }
  }, [selectedRole]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Skill DNA – Student Fingerprint & Competency Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual multi-axial fingerprint mapping verified proficiencies across 10 core computer science domains.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Composite Index:</span>
          <span className="px-3 py-1 rounded-xl bg-brand-50 dark:bg-brand-950 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-xs font-bold">
            {dna?.dna_index || 68.5} / 100
          </span>
        </div>
      </div>

      {/* Main Grid: Radar vs Strongest/Weakest Competencies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Visualizer (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Interactive Skill DNA Radar
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Overlaying your assessed competencies against campus corporate benchmarks
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-600"></span>
                <span className="text-slate-600 dark:text-slate-400">Student</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                <span className="text-slate-600 dark:text-slate-400">Benchmark</span>
              </div>
            </div>
          </div>

          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={dna?.radar_data || []}>
                <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" opacity={0.6} />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar name="My Score" dataKey="student_score" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.4} />
                <Radar name="Benchmark" dataKey="benchmark_score" stroke="#94a3b8" fill="#cbd5e1" fillOpacity={0.2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Verified Skills: <strong className="text-emerald-600 dark:text-emerald-400">{dna?.verified_count || 3}</strong></span>
            <span>Historical Delta: <strong className="text-indigo-600 dark:text-indigo-400">{dna?.historical_delta}</strong></span>
          </div>
        </div>

        {/* Strengths & Weaknesses (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Strongest Competencies */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              Strongest Competencies (Top 3)
            </h3>
            <div className="space-y-2.5">
              {dna?.strongest_competencies?.map((item, i) => (
                <div key={i} className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/60 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{item.category}</span>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">{item.score}/100</span>
                </div>
              ))}
            </div>
          </div>

          {/* Weakest Competencies */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Competency Growth Areas (Lowest 3)
            </h3>
            <div className="space-y-2.5">
              {dna?.weakest_competencies?.map((item, i) => (
                <div key={i} className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/60 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{item.category}</span>
                  <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">{item.score}/100</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Domain Breakdown Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          Comprehensive 10-Axial Skill Scores & Verification
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-4 rounded-l-lg">Skill Category</th>
                <th className="py-2.5 px-4">Proficiency</th>
                <th className="py-2.5 px-4">Benchmark</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 rounded-r-lg">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {dna?.radar_data?.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{row.subject}</td>
                  <td className="py-3 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">{row.student_score}</td>
                  <td className="py-3 px-4 text-slate-500">{row.benchmark_score}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      row.badge === 'emerald' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                      row.badge === 'indigo' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300' :
                      row.badge === 'amber' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                      'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {row.is_verified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                        <CheckCircle className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <HelpCircle className="w-3.5 h-3.5" /> Diagnostic Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Target Job Role Comparison Tool */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              Role Benchmark Alignment Engine
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Evaluate your current Skill DNA against industry profiles
            </p>
          </div>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none"
          >
            {roles.map((r) => (
              <option key={r.key} value={r.key}>
                {r.title} ({r.category})
              </option>
            ))}
          </select>
        </div>

        {roleMatch && (
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{roleMatch.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{roleMatch.description}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-brand-600 dark:text-brand-400">{roleMatch.suitability_percentage}%</span>
                <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold">{roleMatch.fit_tier}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Matched Competencies:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {roleMatch.matched_skills?.map((s, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Priority Skill Gaps:</h4>
                <div className="space-y-1.5">
                  {roleMatch.missing_skills?.map((m, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{m.skill}</span>
                      <span className="text-rose-600 dark:text-rose-400 font-bold">-{m.gap} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillDNA;
