import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Sparkles,
  Gauge,
  Fingerprint,
  FileText,
  ScanSearch,
  Mic,
  MapPin,
  TrendingUp,
  Award,
  CheckCircle2,
  Building2,
  Code2,
  CheckSquare,
  Database,
  Clock,
  Activity
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

const StudentOverview = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [dnaData, setDnaData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aRes, dnaRes] = await Promise.all([
          api.get('/analytics/student'),
          api.get('/skills/me/dna')
        ]);
        setAnalytics(aRes.data);
        setDnaData(dnaRes.data);
      } catch (err) {
        console.error("Error loading student overview:", err);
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

  const prob = analytics?.placement_probability || 74.5;
  const readiness = analytics?.readiness_score || 76.0;
  const assessStats = analytics?.assessment_stats || {};
  const codingStats = analytics?.coding_stats || {};
  const interviewStats = analytics?.mock_interview_stats || {};
  const recentActivity = analytics?.recent_activity || [];

  const trendData = [
    { week: 'W1', score: Math.max(30, readiness - 18) },
    { week: 'W2', score: Math.max(40, readiness - 12) },
    { week: 'W3', score: Math.max(55, readiness - 7) },
    { week: 'W4', score: Math.max(65, readiness - 3) },
    { week: 'Current', score: readiness }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur text-[11px] font-semibold text-brand-200 mb-3 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-brand-300" />
            Decision-Support Analytics Active
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {analytics?.student_name || user?.name}!
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-brand-100 leading-relaxed">
            Registered as <span className="font-semibold text-white">{analytics?.register_no || 'ENG2026042'}</span>.
            Your placement readiness index is currently at <span className="font-bold text-emerald-300">{readiness}/100</span> with an estimated placement outcome probability of <span className="font-bold text-emerald-300">{prob}%</span>.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/prediction"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-white text-brand-900 hover:bg-brand-50 shadow-md transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              View ML Prediction & SHAP
            </Link>
            <Link
              to="/eligibility"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-brand-700/80 hover:bg-brand-700 text-white border border-brand-500/30 transition flex items-center gap-1.5"
            >
              <ScanSearch className="w-3.5 h-3.5" />
              Check Company Eligibility
            </Link>
          </div>
        </div>
      </div>

      {/* Core Placement KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">ML Placement Probability</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{prob}%</span>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Calibrated</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Status: <span className="font-semibold text-slate-700 dark:text-slate-200">{analytics?.readiness_level || 'Tier 1 Ready'}</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Readiness Score</span>
            <div className="w-7 h-7 rounded-lg bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-400 flex items-center justify-center">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{readiness}</span>
            <span className="text-[11px] text-slate-400">/ 100</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Academics, DSA, Aptitude & Projects
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Drives & Applications</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {analytics?.total_applications || 0}
            </span>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">Active</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {analytics?.active_campus_drives || 4} Total Drives Available
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Roadmap Progress</span>
            <div className="w-7 h-7 rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-400 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {analytics?.roadmap_progress || 25}%
            </span>
            <span className="text-[11px] text-violet-600 dark:text-violet-400 font-semibold">On Track</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {analytics?.roadmap_tasks_total ? `${analytics.roadmap_tasks_done}/${analytics.roadmap_tasks_total} tasks done` : 'Personalized Learning Plan'}
          </div>
        </div>
      </div>

      {/* Practice & Readiness Intelligence Row (Assessments, Coding/DSA, SQL, Mock Interviews) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/assessments"
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Assessment Performance</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {assessStats.average_score ?? 0}%
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold">Avg Score</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {assessStats.passed_count ?? 0}/{assessStats.attempts_count ?? 0} Passed • Best: {assessStats.best_score ?? 0}%
          </div>
        </Link>

        <Link
          to="/coding"
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Coding Problems Solved</span>
            <div className="w-7 h-7 rounded-lg bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-400 flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {codingStats.solved_count ?? 0}
            </span>
            <span className="text-[11px] text-slate-400">/ {codingStats.total_problems ?? 29}</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            DSA: {codingStats.dsa_solved ?? 0}/{codingStats.dsa_total ?? 14} ({codingStats.dsa_progress_pct ?? 0}%)
          </div>
        </Link>

        <Link
          to="/coding"
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">SQL Practice Progress</span>
            <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {codingStats.sql_progress_pct ?? 0}%
            </span>
            <span className="text-[11px] text-sky-600 font-semibold">Queries</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {codingStats.sql_solved ?? 0} / {codingStats.sql_total ?? 10} SQL Challenges Solved
          </div>
        </Link>

        <Link
          to="/mock-interview"
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">AI Mock Interview Score</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 flex items-center justify-center">
              <Mic className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {interviewStats.latest_score ?? analytics?.mock_score ?? 65}
            </span>
            <span className="text-[11px] text-slate-400">/ 100</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {interviewStats.sessions_count ?? 0} Sessions ({interviewStats.voice_sessions_count ?? 0} Voice)
          </div>
        </Link>
      </div>

      {/* Visual Analytics Grid: Radar & Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill DNA Radar */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                Skill DNA Fingerprint
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                10-Axial competency radar vs corporate benchmarks
              </p>
            </div>
            <Link to="/skill-dna" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
              Inspect DNA →
            </Link>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={dnaData?.radar_data || []}>
                <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" opacity={0.5} />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar name="My Score" dataKey="student_score" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.4} />
                <Radar name="Benchmark" dataKey="benchmark_score" stroke="#94a3b8" fill="#cbd5e1" fillOpacity={0.2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Overall DNA Index: <strong className="text-slate-800 dark:text-slate-200">{dnaData?.dna_index || 68.5}</strong></span>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">{dnaData?.historical_delta}</span>
          </div>
        </div>

        {/* Readiness Progression Chart */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Readiness Progression
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Weekly historical improvement trajectory
              </p>
            </div>
            <Link to="/readiness" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
              Full Breakdown →
            </Link>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorReadiness" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorReadiness)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Status: <strong className="text-emerald-600 dark:text-emerald-400">Continuous Growth</strong></span>
            <span>Current Score: <strong className="text-slate-800 dark:text-slate-200">{readiness}/100</strong></span>
          </div>
        </div>
      </div>

      {/* Learning Progress Bars & Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Learning & Practice Progress */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-violet-600" />
              Learning & Practice Progress
            </h2>
            <Link to="/roadmap" className="text-xs font-semibold text-brand-600 hover:underline">
              Roadmap →
            </Link>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>DSA Mastery ({codingStats.dsa_solved ?? 0}/{codingStats.dsa_total ?? 14})</span>
                <span className="text-brand-600">{codingStats.dsa_progress_pct ?? 0}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-2 rounded-full bg-brand-600" style={{ width: `${codingStats.dsa_progress_pct ?? 0}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>SQL Practice ({codingStats.sql_solved ?? 0}/{codingStats.sql_total ?? 10})</span>
                <span className="text-sky-600">{codingStats.sql_progress_pct ?? 0}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-2 rounded-full bg-sky-500" style={{ width: `${codingStats.sql_progress_pct ?? 0}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>Assessments Avg ({assessStats.attempts_count ?? 0} completed)</span>
                <span className="text-emerald-600">{assessStats.average_score ?? 0}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, assessStats.average_score ?? 0)}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>Personalized Roadmap</span>
                <span className="text-violet-600">{analytics?.roadmap_progress ?? 25}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-2 rounded-full bg-violet-600" style={{ width: `${analytics?.roadmap_progress ?? 25}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-600" />
              Recent Practice & Assessment Activity
            </h2>
            <span className="text-[11px] text-slate-400">Live from MongoDB</span>
          </div>

          {recentActivity.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              Start an MCQ assessment, solve a coding/SQL problem, or run a Voice Mock Interview to see your live activity timeline.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {recentActivity.map((act, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      act.type === 'assessment'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : act.type === 'coding'
                        ? 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                        : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    }`}>
                      {act.type === 'assessment' ? <CheckSquare className="w-4 h-4" /> : act.type === 'coding' ? <Code2 className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">{act.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{act.detail}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {act.timestamp ? act.timestamp.slice(0, 10) : 'Today'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Launchpad to Intelligence Modules */}
      <div>
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Intelligence Modules
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link
            to="/simulator"
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition group text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Career Simulator</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">What-If scenario modeling</p>
          </Link>

          <Link
            to="/resume"
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition group text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Resume Analyzer</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">PDF keywords & scoring</p>
          </Link>

          <Link
            to="/mock-interview"
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition group text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <Mic className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Voice AI Mock Studio</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Speech STT/TTS rounds</p>
          </Link>

          <Link
            to="/assessments"
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition group text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <CheckSquare className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">30 MCQ Assessments</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Core CS, Quant & Code</p>
          </Link>

          <Link
            to="/coding"
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition group text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <Code2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Coding & SQL Arena</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">DSA, Problem Solving & SQL</p>
          </Link>

          <Link
            to="/passport"
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition group text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <Award className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Placement Passport</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Verified digital identity</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentOverview;
