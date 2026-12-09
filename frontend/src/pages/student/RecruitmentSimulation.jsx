import React, { useState } from 'react';
import api from '../../services/api';
import {
  PlayCircle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building2,
  Briefcase,
  Award,
  ArrowRight,
  Sparkles
} from 'lucide-react';

const RecruitmentSimulation = () => {
  const [companyName, setCompanyName] = useState('Google');
  const [role, setRole] = useState('Software Engineer');
  const [running, setRunning] = useState(false);
  const [simResult, setSimResult] = useState(null);

  const handleRunSimulation = async (e) => {
    e.preventDefault();
    setRunning(true);
    try {
      const res = await api.post('/extra/recruitment-simulation', {
        company_name: companyName,
        job_role: role
      });
      setSimResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Recruitment Drive Simulation Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Simulate an end-to-end 5-stage corporate recruitment funnel against actual hiring thresholds.
          </p>
        </div>
      </div>

      {/* Simulator Launchpad Form */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
          Select Simulation Target Partner
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Choose a premier recruiting partner to simulate their exact elimination benchmarks.
        </p>

        <form onSubmit={handleRunSimulation} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Recruiting Partner
            </label>
            <select
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="Google">Google (Tier 1 SDE)</option>
              <option value="Microsoft">Microsoft (Cloud & Platforms)</option>
              <option value="Amazon">Amazon (Distributed Systems)</option>
              <option value="Cisco Systems">Cisco Systems (Core Networks)</option>
              <option value="TCS Digital">TCS Digital (Enterprise Consulting)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Target Job Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="Software Engineer">Software Engineer</option>
              <option value="Full Stack Developer">Full Stack Developer</option>
              <option value="Java Developer">Java Developer</option>
              <option value="Cloud Engineer">Cloud Engineer</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={running}
              className="w-full py-2.5 px-4 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white shadow-md shadow-brand-600/30 transition flex items-center justify-center gap-1.5"
            >
              {running ? 'Executing Simulation...' : 'Run 5-Stage Selection Simulation'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Simulation Result */}
      {simResult && (
        <div className="space-y-6 animate-in fade-in">
          {/* Outcome Banner */}
          <div className={`p-6 rounded-2xl border text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 ${
            simResult.final_verdict.includes('OFFER')
              ? 'bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border-emerald-600'
              : 'bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 border-rose-800'
          }`}>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
                Simulation Outcome: {simResult.company_name} ({simResult.job_role})
              </span>
              <h2 className="text-2xl font-black mt-1">{simResult.final_verdict}</h2>
              {simResult.elimination_stage && (
                <p className="text-xs text-rose-300 mt-1">
                  Elimination Point: <strong>{simResult.elimination_stage}</strong>
                </p>
              )}
            </div>

            <div className="text-center md:text-right">
              <span className="text-3xl font-black text-white">{simResult.simulation_composite_score}</span>
              <span className="text-xs text-slate-300 block">Composite Performance Score</span>
            </div>
          </div>

          {/* 5 Stages Breakdown */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              Stage-by-Stage Elimination Analysis
            </h3>
            <div className="space-y-3">
              {simResult.stages?.map((stage, i) => (
                <div key={i} className={`p-4 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  stage.passed
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                    : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                }`}>
                  <div className="flex items-center gap-3">
                    {stage.passed ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                    )}
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white text-xs">{stage.stage}</span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{stage.feedback}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Your Score</span>
                      <span className="font-bold text-slate-900 dark:text-white">{stage.score}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Cutoff</span>
                      <span className="font-medium text-slate-600 dark:text-slate-300">{stage.cutoff}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-850 text-[11px] text-slate-500 text-center">
            {simResult.simulation_disclaimer}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruitmentSimulation;
