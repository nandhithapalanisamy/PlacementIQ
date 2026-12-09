import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Grid,
  CheckCircle,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';

const SkillGapHeatmap = () => {
  const [heatmapData, setHeatmapData] = useState([]);
  const [selectedRole, setSelectedRole] = useState('software_engineer');
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/matching/roles')
      .then((res) => setRoles(res.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get(`/skills/me/gap-heatmap?role=${selectedRole}`)
      .then((res) => setHeatmapData(res.data.heatmap || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedRole]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Skill Gap Heatmap Matrix
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual color-coded matrix evaluating competencies against job-role benchmarks.
          </p>
        </div>
        <div>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none"
          >
            {roles.map((r) => (
              <option key={r.key} value={r.key}>
                {r.title} ({r.category})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        <span className="font-bold text-slate-700 dark:text-slate-300">Color Spectrum Legend:</span>
        <div className="flex flex-wrap items-center gap-4 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-500"></span>
            <span className="text-slate-600 dark:text-slate-300 font-semibold">Strong (≥ Benchmark)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-amber-400"></span>
            <span className="text-slate-600 dark:text-slate-300 font-semibold">Moderate Gap (within 15 pts)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-rose-500"></span>
            <span className="text-slate-600 dark:text-slate-300 font-semibold">Critical Gap (&gt; 15 pts)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-slate-300 dark:bg-slate-700"></span>
            <span className="text-slate-600 dark:text-slate-300 font-semibold">Unassessed</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        /* Heatmap Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {heatmapData.map((cell, idx) => {
            const isGreen = cell.color === 'green';
            const isYellow = cell.color === 'yellow';
            const isRed = cell.color === 'red';

            return (
              <div
                key={idx}
                className={`p-5 rounded-2xl border shadow-sm transition flex flex-col justify-between text-left ${
                  isGreen
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                    : isYellow
                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60'
                    : isRed
                    ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{cell.category}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      isGreen ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                      isYellow ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                      isRed ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' :
                      'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {cell.status}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{cell.student_score}</span>
                    <span className="text-xs text-slate-400">/ Req: {cell.benchmark}</span>
                  </div>

                  {cell.gap > 0 && (
                    <div className="mt-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                      Gap: -{cell.gap} points below role cutoff
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-400">
                  {cell.action}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SkillGapHeatmap;
