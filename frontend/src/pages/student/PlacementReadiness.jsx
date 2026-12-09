import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Gauge,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Code2,
  Calculator,
  MessageSquare,
  Briefcase,
  Mic,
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
  Area
} from 'recharts';

const PlacementReadiness = () => {
  const [readinessData, setReadinessData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/predictions/readiness/me')
      .then((res) => setReadinessData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const categoryIcons = {
    "Academics": BookOpen,
    "Coding & DSA": Code2,
    "Aptitude": Calculator,
    "Communication": MessageSquare,
    "Projects & Internships": Briefcase,
    "Mock Interview": Mic
  };

  const barData = Object.entries(readinessData?.category_scores || {}).map(([cat, score]) => ({
    category: cat,
    score: score
  }));

  const overall = readinessData?.overall_score || 76.0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Gauge className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Placement Readiness Index (PRI)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Standardized heuristic readiness evaluation engine across 6 core campus placement dimensions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 text-xs font-bold rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            {readinessData?.level}
          </span>
        </div>
      </div>

      {/* Main Scorecard Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-[10px] font-bold uppercase tracking-widest text-brand-400">
            Composite Readiness Index
          </span>
          <div className="flex items-baseline justify-center md:justify-start gap-3">
            <span className="text-5xl font-black text-white">{overall}</span>
            <span className="text-lg text-slate-400 font-semibold">/ 100</span>
          </div>
          <p className="text-xs text-slate-300 max-w-md">
            {readinessData?.summary}
          </p>
        </div>

        {/* Weights Legend */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-1.5 w-full md:w-auto">
          <div className="font-bold text-slate-200 mb-1">Index Weight Distribution:</div>
          <div className="flex justify-between gap-4 text-slate-400 text-[11px]">
            <span>Coding & DSA</span><strong className="text-white">25%</strong>
          </div>
          <div className="flex justify-between gap-4 text-slate-400 text-[11px]">
            <span>Academics (CGPA/Backlogs)</span><strong className="text-white">20%</strong>
          </div>
          <div className="flex justify-between gap-4 text-slate-400 text-[11px]">
            <span>Aptitude / Soft Skills</span><strong className="text-white">15% each</strong>
          </div>
          <div className="flex justify-between gap-4 text-slate-400 text-[11px]">
            <span>Projects & Mock</span><strong className="text-white">15% & 10%</strong>
          </div>
        </div>
      </div>

      {/* Category Breakdown Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {Object.entries(readinessData?.category_scores || {}).map(([cat, score]) => {
          const Icon = categoryIcons[cat] || Award;
          const isGood = score >= 70;
          return (
            <div key={cat} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-4 h-4 ${isGood ? 'text-emerald-500' : 'text-amber-500'}`} />
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  isGood ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {isGood ? 'Ready' : 'Needs Prep'}
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{cat}</div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{score}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Scores Bar Chart */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Category-wise Score Comparison
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="category" tick={{ fontSize: 9 }} interval={0} angle={-15} textAnchor="end" height={40} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="score" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Historical Readiness Trajectory */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            Weekly Readiness Progression Curve
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={readinessData?.historical_progression || []}>
                <defs>
                  <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#readinessGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Actionable Recommendations */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Prescriptive Improvement Recommendations
        </h2>
        <div className="space-y-2.5">
          {readinessData?.recommendations?.map((rec, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 text-xs flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5" />
              <p className="text-slate-700 dark:text-slate-300">{rec}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlacementReadiness;
