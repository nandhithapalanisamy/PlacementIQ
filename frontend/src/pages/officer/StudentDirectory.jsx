import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Search, Filter, CheckCircle2, XCircle, Download, Eye, Award, 
  ExternalLink, UserCheck, AlertCircle, BookOpen, ChevronRight, X
} from 'lucide-react';

export default function StudentDirectory() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [minCgpa, setMinCgpa] = useState('');
  const [maxBacklogs, setMaxBacklogs] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (department !== 'All') params.department = department;
      if (minCgpa) params.min_cgpa = parseFloat(minCgpa);
      if (maxBacklogs !== '') params.max_backlogs = parseInt(maxBacklogs);

      const res = await api.get('/students', { params });
      setStudents(res.data.students || []);
    } catch (err) {
      console.error('Failed to fetch students', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [department]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents();
  };

  const handleVerifyStudent = async (studentId) => {
    try {
      setActionLoading(true);
      await api.post(`/students/${studentId}/verify`);
      setMessage('Student profile successfully verified by Placement Cell.');
      // Refresh list and selected student
      fetchStudents();
      if (selectedStudent && selectedStudent.id === studentId) {
        setSelectedStudent(prev => ({ ...prev, is_verified: true }));
      }
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error(err);
      setMessage('Failed to verify student.');
    } finally {
      setActionLoading(false);
    }
  };

  const downloadCohortCSV = async () => {
    try {
      const res = await api.get('/reports/placement?format=csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'placement_cohort_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('CSV download error', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Authorized Student Directory
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Institutional registry, academic records, and profile verification center
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={downloadCohortCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium rounded-xl transition shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export Cohort CSV
          </button>
        </div>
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

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, reg no, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
            >
              <option value="All">All Departments</option>
              <option value="Computer Science and Engineering">CSE</option>
              <option value="Information Technology">IT</option>
              <option value="Electronics and Communication">ECE</option>
              <option value="Electrical and Electronics">EEE</option>
              <option value="Mechanical Engineering">MECH</option>
            </select>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              placeholder="Min CGPA"
              value={minCgpa}
              onChange={(e) => setMinCgpa(e.target.value)}
              className="w-1/2 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
            />
            <input
              type="number"
              placeholder="Max Backlogs"
              value={maxBacklogs}
              onChange={(e) => setMaxBacklogs(e.target.value)}
              className="w-1/2 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="w-full py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-xl transition shadow-sm"
            >
              Apply Filter
            </button>
            {(search || department !== 'All' || minCgpa || maxBacklogs) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDepartment('All');
                  setMinCgpa('');
                  setMaxBacklogs('');
                  fetchStudents();
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded-xl"
              >
                Reset
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Students Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Matching Candidates ({students.length})
          </p>
          <span className="text-xs text-slate-500">Sorted by CGPA descending</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
            <p>Loading candidate directory...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-medium text-slate-700 dark:text-slate-300">No candidates match current criteria.</p>
            <p className="text-xs text-slate-400">Try broadening your search or resetting the filter parameters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs uppercase font-medium">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Register No</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">CGPA</th>
                  <th className="py-3 px-4">Backlogs</th>
                  <th className="py-3 px-4">Readiness / Status</th>
                  <th className="py-3 px-4">Profile</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 font-semibold flex items-center justify-center text-xs">
                          {st.name?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                            {st.name}
                            {st.is_verified && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 inline" title="Verified by Cell" />
                            )}
                          </p>
                          <p className="text-xs text-slate-500">{st.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {st.register_no}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs">
                      {st.department}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      <span className={st.cgpa >= 8.5 ? 'text-emerald-600 font-bold' : st.cgpa >= 7.0 ? 'text-blue-600' : 'text-amber-600'}>
                        {st.cgpa?.toFixed(2) || '0.00'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {st.backlogs === 0 ? (
                        <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs rounded-full font-medium">
                          0 Clean
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 text-xs rounded-full font-medium">
                          {st.backlogs} Active
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {st.is_placed ? (
                        <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-xs font-semibold rounded-lg">
                          Placed
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-lg">
                          Seeking
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="w-24 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-brand-500 h-1.5 rounded-full" 
                          style={{ width: `${st.profile_completion || 70}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {st.profile_completion || 70}% complete
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedStudent(st)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg transition"
                          title="View Intelligence Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!st.is_verified && (
                          <button
                            onClick={() => handleVerifyStudent(st.id)}
                            disabled={actionLoading}
                            className="p-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-emerald-600 rounded-lg transition"
                            title="Verify Placement Cell Clearance"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white font-bold flex items-center justify-center text-lg shadow-md shadow-brand-500/20">
                  {selectedStudent.name?.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {selectedStudent.name}
                    {selectedStudent.is_verified && (
                      <span className="text-xs px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 rounded-full font-medium">
                        Verified
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedStudent.register_no} • {selectedStudent.department} • Batch {selectedStudent.graduation_year}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-center">
                <span className="text-xs text-slate-500">CGPA</span>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{selectedStudent.cgpa?.toFixed(2)}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-center">
                <span className="text-xs text-slate-500">Active Backlogs</span>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{selectedStudent.backlogs}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-center">
                <span className="text-xs text-slate-500">Coding Score</span>
                <p className="text-lg font-bold text-brand-600">{selectedStudent.coding_score || 70}/100</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-center">
                <span className="text-xs text-slate-500">Aptitude Score</span>
                <p className="text-lg font-bold text-emerald-600">{selectedStudent.aptitude_score || 72}/100</p>
              </div>
            </div>

            {/* Skills & Languages */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Technical Proficiencies</h4>
              <div className="flex flex-wrap gap-1.5">
                {(selectedStudent.programming_languages || ['Python', 'Java', 'SQL']).map((lang, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-medium rounded-lg">
                    {lang}
                  </span>
                ))}
                {(selectedStudent.technical_skills || ['Data Structures', 'FastAPI', 'React', 'MongoDB']).map((sk, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-lg">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Projects & Portfolio */}
            {selectedStudent.projects && selectedStudent.projects.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Projects ({selectedStudent.projects.length})</h4>
                <div className="space-y-2">
                  {selectedStudent.projects.map((proj, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{proj.title}</span>
                        {proj.tech_stack && (
                          <span className="text-[11px] text-slate-500">{proj.tech_stack.join(', ')}</span>
                        )}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                {!selectedStudent.is_verified ? (
                  <button
                    onClick={() => handleVerifyStudent(selectedStudent.id)}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition"
                  >
                    <UserCheck className="w-4 h-4" />
                    Verify Clearance
                  </button>
                ) : (
                  <span className="text-xs text-emerald-600 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Verified Academic Credentials
                  </span>
                )}
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-xl"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
