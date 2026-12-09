import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  MapPin,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  Flag,
  Sparkles,
  RefreshCw,
  Award
} from 'lucide-react';

const LearningRoadmap = () => {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [targetRole, setTargetRole] = useState('software_engineer');
  const [level, setLevel] = useState('intermediate');
  const [hours, setHours] = useState(2);
  const [weeks, setWeeks] = useState(8);

  const fetchRoadmap = async () => {
    try {
      const res = await api.get('/learning/me');
      setRoadmap(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await api.post('/learning/generate', {
        target_role: targetRole,
        current_skill_level: level,
        daily_time_hours: hours,
        duration_weeks: weeks
      });
      setRoadmap(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (taskId, currentCompleted) => {
    try {
      const res = await api.put(`/learning/tasks/${taskId}`, {
        task_id: taskId,
        completed: !currentCompleted
      });
      // Update local state
      setRoadmap((prev) => {
        const updatedTasks = prev.tasks.map((t) =>
          t.id === taskId ? { ...t, is_completed: !currentCompleted } : t
        );
        return {
          ...prev,
          tasks: updatedTasks,
          completion_percentage: res.data.completion_percentage,
          completed_tasks: res.data.completed_tasks
        };
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const completion = roadmap?.completion_percentage || 25.0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Personalized Placement Preparation Roadmap
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Curated daily milestones, algorithmic drills, and revision sprints tailored to your target job role.
          </p>
        </div>
      </div>

      {/* Progress & Milestone Overview */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-brand-900 via-slate-900 to-indigo-950 border border-brand-800/60 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-[10px] font-bold uppercase tracking-widest text-brand-300">
            Active Roadmap Progress
          </span>
          <div className="flex items-baseline justify-center md:justify-start gap-3">
            <span className="text-4xl sm:text-5xl font-black text-white">{completion}%</span>
            <span className="text-xs sm:text-sm text-slate-300">
              ({roadmap?.completed_tasks || 2} of {roadmap?.total_tasks || 8} daily tasks completed)
            </span>
          </div>
          <p className="text-xs text-brand-200">
            Targeting: <strong className="text-white">{roadmap?.target_role}</strong> • {roadmap?.daily_hours} hrs/day • {roadmap?.duration_days} days
          </p>
        </div>

        {/* Re-generate Config trigger */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-2 w-full md:w-auto">
          <span className="font-semibold text-slate-300 block">Recalculate Roadmap:</span>
          <div className="flex gap-2">
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg bg-slate-800 text-white border border-slate-700"
            >
              <option value="software_engineer">Software Engineer</option>
              <option value="full_stack_developer">Full Stack</option>
              <option value="ml_engineer">ML Engineer</option>
              <option value="java_developer">Java Dev</option>
            </select>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-brand-600 hover:bg-brand-500 text-white transition flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              Recalculate
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-600 via-indigo-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* Weekly Milestones */}
      <div>
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Flag className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          Weekly Curated Milestones
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {roadmap?.milestones?.slice(0, 4).map((m, i) => (
            <div key={i} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  {m.status}
                </span>
                <span className="text-[11px] text-slate-400">{m.target_hours} hrs</span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{m.title}</h3>
              <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">{m.objective}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Tasks Checklist */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Daily Actionable Tasks & Exercises
        </h2>
        <div className="space-y-2.5">
          {roadmap?.tasks?.map((task) => (
            <div
              key={task.id}
              onClick={() => handleToggleTask(task.id, task.is_completed)}
              className={`p-4 rounded-xl border transition cursor-pointer flex items-start gap-3.5 ${
                task.is_completed
                  ? 'bg-slate-50/60 dark:bg-slate-850/60 border-slate-200 dark:border-slate-800 opacity-80'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-brand-500 shadow-sm'
              }`}
            >
              <button
                type="button"
                className="mt-0.5 flex-shrink-0 text-brand-600 focus:outline-none"
              >
                {task.is_completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 hover:text-brand-600" />
                )}
              </button>

              <div className="flex-1 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className={`text-xs font-bold ${task.is_completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    Day {task.day}: {task.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                      {task.category}
                    </span>
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {task.estimated_minutes}m
                    </span>
                  </div>
                </div>
                <p className={`mt-1 text-xs ${task.is_completed ? 'text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>
                  {task.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LearningRoadmap;
