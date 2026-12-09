import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Briefcase, Plus, Calendar, DollarSign, Users, CheckCircle2, 
  X, AlertCircle, Eye, ArrowRight, UserCheck, Clock, ChevronRight
} from 'lucide-react';

export default function RecruitmentDrives() {
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    company_id: '',
    title: '',
    job_role: 'Software Development Engineer',
    ctc_lpa: 14.5,
    drive_date: '2026-12-15',
    registration_deadline: '2026-12-10',
    min_cgpa: 7.5,
    max_backlogs: 0,
    departments: ['Computer Science and Engineering', 'Information Technology'],
    rounds: ['Online Assessment', 'Technical Round 1', 'Technical Round 2', 'HR Fitment']
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [drivesRes, compRes] = await Promise.all([
        api.get('/drives'),
        api.get('/companies')
      ]);
      setDrives(drivesRes.data || []);
      setCompanies(compRes.data || []);
      if (compRes.data && compRes.data.length > 0 && !form.company_id) {
        setForm(prev => ({ ...prev, company_id: compRes.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to fetch recruitment drives', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        company_id: form.company_id,
        title: form.title,
        job_role: form.job_role,
        ctc_lpa: parseFloat(form.ctc_lpa),
        drive_date: form.drive_date,
        registration_deadline: form.registration_deadline,
        criteria: {
          min_cgpa: parseFloat(form.min_cgpa),
          max_backlogs: parseInt(form.max_backlogs),
          allowed_departments: form.departments,
          eligible_batches: [2026]
        },
        rounds: form.rounds
      };

      await api.post('/drives', payload);
      setMessage(`Recruitment drive "${form.title}" launched successfully.`);
      setShowCreateModal(false);
      fetchData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error(err);
      alert('Failed to launch drive.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewApplicants = async (drive) => {
    setSelectedDrive(drive);
    try {
      setAppsLoading(true);
      const res = await api.get(`/drives/${drive.id}/applications`);
      setApplications(res.data || []);
    } catch (err) {
      console.error('Failed to load applications', err);
    } finally {
      setAppsLoading(false);
    }
  };

  const handleUpdateApplicationStatus = async (appId, newStatus) => {
    try {
      await api.put(`/drives/applications/${appId}`, { status: newStatus });
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    } catch (err) {
      console.error('Failed to update stage status', err);
      alert('Failed to update application status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Campus Recruitment Drives
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Schedule corporate recruitment pipelines, monitor applicant stages, and issue placement offers
          </p>
        </div>
        <button
          onClick={() => {
            if (companies.length > 0 && !form.company_id) {
              setForm(prev => ({ ...prev, company_id: companies[0].id }));
            }
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Schedule Campus Drive
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-200 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage('')} className="text-emerald-600 hover:text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Drives Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
          <p>Loading recruitment drive pipelines...</p>
        </div>
      ) : drives.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-500">
          <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="font-semibold text-slate-800 dark:text-white">No recruitment drives currently scheduled.</p>
          <p className="text-xs text-slate-400 mt-1">Click "Schedule Campus Drive" above to launch a new round.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {drives.map((d) => (
            <div
              key={d.id}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-brand-500/50 transition space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 font-bold flex items-center justify-center text-base border border-brand-200/50 dark:border-brand-800/40">
                      {d.company?.name?.charAt(0) || 'D'}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                        {d.title}
                      </h3>
                      <p className="text-xs text-slate-500">{d.company?.name} • {d.job_role}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                    d.status === 'Active' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                  }`}>
                    {d.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-1">
                    <span className="text-slate-400">Package (CTC)</span>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      {d.ctc_lpa} LPA
                    </p>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-1">
                    <span className="text-slate-400">Drive Date</span>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">
                      {d.drive_date || 'TBD'}
                    </p>
                  </div>
                </div>

                {/* Criteria overview */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between text-slate-500">
                    <span>Min CGPA:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{d.criteria?.min_cgpa || 7.0}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Backlogs:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Max {d.criteria?.max_backlogs ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Eligible Branches:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{d.criteria?.allowed_departments?.length || 2} Branches</span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  {d.applications_count || 0} Registered
                </span>
                <button
                  onClick={() => handleViewApplicants(d)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition"
                >
                  Manage Funnel <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Drive Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                Schedule Campus Recruitment Drive
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Company *</label>
                <select
                  value={form.company_id}
                  onChange={(e) => setForm({ ...form, company_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                >
                  {companies.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.tier})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Drive Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Google Campus Hiring 2026 - SDE Role"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Job Role</label>
                  <input
                    type="text"
                    value={form.job_role}
                    onChange={(e) => setForm({ ...form, job_role: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">CTC (LPA)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={form.ctc_lpa}
                    onChange={(e) => setForm({ ...form, ctc_lpa: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Drive Date</label>
                  <input
                    type="date"
                    value={form.drive_date}
                    onChange={(e) => setForm({ ...form, drive_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Deadline</label>
                  <input
                    type="date"
                    value={form.registration_deadline}
                    onChange={(e) => setForm({ ...form, registration_deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Min CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.min_cgpa}
                    onChange={(e) => setForm({ ...form, min_cgpa: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Max Backlogs</label>
                  <input
                    type="number"
                    value={form.max_backlogs}
                    onChange={(e) => setForm({ ...form, max_backlogs: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-sm transition"
                >
                  {submitting ? 'Creating...' : 'Launch Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View & Manage Applicants Drawer / Modal */}
      {selectedDrive && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  Applicants Funnel: {selectedDrive.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedDrive.company?.name} • {selectedDrive.job_role} • {selectedDrive.ctc_lpa} LPA
                </p>
              </div>
              <button onClick={() => setSelectedDrive(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {appsLoading ? (
              <div className="p-8 text-center text-slate-500">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-4 border-brand-500 border-t-transparent mb-2" />
                <p className="text-xs">Loading candidate applications...</p>
              </div>
            ) : applications.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <AlertCircle className="w-8 h-8 mx-auto text-slate-400" />
                <p className="text-sm font-medium">No student applications submitted yet for this drive.</p>
                <p className="text-xs">Eligible candidates can apply directly from the Student Eligibility Scanner.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-medium">
                    <tr>
                      <th className="py-2.5 px-3">Student</th>
                      <th className="py-2.5 px-3">Reg No</th>
                      <th className="py-2.5 px-3">Department</th>
                      <th className="py-2.5 px-3">CGPA</th>
                      <th className="py-2.5 px-3">Current Funnel Stage</th>
                      <th className="py-2.5 px-3 text-right">Update Stage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {applications.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                          {app.student?.name || 'Registered Candidate'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-500">{app.student?.register_no}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{app.student?.department}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{app.student?.cgpa?.toFixed(2)}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            app.status === 'Offered' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' :
                            app.status === 'Selected' ? 'bg-green-100 text-green-800' :
                            app.status === 'Interviewed' ? 'bg-purple-100 text-purple-800' :
                            app.status === 'Shortlisted' ? 'bg-blue-100 text-blue-800' :
                            app.status === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <select
                            value={app.status}
                            onChange={(e) => handleUpdateApplicationStatus(app.id, e.target.value)}
                            className="px-2 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-200 outline-none"
                          >
                            <option value="Applied">Applied</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Interviewed">Interviewed</option>
                            <option value="Selected">Selected</option>
                            <option value="Offered">Offered</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setSelectedDrive(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
              >
                Close Funnel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
