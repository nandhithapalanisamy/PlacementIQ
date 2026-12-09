import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Briefcase, CheckCircle2, ChevronRight, Award, Compass, 
  Layers, Target, BookOpen, Search, ArrowRight 
} from 'lucide-react';
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip 
} from 'recharts';

export default function RoleMatchingView() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setLoading(true);
        const res = await api.get('/matching/roles');
        setRoles(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedRole(res.data[0]);
        }
      } catch (err) {
        console.error('Failed to load job roles catalog', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const filteredRoles = roles.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) || 
    r.category.toLowerCase().includes(search.toLowerCase())
  );

  const getRadarData = (benchmarks) => {
    if (!benchmarks) return [];
    return Object.entries(benchmarks).map(([key, val]) => ({
      subject: key,
      benchmark: val,
      fullMark: 100
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Institutional Job Role Matching & Competency Standards
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Curated industry competency benchmarks mapped against campus engineering curriculum
        </p>
      </div>

      {/* Main Layout: List & Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Role Directory */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter engineering roles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
            />
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-brand-500 border-t-transparent mb-2" />
              <p>Loading role catalog...</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredRoles.map((r) => {
                const isSelected = selectedRole?.key === r.key;
                return (
                  <button
                    key={r.key}
                    onClick={() => setSelectedRole(r)}
                    className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between ${
                      isSelected 
                        ? 'bg-brand-50 dark:bg-brand-950/40 border-brand-500 dark:border-brand-600 shadow-sm' 
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <p className={`font-semibold text-sm ${isSelected ? 'text-brand-600 dark:text-brand-400' : 'text-slate-900 dark:text-white'}`}>
                        {r.title}
                      </p>
                      <span className="text-[11px] text-slate-400 font-medium">{r.category}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-brand-600' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Selected Role Intelligence Detail */}
        {selectedRole && (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2.5 py-0.5 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-semibold rounded-full">
                    {selectedRole.category}
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                    {selectedRole.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedRole.description}
                  </p>
                </div>
              </div>

              {/* Radar Chart for Benchmarks */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Competency Expectation Profile (Cutoff Standards)
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={getRadarData(selectedRole.benchmarks)}>
                      <PolarGrid stroke="#cbd5e1" strokeOpacity={0.4} />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                      <Radar name="Industry Benchmark" dataKey="benchmark" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.35} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Required Skills Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Required Competencies & Tools
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedRole.required_skills?.map((sk, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium rounded-lg shadow-2xs"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Benchmark Cutoffs Table */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Domain Benchmark Thresholds
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(selectedRole.benchmarks || {}).map(([dim, score], idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                      <span className="text-slate-500 capitalize">{dim}</span>
                      <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{score} / 100</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
