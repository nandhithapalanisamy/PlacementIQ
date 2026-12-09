import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { sql as sqlLang } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  Code2,
  CheckCircle2,
  Circle,
  Clock,
  Play,
  Send,
  RotateCcw,
  Search,
  Database,
  BarChart3,
  ListChecks,
  ArrowLeft,
  AlertTriangle,
  XCircle,
  Terminal,
  Table as TableIcon,
  Award,
  History
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

const DIFF_BADGE = {
  Easy: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  Medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  Hard: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
};

const STATUS_BADGE = {
  Accepted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  'Wrong Answer': 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
  'Time Limit Exceeded': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  'Compilation Error': 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
  'Runtime Error': 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
};

const CodingAnalytics = () => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('arena'); // 'arena' | 'analytics' | 'history'
  const [categories, setCategories] = useState({ tracks: {} });
  const [problems, setProblems] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Filters
  const [trackFilter, setTrackFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Problem IDE state
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [problemTab, setProblemTab] = useState('description'); // 'description' | 'submissions'
  const [language, setLanguage] = useState('python');
  const [codeByLang, setCodeByLang] = useState({});
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [execResult, setExecResult] = useState(null);
  const [activeCaseTab, setActiveCaseTab] = useState(0);

  const loadWorkspaceData = async () => {
    try {
      setLoadError('');
      const [catRes, probRes, anaRes, subRes] = await Promise.all([
        api.get('/coding/categories'),
        api.get('/coding/problems'),
        api.get('/coding/analytics'),
        api.get('/coding/submissions')
      ]);
      setCategories(catRes.data || { tracks: {} });
      setProblems(probRes.data || []);
      setAnalytics(anaRes.data);
      setSubmissions(subRes.data || []);
    } catch (err) {
      console.error('Failed to load coding arena data:', err);
      setLoadError('Unable to load coding & SQL problems. Please check that the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  const openProblemIDE = async (prob) => {
    try {
      const res = await api.get(`/coding/problems/${prob.id}`);
      const detail = res.data;
      setSelectedProblem(detail);
      setProblemTab('description');
      setExecResult(null);
      setActiveCaseTab(0);

      if (detail.track === 'SQL') {
        setLanguage('sql');
        setCodeByLang({ sql: detail.starter_code?.sql || '' });
      } else {
        setLanguage('python');
        setCodeByLang({
          python: detail.starter_code?.python || '',
          java: detail.starter_code?.java || '',
          c: detail.starter_code?.c || '',
          cpp: detail.starter_code?.cpp || ''
        });
      }
    } catch (err) {
      console.error('Failed to open problem:', err);
    }
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    setExecResult(null);
  };

  const handleResetCode = () => {
    if (!selectedProblem) return;
    setCodeByLang((prev) => ({
      ...prev,
      [language]: selectedProblem.starter_code?.[language] || ''
    }));
    setExecResult(null);
  };

  const handleRunCode = async () => {
    if (!selectedProblem) return;
    setRunning(true);
    setExecResult(null);
    setActiveCaseTab(0);
    try {
      const res = await api.post('/coding/run', {
        problem_id: selectedProblem.id,
        language,
        code: codeByLang[language] || ''
      });
      setExecResult(res.data);
    } catch (err) {
      setExecResult({
        status: 'Runtime Error',
        error: err.response?.data?.detail || 'Execution request failed.'
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!selectedProblem) return;
    setSubmitting(true);
    setExecResult(null);
    setActiveCaseTab(0);
    try {
      const res = await api.post('/coding/submit', {
        problem_id: selectedProblem.id,
        language,
        code: codeByLang[language] || ''
      });
      setExecResult(res.data);
      // Refresh problem details & global stats
      const [detailRes] = await Promise.all([
        api.get(`/coding/problems/${selectedProblem.id}`),
        loadWorkspaceData()
      ]);
      setSelectedProblem(detailRes.data);
    } catch (err) {
      setExecResult({
        status: 'Runtime Error',
        error: err.response?.data?.detail || 'Submission request failed.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const editorExtensions = useMemo(() => {
    if (language === 'python') return [python()];
    if (language === 'java') return [java()];
    if (language === 'c' || language === 'cpp') return [cpp()];
    if (language === 'sql') return [sqlLang()];
    return [python()];
  }, [language]);

  const availableTopics = useMemo(() => {
    const tracks = categories.tracks || {};
    if (trackFilter === 'All') {
      return Object.values(tracks).flat();
    }
    return tracks[trackFilter] || [];
  }, [categories, trackFilter]);

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      if (trackFilter !== 'All' && p.track !== trackFilter) return false;
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (statusFilter !== 'All' && p.user_status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        if (!p.title.toLowerCase().includes(q) && !p.topic.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [problems, trackFilter, topicFilter, difficultyFilter, statusFilter, searchQuery]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // ==================== IDE WORKSPACE VIEW ====================
  if (selectedProblem) {
    const isSQL = selectedProblem.track === 'SQL';
    return (
      <div className="space-y-4">
        {/* Top IDE Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedProblem(null)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Problems
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedProblem.title}
                </h1>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${DIFF_BADGE[selectedProblem.difficulty]}`}>
                  {selectedProblem.difficulty}
                </span>
                {selectedProblem.user_status === 'Solved' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Solved
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {selectedProblem.track} • {selectedProblem.topic}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isSQL ? (
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="python">Python 3</option>
                <option value="java">Java 21</option>
                <option value="c">C (C11)</option>
                <option value="cpp">C++ (C++17)</option>
              </select>
            ) : (
              <span className="px-3 py-1.5 text-xs font-bold rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" /> SQLite Engine
              </span>
            )}

            <button
              onClick={handleResetCode}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              title="Reset Starter Code"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={handleRunCode}
              disabled={running || submitting}
              className="px-4 py-1.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {running ? 'Running...' : 'Run Code'}
            </button>

            <button
              onClick={handleSubmitCode}
              disabled={running || submitting}
              className="px-4 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Submitting...' : 'Submit Code'}
            </button>
          </div>
        </div>

        {/* Split-Screen Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Pane: Problem Statement / SQL Tables / Submissions */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col max-h-[78vh] overflow-hidden">
            <div className="flex border-b border-slate-100 dark:border-slate-800 text-xs font-semibold">
              <button
                onClick={() => setProblemTab('description')}
                className={`flex-1 py-3 px-4 transition ${problemTab === 'description'
                    ? 'text-brand-600 dark:text-brand-400 border-b-2 border-brand-600 bg-brand-50/30 dark:bg-brand-950/20'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                Description
              </button>
              <button
                onClick={() => setProblemTab('submissions')}
                className={`flex-1 py-3 px-4 transition ${problemTab === 'submissions'
                    ? 'text-brand-600 dark:text-brand-400 border-b-2 border-brand-600 bg-brand-50/30 dark:bg-brand-950/20'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                Submissions ({selectedProblem.submissions?.length || 0})
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-xs leading-relaxed">
              {problemTab === 'description' ? (
                <>
                  <div className="text-slate-700 dark:text-slate-200 whitespace-pre-line">
                    {selectedProblem.description}
                  </div>

                  {selectedProblem.constraints && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-slate-900 dark:text-white block mb-1">
                        Constraints & Requirements:
                      </span>
                      <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        {selectedProblem.constraints}
                      </span>
                    </div>
                  )}

                  {/* Examples for Coding Problems */}
                  {!isSQL && selectedProblem.examples?.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 dark:text-white">Sample Cases</h4>
                      {selectedProblem.examples.map((ex, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5 font-mono text-[11px]">
                          <div>
                            <span className="text-slate-400 font-sans font-semibold">Input: </span>
                            <pre className="inline whitespace-pre-wrap text-slate-800 dark:text-slate-200">{ex.input}</pre>
                          </div>
                          <div>
                            <span className="text-slate-400 font-sans font-semibold">Output: </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{ex.output}</span>
                          </div>
                          {ex.explanation && (
                            <div className="font-sans text-slate-500 pt-1">
                              <strong>Explanation:</strong> {ex.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sample Database Tables for SQL Problems */}
                  {isSQL && selectedProblem.sample_tables?.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <TableIcon className="w-4 h-4 text-indigo-500" />
                        Sample Database Tables
                      </h4>
                      {selectedProblem.sample_tables.map((tbl, idx) => (
                        <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                          <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                            Table: {tbl.table_name}
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-[11px] font-mono">
                              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500">
                                <tr>
                                  {tbl.columns.map((col, ci) => (
                                    <th key={ci} className="py-1.5 px-2.5 border-b border-slate-100 dark:border-slate-800">
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {tbl.rows.map((row, ri) => (
                                  <tr key={ri}>
                                    {row.map((val, vi) => (
                                      <td key={vi} className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                                        {val === null ? <span className="text-slate-400 italic">NULL</span> : String(val)}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                /* Problem-Specific Submission History */
                <div className="space-y-2.5">
                  {selectedProblem.submissions?.length === 0 ? (
                    <p className="text-center text-slate-400 py-8">No submissions yet for this problem.</p>
                  ) : (
                    selectedProblem.submissions.map((sub, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_BADGE[sub.status] || 'bg-slate-100 text-slate-700'}`}>
                            {sub.status}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {sub.language?.toUpperCase()} • {sub.runtime_ms}ms
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span>Passed: {sub.passed_count} / {sub.total_count}</span>
                          <span>{sub.submitted_at?.slice(0, 16).replace('T', ' ')}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: CodeMirror Editor + Execution Console */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900">
              <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-brand-500" />
                  {isSQL ? 'query.sql' : language === 'python' ? 'solution.py' : language === 'java' ? 'Main.java' : language === 'c' ? 'main.c' : 'main.cpp'}
                </span>
                <span className="text-[11px] text-slate-400">
                  {isSQL ? 'Read-Only SQLite Sandbox' : 'Secure Sandboxed Execution (2s limit)'}
                </span>
              </div>
              <CodeMirror
                value={codeByLang[language] || ''}
                height="340px"
                theme={theme === 'dark' ? oneDark : 'light'}
                extensions={editorExtensions}
                onChange={(val) => setCodeByLang((prev) => ({ ...prev, [language]: val }))}
                basicSetup={{
                  lineNumbers: true,
                  highlightActiveLineGutter: true,
                  foldGutter: true,
                  autocompletion: true,
                  bracketMatching: true,
                  closeBrackets: true,
                }}
              />
            </div>

            {/* Execution Console Output */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-3 min-h-[180px]">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-slate-500" />
                  Execution Result & Test Case Console
                </span>
                {execResult && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold ${STATUS_BADGE[execResult.status] || 'bg-slate-100 text-slate-700'}`}>
                      {execResult.status}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {execResult.runtime_ms ?? 0} ms
                    </span>
                  </div>
                )}
              </div>

              {!execResult ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Click <strong>Run Code</strong> to validate sample cases, or <strong>Submit Code</strong> to evaluate all hidden tests and record your solution.
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  {/* Compilation or Runtime Error Box */}
                  {execResult.error && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200 font-mono text-[11px] whitespace-pre-wrap">
                      {execResult.error}
                    </div>
                  )}

                  {/* Coding Test Case Results */}
                  {!isSQL && execResult.test_results?.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {execResult.test_results.map((tc, i) => (
                          <button
                            key={i}
                            onClick={() => setActiveCaseTab(i)}
                            className={`px-3 py-1 rounded-lg font-semibold text-[11px] border transition flex items-center gap-1 ${activeCaseTab === i ? 'ring-2 ring-brand-500' : ''
                              } ${tc.passed
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                              }`}
                          >
                            {tc.passed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            Case {tc.case} {!tc.is_sample && '(Hidden)'}
                          </button>
                        ))}
                        <span className="ml-auto text-[11px] font-semibold text-slate-500">
                          {execResult.passed_count} / {execResult.total_count} Passed
                        </span>
                      </div>

                      {execResult.test_results[activeCaseTab] && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 font-mono text-[11px] space-y-2">
                          <div>
                            <span className="text-slate-400 font-sans font-semibold block">Input:</span>
                            <pre className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{execResult.test_results[activeCaseTab].input}</pre>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <span className="text-slate-400 font-sans font-semibold block">Your Output:</span>
                              <pre className={`whitespace-pre-wrap ${execResult.test_results[activeCaseTab].passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                {execResult.test_results[activeCaseTab].actual_output || execResult.test_results[activeCaseTab].error || '(empty)'}
                              </pre>
                            </div>
                            <div>
                              <span className="text-slate-400 font-sans font-semibold block">Expected Output:</span>
                              <pre className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                                {execResult.test_results[activeCaseTab].expected_output}
                              </pre>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SQL Result Table Output */}
                  {isSQL && execResult.columns?.length > 0 && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                        <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                          Your Query Output ({execResult.rows?.length || 0} rows)
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-[11px] font-mono">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500">
                              <tr>
                                {execResult.columns.map((c, i) => (
                                  <th key={i} className="py-1.5 px-2.5 border-b border-slate-100 dark:border-slate-800">{c}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {execResult.rows.map((r, ri) => (
                                <tr key={ri}>
                                  {r.map((cell, ci) => (
                                    <td key={ci} className="py-1.5 px-2.5 text-slate-800 dark:text-slate-200">
                                      {cell === null ? 'NULL' : String(cell)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {execResult.status === 'Wrong Answer' && execResult.expected_columns?.length > 0 && (
                        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 overflow-hidden">
                          <div className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            Expected Query Output ({execResult.expected_rows?.length || 0} rows)
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-[11px] font-mono">
                              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500">
                                <tr>
                                  {execResult.expected_columns.map((c, i) => (
                                    <th key={i} className="py-1.5 px-2.5 border-b border-slate-100 dark:border-slate-800">{c}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {execResult.expected_rows.map((r, ri) => (
                                  <tr key={ri}>
                                    {r.map((cell, ci) => (
                                      <td key={ci} className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                                        {cell === null ? 'NULL' : String(cell)}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN ARENA LIST & ANALYTICS ====================
  const dsaTrack = analytics?.tracks?.DSA || { solved: 0, total: 14, progress_pct: 0 };
  const psTrack = analytics?.tracks?.['Problem Solving'] || { solved: 0, total: 5, progress_pct: 0 };
  const sqlTrack = analytics?.tracks?.SQL || { solved: 0, total: 10, progress_pct: 0 };

  const chartData = (analytics?.topic_breakdown || [])
    .filter((t) => trackFilter === 'All' || t.track === trackFilter)
    .map((t) => ({
      topic: t.topic,
      solved: t.solved,
      total: t.total
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Coding, DSA & SQL Practice Platform
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Solve interactive DSA, Problem Solving, and SQL challenges with sandboxed multi-language execution and live performance tracking.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('arena')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition ${activeTab === 'arena'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            <ListChecks className="w-3.5 h-3.5" /> Problem Arena ({problems.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition ${activeTab === 'analytics'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Analytics
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition ${activeTab === 'history'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            <History className="w-3.5 h-3.5" /> Submissions ({submissions.length})
          </button>
        </div>
      </div>

      {/* Summary KPI Row */}
      {loadError && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{loadError}</span>
          <button onClick={loadWorkspaceData} className="px-3 py-1 bg-rose-600 text-white rounded-lg font-semibold">
            Retry
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Total Solved</span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {analytics?.solved_count ?? 0} <span className="text-xs font-normal text-slate-400">/ {analytics?.total_problems ?? 29}</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-600 font-semibold">
            {analytics?.attempted_count ?? 0} Attempted • {analytics?.unsolved_count ?? 0} Unsolved
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-medium text-slate-500">DSA Progress</span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-brand-600 dark:text-brand-400">
            {dsaTrack.progress_pct}%
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {dsaTrack.solved} / {dsaTrack.total} across 14 DSA topics
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-medium text-slate-500">SQL Practice Progress</span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {sqlTrack.progress_pct}%
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {sqlTrack.solved} / {sqlTrack.total} across 10 SQL categories
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-medium text-slate-500">Acceptance Rate</span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {analytics?.acceptance_rate ?? 0}%
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {analytics?.accepted_submissions ?? 0} / {analytics?.total_submissions ?? 0} submissions
          </p>
        </div>
      </div>

      {/* TAB 1: PROBLEM ARENA */}
      {activeTab === 'arena' && (
        <div className="space-y-4">
          {/* Filters Toolbar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex flex-wrap gap-2 text-xs">
              {['All', 'DSA', 'Problem Solving', 'SQL'].map((trk) => (
                <button
                  key={trk}
                  onClick={() => {
                    setTrackFilter(trk);
                    setTopicFilter('All');
                  }}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition ${trackFilter === trk
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                >
                  {trk === 'All' ? `All Tracks (${problems.length})` : trk}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search problems or topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none"
                />
              </div>

              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="All">All Categories ({availableTopics.length})</option>
                {availableTopics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Solved">Solved</option>
                <option value="Attempted">Attempted</option>
                <option value="Unsolved">Unsolved</option>
              </select>
            </div>
          </div>

          {/* Problems Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Track</th>
                    <th className="py-3 px-4">Topic</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredProblems.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => openProblemIDE(p)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition"
                    >
                      <td className="py-3 px-4">
                        {p.user_status === 'Solved' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                            <CheckCircle2 className="w-4 h-4" /> Solved
                          </span>
                        ) : p.user_status === 'Attempted' ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                            <Clock className="w-4 h-4" /> Attempted
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Circle className="w-4 h-4" /> Unsolved
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{p.title}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                          {p.track}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{p.topic}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${DIFF_BADGE[p.difficulty]}`}>
                          {p.difficulty}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openProblemIDE(p);
                          }}
                          className="px-3 py-1 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold text-[11px] transition"
                        >
                          {p.track === 'SQL' ? 'Write SQL' : 'Solve Code'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredProblems.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        No problems match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar chart */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Problems Solved by Category
                </h2>
                <select
                  value={trackFilter}
                  onChange={(e) => setTrackFilter(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  <option value="All">All Tracks</option>
                  <option value="DSA">DSA</option>
                  <option value="Problem Solving">Problem Solving</option>
                  <option value="SQL">SQL</option>
                </select>
              </div>
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="topic" tick={{ fontSize: 9 }} interval={0} angle={-25} textAnchor="end" height={60} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="solved" name="Solved" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="total" name="Total" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Difficulty & Track Progress */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Track & Difficulty Mastery
              </h2>
              <div className="space-y-3 text-xs">
                {[
                  { label: 'DSA Track (14 Topics)', st: dsaTrack, bar: 'bg-brand-600' },
                  { label: 'Problem Solving Track (5 Topics)', st: psTrack, bar: 'bg-amber-500' },
                  { label: 'SQL Track (10 Topics)', st: sqlTrack, bar: 'bg-indigo-600' }
                ].map((row, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span>{row.label}</span>
                      <span>{row.st.solved} / {row.st.total} ({row.st.progress_pct}%)</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-2.5 rounded-full ${row.bar}`} style={{ width: `${row.st.progress_pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                {['Easy', 'Medium', 'Hard'].map((lvl) => {
                  const d = analytics?.difficulty_breakdown?.[lvl] || { solved: 0, total: 0 };
                  return (
                    <div key={lvl} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${DIFF_BADGE[lvl]}`}>{lvl}</span>
                      <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5">
                        {d.solved} / {d.total}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* All 29 Categories Matrix */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
              Complete 29-Category Breakdown (DSA, Problem Solving & SQL)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Track</th>
                    <th className="py-2.5 px-4">Topic</th>
                    <th className="py-2.5 px-4">Solved / Total</th>
                    <th className="py-2.5 px-4">Submissions</th>
                    <th className="py-2.5 px-4">Accuracy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(analytics?.topic_breakdown || []).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-medium text-slate-500">{row.track}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{row.topic}</td>
                      <td className="py-2.5 px-4 text-emerald-600 font-bold">{row.solved} / {row.total}</td>
                      <td className="py-2.5 px-4 text-slate-500">{row.submissions}</td>
                      <td className="py-2.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">{row.accuracy}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SUBMISSION HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Global Submission History
            </h2>
          </div>
          {submissions.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              No code submissions recorded yet. Open any problem in the Arena and click Submit Code.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Problem</th>
                    <th className="py-2.5 px-4">Track / Topic</th>
                    <th className="py-2.5 px-4">Language</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Tests</th>
                    <th className="py-2.5 px-4">Runtime</th>
                    <th className="py-2.5 px-4">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {submissions.map((s, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{s.problem_title}</td>
                      <td className="py-3 px-4 text-slate-500">{s.track} • {s.topic}</td>
                      <td className="py-3 px-4 font-mono uppercase">{s.language}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_BADGE[s.status] || 'bg-slate-100 text-slate-700'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">{s.passed_count} / {s.total_count}</td>
                      <td className="py-3 px-4 font-mono text-slate-500">{s.runtime_ms} ms</td>
                      <td className="py-3 px-4 text-slate-400">{s.submitted_at?.slice(0, 16).replace('T', ' ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CodingAnalytics;
