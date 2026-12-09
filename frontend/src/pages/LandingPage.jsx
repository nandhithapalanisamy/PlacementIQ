import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  TrendingUp,
  Fingerprint,
  ShieldCheck,
  Building2,
  FileText,
  Mic,
  ArrowRight,
  GraduationCap,
  Briefcase,
  Sliders,
  CheckCircle2,
  BarChart3
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleQuickLogin = async (email, password) => {
    try {
      const user = await login(email, password);
      if (user.role === 'officer') navigate('/officer');
      else if (user.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      console.error("Quick login error:", err);
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white">
      {/* Top Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 backdrop-blur sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-violet-500 text-white font-extrabold shadow-lg shadow-brand-500/25">
            IQ
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Placement<span className="text-brand-400">IQ</span>
          </span>
          <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-brand-950 border border-brand-800/80 text-brand-300">
            Enterprise Campus Edition
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/register')}
            className="px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-lg shadow-md shadow-brand-600/30 transition"
          >
            Student Register
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 pt-16 pb-20 max-w-6xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-950/80 border border-brand-800/60 text-brand-300 text-xs font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          Intelligent Decision-Support & Placement Intelligence Platform
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
          Campus Placement & Skill Analytics, <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
            Powered by Machine Learning
          </span>
        </h1>
        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-3xl mx-auto leading-relaxed">
          PlacementIQ bridges engineering students, placement officers, and institutional leaders.
          Evaluate student readiness, estimate placement probabilities with calibrated ML models,
          run multi-company eligibility scans, and unlock actionable preparation roadmaps.
        </p>

        {/* 1-Click Demo Login Panel */}
        <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-2xl max-w-4xl mx-auto">
          <div className="text-left mb-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Instant Role-Based Access Demo
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Test drive PlacementIQ immediately with pre-configured verified accounts for all three institutional user roles:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Student Card */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/60 transition group flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                    STUDENT
                  </span>
                  <GraduationCap className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="text-sm font-bold text-white">Alexander Chen</h3>
                <p className="text-xs text-slate-400 mt-0.5">student@placementiq.edu</p>
                <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                  <div>• Skill DNA Radar Chart</div>
                  <div>• ML Placement Probability</div>
                  <div>• Resume Analyzer & Mock Prep</div>
                </div>
              </div>
              <button
                onClick={() => handleQuickLogin('student@placementiq.edu', 'password123')}
                className="mt-4 w-full py-2 px-3 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-1.5 transition"
              >
                Launch Student Portal <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Officer Card */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/60 transition group flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-950 text-indigo-400 border border-indigo-800/60">
                    PLACEMENT OFFICER
                  </span>
                  <Briefcase className="w-4 h-4 text-indigo-400" />
                </div>
                <h3 className="text-sm font-bold text-white">Dr. Rajesh Kumar</h3>
                <p className="text-xs text-slate-400 mt-0.5">officer@placementiq.edu</p>
                <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                  <div>• Bulk Eligibility Scanner</div>
                  <div>• Recruitment Funnel Analytics</div>
                  <div>• Placement Forecasting & Reports</div>
                </div>
              </div>
              <button
                onClick={() => handleQuickLogin('officer@placementiq.edu', 'password123')}
                className="mt-4 w-full py-2 px-3 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5 transition"
              >
                Launch Officer Portal <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Admin Card */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/60 transition group flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-950 text-purple-400 border border-purple-800/60">
                    ADMINISTRATOR
                  </span>
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                </div>
                <h3 className="text-sm font-bold text-white">System Admin</h3>
                <p className="text-xs text-slate-400 mt-0.5">admin@placementiq.edu</p>
                <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                  <div>• User Roles & Permissions</div>
                  <div>• Departments & Batches</div>
                  <div>• Security Audit Logging</div>
                </div>
              </div>
              <button
                onClick={() => handleQuickLogin('admin@placementiq.edu', 'password123')}
                className="mt-4 w-full py-2 px-3 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center gap-1.5 transition"
              >
                Launch Admin Console <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="px-6 py-16 bg-slate-950/40 border-t border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              End-to-End Campus Placement Intelligence
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-xl mx-auto">
              Not a simple record manager. PlacementIQ is a modern data science platform engineered for technical universities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-9 h-9 rounded-lg bg-brand-900/60 text-brand-400 flex items-center justify-center mb-3">
                <Fingerprint className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Skill DNA Fingerprint</h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Unique multi-axial radar fingerprint across 10 engineering competencies including Programming, DSA, OS, DBMS, Web, and ML.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-9 h-9 rounded-lg bg-emerald-900/60 text-emerald-400 flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Calibrated ML Prediction</h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Supervised classification model comparing Logistic Regression, Random Forest, and XGBoost with SHAP-style explainability.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-9 h-9 rounded-lg bg-indigo-900/60 text-indigo-400 flex items-center justify-center mb-3">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Multi-Company Eligibility Scanner</h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Deterministic rule engine scanning CGPA, backlogs, department, and attendance against corporate drive cutoffs with clear reasons.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-9 h-9 rounded-lg bg-amber-900/60 text-amber-400 flex items-center justify-center mb-3">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">What-If Career Simulator</h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Simulate hypothetical gains in CGPA, coding, DSA, and internships to visualize side-by-side readiness and role match changes.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-9 h-9 rounded-lg bg-rose-900/60 text-rose-400 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Smart PDF Resume Analyzer</h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Automated parsing of uploaded PDF resumes, extracting technical skills, quantifying completeness, and checking keyword density.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-9 h-9 rounded-lg bg-violet-900/60 text-violet-400 flex items-center justify-center mb-3">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Recruitment Funnel & Forecasting</h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Complete conversion tracking from Registered through Selected, with multi-year trend forecasting and data sufficiency warnings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 px-6 border-t border-slate-800 bg-slate-950 text-center text-xs text-slate-500">
        PlacementIQ – Student Placement and Skill Analytics Platform • Developed for Engineering Colleges
      </footer>
    </div>
  );
};

export default LandingPage;
