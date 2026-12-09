import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  FileText, Download, CheckCircle2, ShieldCheck, 
  Calendar, Building2, Users, AlertCircle, FileSpreadsheet 
} from 'lucide-react';

export default function ReportsView() {
  const [drives, setDrives] = useState([]);
  const [selectedDriveId, setSelectedDriveId] = useState('');
  const [downloading, setDownloading] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchDrives = async () => {
      try {
        const res = await api.get('/drives');
        setDrives(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedDriveId(res.data[0].id);
        }
      } catch (err) {
        console.error('Failed to load drives', err);
      }
    };
    fetchDrives();
  }, []);

  const handleDownload = async (url, filename, typeKey) => {
    try {
      setDownloading(typeKey);
      const res = await api.get(url, { responseType: 'blob' });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setMessage(`Successfully downloaded ${filename}`);
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error('Download error', err);
      alert('Failed to generate and download report.');
    } finally {
      setDownloading('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Institutional Placement Report Generator
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Generate audit-compliant PDF summaries, statistical accreditation digests, and spreadsheet cohorts
        </p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Report Card 1: Cohort Placement Summary */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg">
              Campus Placement Cohort Summary
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Complete student registry containing verified CGPA, active backlog status, coding and aptitude assessment scores, and final corporate placement outcomes. Suitable for institutional audits and NBA/NAAC compliance.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <button
              onClick={() => handleDownload('/reports/placement?format=csv', 'placement_cohort_report.csv', 'cohort-csv')}
              disabled={downloading === 'cohort-csv'}
              className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              {downloading === 'cohort-csv' ? 'Exporting...' : 'Export CSV'}
            </button>
            <button
              onClick={() => handleDownload('/reports/placement?format=pdf', 'placement_cohort_report.pdf', 'cohort-pdf')}
              disabled={downloading === 'cohort-pdf'}
              className="flex-1 py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl transition shadow-sm flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              {downloading === 'cohort-pdf' ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </div>

        {/* Report Card 2: Drive Eligibility & Clearance Audit */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg">
              Drive Eligibility & Audit Report
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Verifies cohort eligibility against specific recruiter criteria. Contains detailed line-item reasons for student qualification or disqualification.
            </p>

            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Select Company Drive
              </label>
              <select
                value={selectedDriveId}
                onChange={(e) => setSelectedDriveId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
              >
                {drives.map(d => (
                  <option key={d.id} value={d.id}>{d.title} ({d.ctc_lpa} LPA)</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <button
              onClick={() => handleDownload(`/reports/eligibility/${selectedDriveId}?format=csv`, `drive_eligibility_${selectedDriveId}.csv`, 'drive-csv')}
              disabled={downloading === 'drive-csv' || !selectedDriveId}
              className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              {downloading === 'drive-csv' ? 'Exporting...' : 'Export CSV'}
            </button>
            <button
              onClick={() => handleDownload(`/reports/eligibility/${selectedDriveId}?format=pdf`, `drive_eligibility_${selectedDriveId}.pdf`, 'drive-pdf')}
              disabled={downloading === 'drive-pdf' || !selectedDriveId}
              className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition shadow-sm flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              {downloading === 'drive-pdf' ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
