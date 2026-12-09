import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Building2,
  Search,
  Star,
  ExternalLink,
  MapPin,
  CheckCircle,
  AlertCircle,
  Briefcase,
  Layers,
  ArrowRight
} from 'lucide-react';

const CompanyExplorer = () => {
  const [companies, setCompanies] = useState([]);
  const [dreamCompanies, setDreamCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedTier, setSelectedTier] = useState('All');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'dream'

  const fetchData = async () => {
    try {
      const [cRes, dRes] = await Promise.all([
        api.get('/companies'),
        api.get('/companies/dream/me')
      ]);
      setCompanies(cRes.data);
      setDreamCompanies(dRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleDream = async (companyId) => {
    try {
      await api.post(`/companies/dream/toggle/${companyId}`);
      fetchData();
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

  const isDream = (cid) => dreamCompanies.some((d) => (d.id || d._id) === cid);

  const filteredCompanies = companies.filter((c) => {
    const matchesSearch = c.name?.toLowerCase().includes(search.toLowerCase()) ||
                          c.industry?.toLowerCase().includes(search.toLowerCase());
    const matchesTier = selectedTier === 'All' || c.tier === selectedTier;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Company Directory & Dream Tracker
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Explore corporate campus partners and monitor targeted preparation for your dream employers.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold gap-6">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 transition flex items-center gap-2 ${
            activeTab === 'all'
              ? 'border-b-2 border-brand-600 text-brand-600 dark:text-brand-400 font-bold'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" /> All Recruiting Companies ({companies.length})
        </button>
        <button
          onClick={() => setActiveTab('dream')}
          className={`pb-3 transition flex items-center gap-2 ${
            activeTab === 'dream'
              ? 'border-b-2 border-brand-600 text-brand-600 dark:text-brand-400 font-bold'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> Dream Company Tracker ({dreamCompanies.length})
        </button>
      </div>

      {activeTab === 'all' ? (
        /* All Companies View */
        <div className="space-y-4">
          {/* Search & Tier Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search companies by name or industry..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="flex gap-2">
              {['All', 'Tier 1', 'Tier 2'].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setSelectedTier(tier)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition ${
                    selectedTier === tier
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCompanies.map((c) => {
              const cid = c.id || c._id;
              const starred = isDream(cid);
              return (
                <div key={cid} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between text-left">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {c.tier || 'Tier 1'}
                      </span>
                      <button
                        onClick={() => handleToggleDream(cid)}
                        className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title={starred ? 'Remove from Dream Companies' : 'Add to Dream Companies'}
                      >
                        <Star className={`w-4 h-4 ${starred ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                      </button>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{c.name}</h3>
                    <p className="text-[11px] text-brand-600 dark:text-brand-400 font-medium">{c.industry}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{c.description}</p>

                    <div className="mt-3 flex flex-wrap gap-1">
                      {c.required_skills?.slice(0, 4).map((s, i) => (
                        <span key={i} className="px-1.5 py-0.5 text-[10px] rounded bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {c.locations?.join(', ') || 'India'}
                    </span>
                    {c.website && (
                      <a
                        href={c.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5 font-semibold"
                      >
                        Careers <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Dream Company Tracker View */
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
            <strong>Targeted Readiness Tracker:</strong> Showing skill gap alignment and preparation progress for your chosen dream employers.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dreamCompanies.map((dc, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-left">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{dc.name}</h3>
                    <p className="text-xs text-slate-500">{dc.industry} • {dc.tier}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-black text-brand-600 dark:text-brand-400">{dc.preparation_progress}%</span>
                    <span className="block text-[10px] text-slate-400 uppercase font-semibold">Prep Index</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-600 to-indigo-500"
                    style={{ width: `${dc.preparation_progress}%` }}
                  />
                </div>

                {/* Matched vs Missing */}
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 block mb-1">
                      Matched Skills ({dc.matched_skills?.length || 0}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {dc.matched_skills?.map((s, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-100 text-[10px] font-medium">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-rose-600 dark:text-rose-400 block mb-1">
                      Priority Skills Needed ({dc.missing_skills?.length || 0}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {dc.missing_skills?.map((s, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-100 text-[10px] font-medium">
                          + {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyExplorer;
