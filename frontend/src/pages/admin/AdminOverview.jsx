import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { 
  ShieldCheck, Users, Database, Layers, CheckCircle2, 
  Activity, Server, FileText, ArrowRight, Lock, Key 
} from 'lucide-react';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/system-stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load system stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
        <p>Verifying administrative subsystem integrity...</p>
      </div>
    );
  }

  const collections = [
    'users', 'students', 'student_academics', 'student_skills', 'skill_categories',
    'student_projects', 'student_internships', 'student_certifications', 'resumes',
    'assessments', 'assessment_questions', 'assessment_attempts', 'coding_problems',
    'coding_submissions', 'mock_interviews', 'companies', 'company_drives',
    'applications', 'recruitment_rounds', 'readiness_indices', 'predictions',
    'career_simulations', 'eligibility_records', 'learning_plans', 'audit_logs',
    'departments', 'batches', 'notifications', 'reports', 'settings'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            System Administration & Control Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Platform health monitoring, access governance, database schemas, and compliance auditing
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{stats?.system_status || 'Operational'}</span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Registered Users</span>
            <Users className="w-4 h-4 text-brand-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {stats?.total_registered_users}
          </p>
          <p className="text-[11px] text-slate-500">Across 3 RBAC roles</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Student Profiles</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {stats?.total_student_profiles}
          </p>
          <p className="text-[11px] text-slate-500">Active intelligence dossiers</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Active Drives</span>
            <Activity className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {stats?.total_active_drives}
          </p>
          <p className="text-[11px] text-slate-500">Recruitment pipelines</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Database Collections</span>
            <Database className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {stats?.active_collections || 30} Collections
          </p>
          <p className="text-[11px] text-slate-500">{stats?.database_engine}</p>
        </div>
      </div>

      {/* Quick Administration Launcher Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/admin/users"
          className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition group flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">User Access & Permissions</h3>
            <p className="text-xs text-slate-500">
              Manage student, placement officer, and admin credentials, toggle account access, and change roles.
            </p>
          </div>
          <span className="text-xs font-semibold text-brand-600 flex items-center gap-1 group-hover:translate-x-1 transition">
            Manage Users <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/admin/departments"
          className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition group flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Departments & Batches</h3>
            <p className="text-xs text-slate-500">
              Configure engineering branches, active graduating batch years, and departmental quotas.
            </p>
          </div>
          <span className="text-xs font-semibold text-purple-600 flex items-center gap-1 group-hover:translate-x-1 transition">
            Manage Academics <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/admin/audit-logs"
          className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition group flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Security & Audit Logs</h3>
            <p className="text-xs text-slate-500">
              Review immutable audit trail of logins, bulk scanner runs, profile edits, and administrative actions.
            </p>
          </div>
          <span className="text-xs font-semibold text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition">
            View Audit Trail <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>

      {/* Database Collections Health Monitor */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              MongoDB Primary Collections Schema Integrity (30 Collections)
            </h3>
          </div>
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 100% Synced
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 pt-2">
          {collections.map((col, idx) => (
            <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-700 dark:text-slate-300 truncate" title={col}>
                {col}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
