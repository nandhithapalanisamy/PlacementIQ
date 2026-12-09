import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  ScanSearch,
  CheckCircle,
  XCircle,
  HelpCircle,
  Building2,
  Calendar,
  Briefcase,
  ArrowRight,
  Filter
} from 'lucide-react';

const EligibilityScanner = () => {
  const [scanResult, setScanResult] = useState(null);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [message, setMessage] = useState('');

  const fetchScan = async () => {
    try {
      const res = await api.get('/eligibility/me');
      setScanResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScan();
  }, []);

  const handleApply = async (driveId) => {
    setApplyingId(driveId);
    setMessage('');
    try {
      await api.post(`/drives/${driveId}/apply`);
      setMessage('Application submitted successfully!');
      fetchScan();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.detail || 'Application failed.');
    } finally {
      setApplyingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const drives = scanResult?.drives || [];
  const filteredDrives = filter === 'All'
    ? drives
    : drives.filter((d) => d.status === filter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ScanSearch className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Deterministic Multi-Company Eligibility Scanner
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Rule-based compliance engine checking your academic record against active corporate hiring cutoffs.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Eligibility Rate:</span>
          <span className="px-3 py-1 text-xs font-black rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {scanResult?.eligibility_rate || 75}%
          </span>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Student Academic Baseline Card */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-6">
          <div>
            <span className="text-slate-400 block text-[11px]">Academic CGPA</span>
            <span className="font-extrabold text-slate-900 dark:text-white text-base">{scanResult?.cgpa || 7.5}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Active Backlogs</span>
            <span className="font-extrabold text-slate-900 dark:text-white text-base">{scanResult?.backlogs ?? 0}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Eligible Drives</span>
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-base">
              {scanResult?.eligible_drives_count} / {scanResult?.total_drives_scanned}
            </span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2">
          {['All', 'ELIGIBLE', 'NOT ELIGIBLE'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === f
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Drives Scan Results Grid */}
      <div className="space-y-4">
        {filteredDrives.map((d) => {
          const isEligible = d.status === 'ELIGIBLE';
          const isPending = d.status === 'PENDING VERIFICATION';

          return (
            <div
              key={d.drive_id}
              className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm transition ${
                isEligible
                  ? 'border-emerald-200 dark:border-emerald-900/60'
                  : isPending
                  ? 'border-amber-200 dark:border-amber-900/60'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">{d.company_name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isEligible
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : isPending
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      {d.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{d.title}</h3>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Package</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{d.ctc_lpa} LPA</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Drive Date</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{d.drive_date}</span>
                  </div>
                </div>
              </div>

              {/* Reasons Breakdown */}
              <div className="py-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Passed */}
                <div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1.5 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Met Requirements:
                  </span>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-300 text-[11px]">
                    {d.passed_criteria?.map((p, i) => (
                      <li key={i}>• {p}</li>
                    ))}
                  </ul>
                </div>

                {/* Failed */}
                {d.failed_criteria?.length > 0 && (
                  <div>
                    <span className="font-bold text-rose-600 dark:text-rose-400 block mb-1.5 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Unmet Cutoff Conditions:
                    </span>
                    <ul className="space-y-1 text-rose-700 dark:text-rose-300 text-[11px]">
                      {d.failed_criteria.map((f, i) => (
                        <li key={i}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  Role: <strong>{d.job_role}</strong>
                </span>

                {isEligible ? (
                  d.has_applied ? (
                    <span className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Application Active
                    </span>
                  ) : (
                    <button
                      onClick={() => handleApply(d.drive_id)}
                      disabled={applyingId === d.drive_id}
                      className="px-4 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5"
                    >
                      {applyingId === d.drive_id ? 'Submitting...' : 'Apply for Drive'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )
                ) : (
                  <span className="text-slate-400 text-[11px]">Ineligible for application</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EligibilityScanner;
