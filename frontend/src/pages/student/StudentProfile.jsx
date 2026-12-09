import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  Award,
  Briefcase,
  FolderGit2,
  CheckCircle,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Save,
  AlertCircle
} from 'lucide-react';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Project form state
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    tech_stack: '',
    github_link: '',
    demo_link: ''
  });

  // Internship form state
  const [showInternModal, setShowInternModal] = useState(false);
  const [internForm, setInternForm] = useState({
    company_name: '',
    role: '',
    duration_months: 3,
    description: ''
  });

  // Certification form state
  const [showCertModal, setShowCertModal] = useState(false);
  const [certForm, setCertForm] = useState({
    title: '',
    issuing_org: '',
    issue_date: '',
    credential_url: ''
  });

  const fetchProfile = async () => {
    try {
      const res = await api.get('/students/me');
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/students/me', {
        name: profile.name,
        phone: profile.phone,
        cgpa: parseFloat(profile.cgpa),
        backlogs: parseInt(profile.backlogs),
        attendance: parseFloat(profile.attendance),
        github_url: profile.github_url,
        portfolio_url: profile.portfolio_url
      });
      setProfile(res.data);
      setMessage('Profile updated successfully.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/students/me/projects', {
        title: projectForm.title,
        description: projectForm.description,
        tech_stack: projectForm.tech_stack.split(',').map((s) => s.trim()),
        github_link: projectForm.github_link,
        demo_link: projectForm.demo_link
      });
      setShowProjectModal(false);
      setProjectForm({ title: '', description: '', tech_stack: '', github_link: '', demo_link: '' });
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (projId) => {
    try {
      await api.delete(`/students/me/projects/${projId}`);
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddInternship = async (e) => {
    e.preventDefault();
    try {
      await api.post('/students/me/internships', internForm);
      setShowInternModal(false);
      setInternForm({ company_name: '', role: '', duration_months: 3, description: '' });
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCertification = async (e) => {
    e.preventDefault();
    try {
      await api.post('/students/me/certifications', certForm);
      setShowCertModal(false);
      setCertForm({ title: '', issuing_org: '', issue_date: '', credential_url: '' });
      fetchProfile();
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

  const completion = profile?.profile_completion || 90;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Student Academic & Professional Profile
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Maintain your academic records, technical portfolio, projects, and certifications.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            {profile?.is_verified ? 'Verified by Placement Cell' : 'Pending Verification'}
          </div>
        </div>
      </div>

      {/* Completion Meter */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-slate-700 dark:text-slate-300">Profile Completeness</span>
          <span className="text-brand-600 dark:text-brand-400">{completion}%</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-indigo-500 transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Basic & Academic Information Form */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          Core Academic & Personal Details
        </h2>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={profile.name || ''}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Register Number (Immutable)
              </label>
              <input
                type="text"
                disabled
                value={profile.register_no || ''}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Institutional Email
              </label>
              <input
                type="email"
                disabled
                value={profile.email || ''}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                CGPA (0.0 - 10.0)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={profile.cgpa || ''}
                onChange={(e) => setProfile({ ...profile, cgpa: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Active Backlogs
              </label>
              <input
                type="number"
                min="0"
                value={profile.backlogs ?? 0}
                onChange={(e) => setProfile({ ...profile, backlogs: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Attendance %
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={profile.attendance || ''}
                onChange={(e) => setProfile({ ...profile, attendance: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={profile.phone || ''}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                GitHub Profile URL
              </label>
              <input
                type="url"
                value={profile.github_url || ''}
                onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                placeholder="https://github.com/username"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Portfolio / LinkedIn URL
              </label>
              <input
                type="url"
                value={profile.portfolio_url || ''}
                onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                placeholder="https://myportfolio.dev"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-md shadow-brand-600/30 transition flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Projects Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              Technical Projects Portfolio
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Verified projects are indexed into your Placement Passport and Resume Analyzer.
            </p>
          </div>
          <button
            onClick={() => setShowProjectModal(true)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-300 dark:hover:bg-brand-900 flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Project
          </button>
        </div>

        <div className="space-y-3">
          {(!profile?.projects || profile.projects.length === 0) ? (
            <p className="text-xs text-slate-400 py-4 text-center">No projects listed yet. Click 'Add Project' to showcase your software work.</p>
          ) : (
            profile.projects.map((p, idx) => (
              <div key={p.id || idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 flex items-start justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">{p.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{p.description}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {p.tech_stack?.map((t, i) => (
                      <span key={i} className="px-2 py-0.5 text-[10px] rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                        {t}
                      </span>
                    ))}
                  </div>
                  {p.github_link && (
                    <a
                      href={p.github_link}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      Repository Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteProject(p.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition"
                  title="Remove Project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Internships & Certifications Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Internships */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Industry Internships
              </h2>
              <button
                onClick={() => setShowInternModal(true)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="space-y-3">
              {(!profile?.internships || profile.internships.length === 0) ? (
                <p className="text-xs text-slate-400 py-4 text-center">No internships recorded yet.</p>
              ) : (
                profile.internships.map((inItem, idx) => (
                  <div key={inItem.id || idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{inItem.role}</h3>
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">{inItem.duration_months} Months</span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{inItem.company_name}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{inItem.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Certifications */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Verified Certifications
              </h2>
              <button
                onClick={() => setShowCertModal(true)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 dark:bg-purple-950 dark:text-purple-300 flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="space-y-3">
              {(!profile?.certifications || profile.certifications.length === 0) ? (
                <p className="text-xs text-slate-400 py-4 text-center">No certifications recorded yet.</p>
              ) : (
                profile.certifications.map((cItem, idx) => (
                  <div key={cItem.id || idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{cItem.title}</h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{cItem.issuing_org} • {cItem.issue_date}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Add Capstone Project</h3>
            <form onSubmit={handleAddProject} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Project Title</label>
                <input
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="e.g. Distributed Job Queue"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="Briefly state technical architecture and metrics."
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Tech Stack (Comma Separated)</label>
                <input
                  type="text"
                  required
                  value={projectForm.tech_stack}
                  onChange={(e) => setProjectForm({ ...projectForm, tech_stack: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="React, FastAPI, Docker, PostgreSQL"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">GitHub Link</label>
                <input
                  type="url"
                  value={projectForm.github_link}
                  onChange={(e) => setProjectForm({ ...projectForm, github_link: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="https://github.com/..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-500 shadow-md"
                >
                  Add Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Internship Modal */}
      {showInternModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Add Industry Internship</h3>
            <form onSubmit={handleAddInternship} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={internForm.company_name}
                  onChange={(e) => setInternForm({ ...internForm, company_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="e.g. Cisco Systems"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Role Title</label>
                <input
                  type="text"
                  required
                  value={internForm.role}
                  onChange={(e) => setInternForm({ ...internForm, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="e.g. Software Engineering Intern"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Duration (Months)</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={internForm.duration_months}
                  onChange={(e) => setInternForm({ ...internForm, duration_months: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={internForm.description}
                  onChange={(e) => setInternForm({ ...internForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="Key responsibilities and engineering impact."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInternModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-500 shadow-md"
                >
                  Save Internship
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Certification Modal */}
      {showCertModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Add Technical Certification</h3>
            <form onSubmit={handleAddCertification} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Certificate Title</label>
                <input
                  type="text"
                  required
                  value={certForm.title}
                  onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="e.g. AWS Certified Developer"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Issuing Organization</label>
                <input
                  type="text"
                  required
                  value={certForm.issuing_org}
                  onChange={(e) => setCertForm({ ...certForm, issuing_org: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  placeholder="e.g. Amazon Web Services"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Issue Date</label>
                <input
                  type="date"
                  required
                  value={certForm.issue_date}
                  onChange={(e) => setCertForm({ ...certForm, issue_date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCertModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-500 shadow-md"
                >
                  Save Certification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProfile;
