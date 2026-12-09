import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Building2, Plus, Search, Globe, Award, DollarSign, BookOpen, Edit2, CheckCircle2, X, AlertCircle 
} from 'lucide-react';

export default function CompanyManagement() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    name: '',
    industry: 'Software & Technology',
    website: '',
    tier: 'Tier 1 Product',
    min_cgpa: 7.5,
    max_backlogs: 0,
    package_range: '12 - 24 LPA',
    required_skills: 'Python, DSA, System Design, SQL',
    description: ''
  });

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (tierFilter !== 'All') params.tier = tierFilter;
      const res = await api.get('/companies', { params });
      setCompanies(res.data || []);
    } catch (err) {
      console.error('Failed to fetch companies', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [tierFilter]);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setEditingId(null);
    setForm({
      name: '',
      industry: 'Software & Technology',
      website: '',
      tier: 'Tier 1 Product',
      min_cgpa: 7.5,
      max_backlogs: 0,
      package_range: '12 - 24 LPA',
      required_skills: 'Python, DSA, System Design, SQL',
      description: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (comp) => {
    setIsEditing(true);
    setEditingId(comp.id);
    setForm({
      name: comp.name || '',
      industry: comp.industry || 'Software & Technology',
      website: comp.website || '',
      tier: comp.tier || 'Tier 1 Product',
      min_cgpa: comp.min_cgpa || 7.5,
      max_backlogs: comp.max_backlogs !== undefined ? comp.max_backlogs : 0,
      package_range: comp.package_range || '',
      required_skills: Array.isArray(comp.required_skills) ? comp.required_skills.join(', ') : '',
      description: comp.description || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        name: form.name,
        industry: form.industry,
        website: form.website,
        tier: form.tier,
        min_cgpa: parseFloat(form.min_cgpa),
        max_backlogs: parseInt(form.max_backlogs),
        package_range: form.package_range,
        required_skills: form.required_skills.split(',').map(s => s.trim()).filter(Boolean),
        description: form.description
      };

      if (isEditing) {
        await api.put(`/companies/${editingId}`, payload);
        setMessage(`Company "${form.name}" updated successfully.`);
      } else {
        await api.post('/companies', payload);
        setMessage(`Company "${form.name}" added to placement registry.`);
      }

      setShowModal(false);
      fetchCompanies();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error(err);
      alert('Failed to save company profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Corporate Partner & Recruiter Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Maintain campus recruitment relationships, eligibility criteria, and hiring tiers
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Partner Company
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

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search company by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchCompanies()}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
          />
        </div>
        <select
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value)}
          className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-700 dark:text-slate-300 outline-none"
        >
          <option value="All">All Tiers</option>
          <option value="Tier 1 Product">Tier 1 Product</option>
          <option value="Tier 2 Service">Tier 2 Service</option>
          <option value="Tier 3 Consulting">Tier 3 Consulting</option>
        </select>
        <button
          onClick={fetchCompanies}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium transition"
        >
          Search
        </button>
      </div>

      {/* Company Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-3" />
          <p>Loading corporate recruiters...</p>
        </div>
      ) : companies.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-500">
          <Building2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="font-semibold text-slate-800 dark:text-white">No corporate partners found.</p>
          <p className="text-xs text-slate-400 mt-1">Try resetting filters or register a new company.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((c) => (
            <div
              key={c.id}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-brand-500/50 transition space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-brand-600 font-bold flex items-center justify-center text-base border border-slate-200 dark:border-slate-700">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                        {c.name}
                      </h3>
                      <p className="text-xs text-slate-400">{c.industry}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenEdit(c)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition"
                    title="Edit Company Profile"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                    c.tier?.includes('Tier 1') ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' :
                    c.tier?.includes('Tier 2') ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' :
                    'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}>
                    {c.tier || 'Tier 1'}
                  </span>
                  {c.package_range && (
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                      <DollarSign className="w-3 h-3" />
                      {c.package_range}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {c.description || 'Global technology leader hiring engineering graduates for high-impact software roles.'}
                </p>

                {/* Eligibility requirements */}
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between text-slate-500">
                    <span>Min CGPA:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{c.min_cgpa?.toFixed(2) || '7.00'}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Backlogs Permitted:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{c.max_backlogs ?? 0}</span>
                  </div>
                </div>

                {/* Skills tags */}
                {c.required_skills && c.required_skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {c.required_skills.slice(0, 4).map((sk, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[11px] rounded-md">
                        {sk}
                      </span>
                    ))}
                    {c.required_skills.length > 4 && (
                      <span className="text-[10px] text-slate-400 self-center">+{c.required_skills.length - 4} more</span>
                    )}
                  </div>
                )}
              </div>

              {c.website && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1 font-medium"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Visit Corporate Careers
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                {isEditing ? 'Edit Corporate Partner' : 'Register Corporate Recruiter'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Cisco Systems"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Industry</label>
                  <input
                    type="text"
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Tier</label>
                  <select
                    value={form.tier}
                    onChange={(e) => setForm({ ...form, tier: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  >
                    <option value="Tier 1 Product">Tier 1 Product</option>
                    <option value="Tier 2 Service">Tier 2 Service</option>
                    <option value="Tier 3 Consulting">Tier 3 Consulting</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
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
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Package Range</label>
                  <input
                    type="text"
                    value={form.package_range}
                    onChange={(e) => setForm({ ...form, package_range: e.target.value })}
                    placeholder="e.g. 15-20 LPA"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Required Skills (comma separated)</label>
                <input
                  type="text"
                  value={form.required_skills}
                  onChange={(e) => setForm({ ...form, required_skills: e.target.value })}
                  placeholder="Python, Java, DSA, React, AWS"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Careers / Website URL</label>
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://company.com/careers"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Company Overview</label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Provide context on hiring expectations..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-sm transition"
                >
                  {submitting ? 'Saving...' : isEditing ? 'Update Company' : 'Save Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
