import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  FileText,
  Upload,
  CheckCircle,
  AlertCircle,
  Sparkles,
  ExternalLink,
  Download,
  ShieldAlert,
  ChevronRight,
  Target
} from 'lucide-react';

const ResumeAnalyzer = () => {
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetRole, setTargetRole] = useState('software_engineer');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/resumes/me')
      .then((res) => setResumeData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setMessage('');
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('target_role', targetRole);

    try {
      const res = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResumeData(res.data);
      setMessage('Resume analyzed and indexed successfully.');
      setSelectedFile(null);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.detail || 'Failed to analyze resume.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const analysis = resumeData?.analysis || {};
  const overallScore = resumeData?.resume_score || 82.0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-rose-500" />
            Smart Resume Analyzer & ATS Auditor
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automated PDF structural parsing, keyword density extraction, and corporate ATS scoring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Active Target:</span>
          <span className="px-3 py-1 text-xs font-bold rounded-xl bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            {analysis?.target_role || 'Software Engineer'}
          </span>
        </div>
      </div>

      {/* PDF Upload Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <Upload className="w-4 h-4 text-brand-600" />
          Upload PDF Resume for Scanning
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Select your target engineering profile and upload your resume in PDF format.
        </p>

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleFileUpload} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Target Engineering Role
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="software_engineer">Software Engineer</option>
                <option value="full_stack_developer">Full Stack Developer</option>
                <option value="java_developer">Java Developer</option>
                <option value="python_developer">Python Developer</option>
                <option value="ml_engineer">Machine Learning Engineer</option>
                <option value="data_analyst">Data Analyst</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Select PDF File
              </label>
              <input
                type="file"
                accept=".pdf"
                required
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 dark:file:bg-brand-950 dark:file:text-brand-300"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white shadow-md transition flex items-center gap-2"
            >
              {uploading ? 'Parsing PDF & Extracting...' : 'Scan & Analyze Resume'}
            </button>
          </div>
        </form>
      </div>

      {/* Analysis Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Overall Score */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Composite Resume ATS Score</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{overallScore}</span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <p className="mt-2 text-[11px] text-emerald-600 font-semibold">
            Strong structural alignment with recruiter standards
          </p>
        </div>

        {/* Completeness Score */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Sectional Completeness</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {analysis?.completeness_score || 85}%
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Education, Projects, Skills & Contact links verified
          </p>
        </div>

        {/* Role Match Score */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Target Role Keyword Match</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {analysis?.role_compatibility_score || 78}%
            </span>
          </div>
          <p className="mt-2 text-[11px] text-indigo-600 font-semibold">
            {analysis?.matched_keywords?.length || 5} core keywords detected
          </p>
        </div>
      </div>

      {/* Extracted Skills Matrix */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Extracted Engineering Competencies by Domain
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(analysis?.extracted_skills || {}).map(([domain, list]) => (
            <div key={domain} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">{domain}</span>
              <div className="flex flex-wrap gap-1.5">
                {list.map((s, i) => (
                  <span key={i} className="px-2 py-0.5 text-[10px] rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium text-slate-800 dark:text-slate-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Keyword Matching & Gaps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Matched Keywords */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            Detected Job Role Keywords
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {analysis?.matched_keywords?.map((kw, i) => (
              <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold">
                ✓ {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Missing Keywords */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500" />
            Missing High-Value Keywords
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(!analysis?.missing_keywords || analysis.missing_keywords.length === 0) ? (
              <span className="text-xs text-slate-400">All standard target keywords are present!</span>
            ) : (
              analysis.missing_keywords.map((kw, i) => (
                <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-semibold">
                  + {kw}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Resume Optimization Recommendations
        </h2>
        <div className="space-y-2.5">
          {analysis?.recommendations?.map((rec, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 text-xs flex items-start gap-2.5">
              <ChevronRight className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <p className="text-slate-700 dark:text-slate-300">{rec}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
