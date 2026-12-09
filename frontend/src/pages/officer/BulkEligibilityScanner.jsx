import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Scan, CheckCircle2, XCircle, AlertCircle, Download, 
  Filter, Play, FileText, ChevronRight, Check, X, Building2
} from 'lucide-react';

export default function BulkEligibilityScanner() {
  const [drives, setDrives] = useState([]);
  const [selectedDriveId, setSelectedDriveId] = useState('');
  const [department, setDepartment] = useState('All');
  const [loadingDrives, setLoadingDrives] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All'); // All, Eligible, Ineligible

  useEffect(() => {
    const fetchDrives = async () => {
      try {
        setLoadingDrives(true);
        const res = await api.get('/drives');
        setDrives(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedDriveId(res.data[0].id);
        }
      } catch (err) {
        console.error('Failed to load drives', err);
      } finally {
        setLoadingDrives(false);
      }
    };
    fetchDrives();
  }, []);

  const handleRunScan = async () => {
    if (!selectedDriveId) return;
    try {
      setScanning(true);
      const params = {};
      if (department !== 'All') params.department = department;
      const res = await api.post(`/eligibility/drives/${selectedDriveId}/run`, null, { params });
      setScanResult(res.data);
    } catch (err) {
      console.error('Scan failed', err);
      alert('Failed to execute bulk eligibility scan.');
    } finally {
      setScanning(false);
    }
  };

  const downloadReport = async (format) => {
    if (!selectedDriveId) return;
    try {
      const res = await api.get(`/reports/eligibility/${selectedDriveId}?format=${format}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `eligibility_report_${selectedDriveId}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Report download error', err);
      alert(`Failed to download ${format.toUpperCase()} report.`);
    }
  };

  const filteredEvaluations = scanResult?.evaluations?.filter(item => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Eligible') return item.is_eligible;
    if (statusFilter === 'Ineligible') return !item.is_eligible && item.status !== 'PENDING';
    if (statusFilter === 'Pending') return item.status === 'PENDING';
    return true;
  }) || [];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Bulk Recruitment Eligibility Scanner
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Institutional deterministic criteria verification across student cohort with automated compliance audit
          </p>
        </div>

        {scanResult && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadReport('csv')}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              onClick={() => downloadReport('pdf')}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 text-white rounded-xl text-xs font-semibold transition shadow-sm"
            >
              <FileText className="w-3.5 h-3.5" /> Download PDF Report
            </button>
          </div>
        )}
      </div>

      {/* Control Configuration Panel */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Select Active Recruitment Drive
            </label>
            <select
              value={selectedDriveId}
              onChange={(e) => setSelectedDriveId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none"
            >
              {drives.map(d => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.company?.name || 'Company'} • {d.ctc_lpa} LPA)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Branch Filter
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none"
            >
              <option value="All">All Departments</option>
              <option value="Computer Science and Engineering">CSE</option>
              <option value="Information Technology">IT</option>
              <option value="Electronics and Communication">ECE</option>
              <option value="Electrical and Electronics">EEE</option>
              <option value="Mechanical Engineering">MECH</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleRunScan}
              disabled={scanning || !selectedDriveId}
              className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {scanning ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Scanning Cohort...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Scanner</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results View */}
      {scanResult && (
        <div className="space-y-6">
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-400">Total Scanned</span>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {scanResult.total_scanned}
              </p>
            </div>
            <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/40 shadow-sm">
              <span className="text-xs text-emerald-600 font-medium">Eligible Candidates</span>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {scanResult.eligible_count}
              </p>
            </div>
            <div className="bg-rose-50/50 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-200 dark:border-rose-800/40 shadow-sm">
              <span className="text-xs text-rose-600 font-medium">Ineligible Candidates</span>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                {scanResult.ineligible_count}
              </p>
            </div>
            <div className="bg-brand-50/50 dark:bg-brand-950/20 p-4 rounded-2xl border border-brand-200 dark:border-brand-800/40 shadow-sm">
              <span className="text-xs text-brand-600 font-medium">Eligibility Clearance</span>
              <p className="text-2xl font-bold text-brand-600 mt-1">
                {scanResult.eligibility_rate}%
              </p>
            </div>
          </div>

          {/* Drive & Criteria Information */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">
                Target: {scanResult.drive_title} ({scanResult.company_name})
              </p>
              <p className="text-slate-500 mt-0.5">
                Criteria: Min CGPA {scanResult.criteria?.min_cgpa} • Max Backlogs {scanResult.criteria?.max_backlogs} • Allowed: {scanResult.criteria?.allowed_departments?.join(', ')}
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {['All', 'Eligible', 'Ineligible', 'Pending'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1 rounded-lg font-medium transition text-xs ${
                    statusFilter === tab 
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Student Evaluation Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-medium">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Reg No</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">CGPA</th>
                    <th className="py-3 px-4">Backlogs</th>
                    <th className="py-3 px-4">Compliance Status</th>
                    <th className="py-3 px-4">Audit Reasoning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEvaluations.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">{item.register_no}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{item.department}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{item.cgpa?.toFixed(2)}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{item.backlogs}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          item.is_eligible 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' 
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 space-y-1">
                        {item.failed_criteria && item.failed_criteria.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {item.failed_criteria.map((f, i) => (
                              <span key={i} className="px-2 py-0.5 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 rounded font-medium text-[10px] flex items-center gap-1">
                                <X className="w-2.5 h-2.5" /> {f}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {item.passed_criteria?.slice(0, 2).map((p, i) => (
                              <span key={i} className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded font-medium text-[10px] flex items-center gap-1">
                                <Check className="w-2.5 h-2.5" /> {p}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
