import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [selectedRole, setSelectedRole] = useState('student');
  const [email, setEmail] = useState('student@placementiq.edu');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    if (role === 'student') {
      setEmail('student@placementiq.edu');
      setPassword('password123');
    } else if (role === 'officer') {
      setEmail('officer@placementiq.edu');
      setPassword('password123');
    } else if (role === 'admin') {
      setEmail('admin@placementiq.edu');
      setPassword('password123');
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(email, password);
      if (user.role === 'officer') navigate('/officer');
      else if (user.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white font-black text-xl shadow-lg shadow-brand-500/30 mb-3">
            IQ
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Sign in to Placement<span className="text-brand-400">IQ</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Intelligent Campus Placement & Skill Analytics Platform
          </p>
        </div>

        {/* Card */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur">
          {/* Role Tabs */}
          <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => handleRoleSelect('student')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                selectedRole === 'student'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('officer')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                selectedRole === 'officer'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Officer
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('admin')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                selectedRole === 'admin'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Admin
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Institutional Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 transition"
                  placeholder="name@placementiq.edu"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 text-xs font-semibold rounded-xl text-white bg-brand-600 hover:bg-brand-500 disabled:opacity-50 transition shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In to Workspace'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Info */}
          <div className="mt-6 pt-4 border-t border-slate-800/80 text-left">
            <span className="text-[11px] font-semibold text-slate-400 block mb-1">
              Active Demo Credential:
            </span>
            <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] font-mono text-slate-300 flex items-center justify-between">
              <span>{email}</span>
              <span className="text-slate-500">pwd: password123</span>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Engineering Student?{' '}
          <Link to="/register" className="text-brand-400 hover:underline font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
