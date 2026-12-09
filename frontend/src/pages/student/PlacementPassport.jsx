import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Award,
  Download,
  ShieldCheck,
  CheckCircle,
  FileText,
  User,
  GraduationCap,
  Briefcase,
  FolderGit2,
  ExternalLink,
  Sparkles
} from 'lucide-react';

const PlacementPassport = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.get('/students/me')
      .then((res) => setProfile(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPDF = async () => {
    if (!profile) return;
    setDownloading(true);
    try {
      const response = await api.get(`/reports/passport/${profile.id || profile._id}`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `PlacementPassport_${profile.register_no}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("PDF download failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            Student Placement Passport
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Official institutional digital credentials, verified technical competencies, and audit verification record.
          </p>
        </div>
        <button
          onClick={handleDownloadPDF}
          disabled={downloading}
          className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white shadow-md shadow-purple-600/30 transition flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Compiling Passport PDF...' : 'Download Official Passport PDF'}
        </button>
      </div>

      {/* Digital Passport Card / Certificate Style */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-500/40 p-6 sm:p-8 text-white shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-800/60">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-purple-500 text-white font-black text-xl shadow-lg">
              IQ
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-widest text-brand-300 uppercase block">
                Engineering Directorate Official Document
              </span>
              <h2 className="text-lg font-black tracking-tight text-white">Digital Placement Passport</h2>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-600 text-emerald-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Verified & Cryptographically Signed
          </div>
        </div>

        {/* Identity Grid */}
        <div className="py-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Candidate Name</span>
            <span className="text-sm font-bold text-white mt-0.5 block">{profile?.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Register Number</span>
            <span className="text-sm font-mono font-bold text-white mt-0.5 block">{profile?.register_no}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Department</span>
            <span className="text-sm font-bold text-white mt-0.5 block truncate">{profile?.department}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Academic CGPA</span>
            <span className="text-sm font-bold text-emerald-300 mt-0.5 block">{profile?.cgpa} / 10.0</span>
          </div>
        </div>

        {/* Verified Sections List */}
        <div className="pt-4 border-t border-indigo-800/60 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-300 block mb-2">
              Verified Technical Competencies
            </span>
            <div className="flex flex-wrap gap-2">
              {profile?.technical_skills?.map((skill, i) => (
                <span key={i} className="px-2.5 py-1 rounded-lg bg-indigo-900/60 border border-indigo-700/60 text-xs font-semibold text-indigo-200 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-300 block mb-1">
                Verified Projects ({profile?.projects?.length || 0})
              </span>
              <ul className="text-xs text-slate-300 space-y-1">
                {profile?.projects?.map((p, i) => (
                  <li key={i}>• {p.title} ({p.tech_stack?.join(', ')})</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-300 block mb-1">
                Verified Certifications ({profile?.certifications?.length || 0})
              </span>
              <ul className="text-xs text-slate-300 space-y-1">
                {profile?.certifications?.map((c, i) => (
                  <li key={i}>• {c.title} — {c.issuing_org}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Passport Footer */}
        <div className="mt-8 pt-4 border-t border-indigo-800/40 flex items-center justify-between text-[10px] text-slate-400">
          <span>PlacementIQ Institutional ID: PL-IQ-{profile?.register_no}</span>
          <span>Verified by Campus Placement Cell Directorate</span>
        </div>
      </div>
    </div>
  );
};

export default PlacementPassport;
