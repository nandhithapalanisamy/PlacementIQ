import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Sliders,
  Sparkles,
  Gauge,
  Layers,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

const CareerSimulator = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [simResult, setSimResult] = useState(null);

  const [simValues, setSimValues] = useState({
    cgpa: 8.5,
    coding_score: 75.0,
    dsa_score: 75.0,
    aptitude_score: 80.0,
    communication_score: 78.0,
    project_count: 3,
    internship_count: 2,
    target_role_id: 'software_engineer'
  });

  useEffect(() => {
    api.get('/students/me')
      .then((res) => {
        setProfile(res.data);
        const initial = {
          cgpa: parseFloat(res.data.cgpa || 7.5),
          coding_score: parseFloat(res.data.coding_score || 65.0),
          dsa_score: parseFloat(res.data.dsa_score || 62.0),
          aptitude_score: parseFloat(res.data.aptitude_score || 70.0),
          communication_score: parseFloat(res.data.communication_score || 70.0),
          project_count: (res.data.projects?.length || 2),
          internship_count: (res.data.internships?.length || 1),
          target_role_id: res.data.target_role || 'software_engineer'
        };
        setSimValues(initial);
        // Trigger initial simulation
        runSimulation(initial);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const runSimulation = async (values) => {
    setSimulating(true);
    try {
      const res = await api.post('/predictions/simulate', values);
      setSimResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSimulating(false);
    }
  };

  const handleSliderChange = (field, val) => {
    const updated = { ...simValues, [field]: val };
    setSimValues(updated);
    runSimulation(updated);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const deltaProb = simResult?.deltas?.placement_probability || 0;
  const deltaReadiness = simResult?.deltas?.readiness_score || 0;
  const deltaRole = simResult?.deltas?.role_suitability || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-500" />
            What-If Career Simulator
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Interactively adjust hypothetical parameters to project impact on placement readiness, role suitability, and ML outcomes.
          </p>
        </div>
        <div className="px-3 py-1 text-[11px] font-semibold rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          Simulation Sandbox Active
        </div>
      </div>

      {/* Side-by-Side Comparison KPI Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Placement Probability Impact */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-2">
            ML Placement Probability
          </span>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xs text-slate-400">Current: </span>
              <span className="text-base font-bold text-slate-700 dark:text-slate-300">
                {simResult?.current?.placement_probability}%
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <div>
              <span className="text-xs text-slate-400">Projected: </span>
              <span className="text-2xl font-black text-brand-600 dark:text-brand-400">
                {simResult?.simulated?.placement_probability}%
              </span>
            </div>
          </div>
          <div className="mt-2 text-xs font-bold">
            <span className={deltaProb >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}>
              {deltaProb >= 0 ? `+${deltaProb}%` : `${deltaProb}%`} change
            </span>
          </div>
        </div>

        {/* Readiness Score Impact */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-2">
            Placement Readiness Index
          </span>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xs text-slate-400">Current: </span>
              <span className="text-base font-bold text-slate-700 dark:text-slate-300">
                {simResult?.current?.readiness_score}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <div>
              <span className="text-xs text-slate-400">Projected: </span>
              <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                {simResult?.simulated?.readiness_score}
              </span>
            </div>
          </div>
          <div className="mt-2 text-xs font-bold">
            <span className={deltaReadiness >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}>
              {deltaReadiness >= 0 ? `+${deltaReadiness} pts` : `${deltaReadiness} pts`} change
            </span>
          </div>
        </div>

        {/* Role Match Impact */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-2">
            Target Role Suitability
          </span>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xs text-slate-400">Current: </span>
              <span className="text-base font-bold text-slate-700 dark:text-slate-300">
                {simResult?.current?.role_suitability}%
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <div>
              <span className="text-xs text-slate-400">Projected: </span>
              <span className="text-2xl font-black text-purple-600 dark:text-purple-400">
                {simResult?.simulated?.role_suitability}%
              </span>
            </div>
          </div>
          <div className="mt-2 text-xs font-bold">
            <span className={deltaRole >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}>
              {deltaRole >= 0 ? `+${deltaRole}%` : `${deltaRole}%`} change
            </span>
          </div>
        </div>
      </div>

      {/* Simulation Control Sliders */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Simulate Hypothetical Academic & Skill Inputs
          </h2>
          <span className="text-[11px] text-slate-400">Real-time model recalculation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* CGPA Slider */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-700 dark:text-slate-300">Hypothetical CGPA</span>
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{simValues.cgpa}</span>
            </div>
            <input
              type="range"
              min="5.0"
              max="10.0"
              step="0.05"
              value={simValues.cgpa}
              onChange={(e) => handleSliderChange('cgpa', parseFloat(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>5.0</span>
              <span>Current: {profile?.cgpa || 7.5}</span>
              <span>10.0</span>
            </div>
          </div>

          {/* Coding Score */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-700 dark:text-slate-300">Hands-on Coding Score</span>
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{simValues.coding_score}</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              step="1"
              value={simValues.coding_score}
              onChange={(e) => handleSliderChange('coding_score', parseFloat(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>30</span>
              <span>Current: {profile?.coding_score || 65}</span>
              <span>100</span>
            </div>
          </div>

          {/* DSA Score */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-700 dark:text-slate-300">DSA Problem Solving Score</span>
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{simValues.dsa_score}</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              step="1"
              value={simValues.dsa_score}
              onChange={(e) => handleSliderChange('dsa_score', parseFloat(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>30</span>
              <span>Current: {profile?.dsa_score || 62}</span>
              <span>100</span>
            </div>
          </div>

          {/* Aptitude Score */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-700 dark:text-slate-300">Quantitative & Logical Aptitude</span>
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{simValues.aptitude_score}</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              step="1"
              value={simValues.aptitude_score}
              onChange={(e) => handleSliderChange('aptitude_score', parseFloat(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>30</span>
              <span>Current: {profile?.aptitude_score || 70}</span>
              <span>100</span>
            </div>
          </div>

          {/* Projects Count */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-700 dark:text-slate-300">Capstone Projects</span>
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{simValues.project_count}</span>
            </div>
            <input
              type="range"
              min="0"
              max="6"
              step="1"
              value={simValues.project_count}
              onChange={(e) => handleSliderChange('project_count', parseInt(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 Projects</span>
              <span>6 Projects</span>
            </div>
          </div>

          {/* Internships Count */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-700 dark:text-slate-300">Industry Internships</span>
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{simValues.internship_count}</span>
            </div>
            <input
              type="range"
              min="0"
              max="4"
              step="1"
              value={simValues.internship_count}
              onChange={(e) => handleSliderChange('internship_count', parseInt(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 Internships</span>
              <span>4 Internships</span>
            </div>
          </div>
        </div>

        {/* Disclaimer Alert */}
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-300 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{simResult?.simulation_disclaimer}</span>
        </div>
      </div>
    </div>
  );
};

export default CareerSimulator;
