import React, { useState, useEffect, useRef, useMemo } from 'react';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { sql as sqlLang } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  CheckSquare,
  Clock,
  Play,
  CheckCircle,
  XCircle,
  AlertCircle,
  Award,
  ArrowRight,
  ArrowLeft,
  Flag,
  Search,
  RotateCcw,
  BookOpen,
  Code2,
  Terminal,
  Send,
  Table as TableIcon
} from 'lucide-react';

const GROUPS = [
  'All',
  'Core Computer Science',
  'Aptitude',
  'Programming and Technical'
];

const FormattedStem = ({ text }) => {
  if (!text) return null;
  const parts = text.split(/```[a-zA-Z]*\n?([\s\S]*?)```/g);
  return (
    <div className="space-y-2.5">
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <pre
            key={idx}
            className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto border border-slate-700 leading-relaxed"
          >
            <code>{part.trim()}</code>
          </pre>
        ) : (
          part.trim() && (
            <p key={idx} className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
              {part.trim()}
            </p>
          )
        )
      )}
    </div>
  );
};

const Assessments = () => {
  const { theme } = useTheme();
  const [modeTab, setModeTab] = useState('mcq'); // 'mcq' | 'coding'

  // MCQ Assessments State
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [assessmentDetails, setAssessmentDetails] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [groupFilter, setGroupFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyMode, setDifficultyMode] = useState('All');

  // Coding Assessments State
  const [codingTests, setCodingTests] = useState([]);
  const [activeCodingTest, setActiveCodingTest] = useState(null);
  const [codingProbIdx, setCodingProbIdx] = useState(0);
  const [codingSolutions, setCodingSolutions] = useState({}); // { problem_id: { language, codeByLang } }
  const [codingTimeLeft, setCodingTimeLeft] = useState(0);
  const [codingRunResult, setCodingRunResult] = useState(null);
  const [runningSample, setRunningSample] = useState(false);
  const [submittingCodingTest, setSubmittingCodingTest] = useState(false);
  const [codingTestResult, setCodingTestResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const submittedRef = useRef(false);
  const codingSubmittedRef = useRef(false);

  const loadAllAssessments = async () => {
    try {
      setLoadError('');
      const [aRes, cRes, hRes] = await Promise.all([
        api.get('/assessments'),
        api.get('/assessments/coding-tests'),
        api.get('/assessments/results/history')
      ]);
      setAssessments(aRes.data || []);
      setCodingTests(cRes.data || []);
      setHistory(hRes.data || []);
    } catch (err) {
      console.error(err);
      setLoadError('Unable to load assessments. Please verify backend server connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAssessments();
  }, []);

  // MCQ Countdown Timer
  useEffect(() => {
    if (!assessmentDetails || testResult) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [assessmentDetails, testResult]);

  useEffect(() => {
    if (assessmentDetails && !testResult && timeLeft === 0 && !submittedRef.current) {
      handleSubmitTest();
    }
  }, [timeLeft, assessmentDetails, testResult]);

  // Coding Test Countdown Timer
  useEffect(() => {
    if (!activeCodingTest || codingTestResult) return;
    const timer = setInterval(() => {
      setCodingTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeCodingTest, codingTestResult]);

  useEffect(() => {
    if (activeCodingTest && !codingTestResult && codingTimeLeft === 0 && !codingSubmittedRef.current) {
      handleSubmitCodingTest();
    }
  }, [codingTimeLeft, activeCodingTest, codingTestResult]);

  // MCQ Handlers
  const handleStartTest = async (test) => {
    try {
      submittedRef.current = false;
      const params = difficultyMode !== 'All' ? { difficulty: difficultyMode } : {};
      const res = await api.get(`/assessments/${test.id || test._id}`, { params });
      setSelectedAssessment(test);
      setAssessmentDetails(res.data);
      setCurrentIdx(0);
      setUserAnswers({});
      setMarkedForReview({});
      setTestResult(null);
      setTimeLeft((res.data.time_limit_mins || 20) * 60);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectOption = (qId, optionIdx) => {
    setUserAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleClearOption = (qId) => {
    setUserAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const toggleMarkReview = (qId) => {
    setMarkedForReview((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleSubmitTest = async () => {
    if (!selectedAssessment || !assessmentDetails || submitting || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    const totalTime = Math.max(1, (assessmentDetails.time_limit_mins || 20) * 60 - timeLeft);
    const questionIds = (assessmentDetails.questions || []).map((q, idx) => String(q.id || idx));
    const flaggedIds = Object.keys(markedForReview).filter((k) => markedForReview[k]);

    try {
      const res = await api.post(`/assessments/${selectedAssessment.id || selectedAssessment._id}/submit`, {
        answers: userAnswers,
        time_taken_seconds: totalTime,
        question_ids: questionIds,
        flagged_ids: flaggedIds
      });
      setTestResult(res.data);
      const hRes = await api.get('/assessments/results/history');
      setHistory(hRes.data || []);
    } catch (err) {
      console.error(err);
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  // Coding Assessment Handlers
  const handleStartCodingTest = async (ca) => {
    try {
      codingSubmittedRef.current = false;
      const res = await api.get(`/assessments/coding-tests/${ca.id}`);
      const detail = res.data;
      const initSolutions = {};
      (detail.problems || []).forEach((p) => {
        const isSQL = p.track === 'SQL';
        initSolutions[p.id] = {
          language: isSQL ? 'sql' : 'python',
          codeByLang: {
            python: p.starter_code?.python || '',
            java: p.starter_code?.java || '',
            c: p.starter_code?.c || '',
            cpp: p.starter_code?.cpp || '',
            sql: p.starter_code?.sql || ''
          }
        };
      });
      setActiveCodingTest(detail);
      setCodingSolutions(initSolutions);
      setCodingProbIdx(0);
      setCodingRunResult(null);
      setCodingTestResult(null);
      setCodingTimeLeft((detail.time_limit_mins || 30) * 60);
    } catch (err) {
      console.error('Failed to start coding test:', err);
    }
  };

  const handleRunCodingSample = async () => {
    if (!activeCodingTest) return;
    const prob = activeCodingTest.problems[codingProbIdx];
    const sol = codingSolutions[prob.id];
    if (!prob || !sol) return;

    setRunningSample(true);
    setCodingRunResult(null);
    try {
      const res = await api.post('/coding/run', {
        problem_id: prob.id,
        language: sol.language,
        code: sol.codeByLang[sol.language] || ''
      });
      setCodingRunResult(res.data);
    } catch (err) {
      setCodingRunResult({
        status: 'Runtime Error',
        error: err.response?.data?.detail || 'Execution failed'
      });
    } finally {
      setRunningSample(false);
    }
  };

  const handleSubmitCodingTest = async () => {
    if (!activeCodingTest || submittingCodingTest || codingSubmittedRef.current) return;
    codingSubmittedRef.current = true;
    setSubmittingCodingTest(true);
    const timeTaken = Math.max(1, (activeCodingTest.time_limit_mins || 30) * 60 - codingTimeLeft);

    const payloadSolutions = (activeCodingTest.problems || []).map((p) => {
      const sol = codingSolutions[p.id];
      const lang = sol?.language || (p.track === 'SQL' ? 'sql' : 'python');
      return {
        problem_id: p.id,
        language: lang,
        code: sol?.codeByLang?.[lang] || ''
      };
    });

    try {
      const res = await api.post(`/assessments/coding-tests/${activeCodingTest.id}/submit`, {
        solutions: payloadSolutions,
        time_taken_seconds: timeTaken
      });
      setCodingTestResult(res.data);
      const hRes = await api.get('/assessments/results/history');
      setHistory(hRes.data || []);
    } catch (err) {
      console.error(err);
      codingSubmittedRef.current = false;
    } finally {
      setSubmittingCodingTest(false);
    }
  };

  const activeCodingProblem = activeCodingTest?.problems?.[codingProbIdx] || null;
  const activeCodingSol = activeCodingProblem ? codingSolutions[activeCodingProblem.id] : null;
  const activeLang = activeCodingSol?.language || 'python';

  const cmExtensions = useMemo(() => {
    if (activeLang === 'python') return [python()];
    if (activeLang === 'java') return [java()];
    if (activeLang === 'c' || activeLang === 'cpp') return [cpp()];
    if (activeLang === 'sql') return [sqlLang()];
    return [python()];
  }, [activeLang]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const bestScoreMap = {};
  history.forEach((h) => {
    const title = h.assessment_title;
    if (title) {
      bestScoreMap[title] = Math.max(bestScoreMap[title] ?? 0, h.score_percentage ?? 0);
    }
  });

  const filteredTests = assessments.filter((a) => {
    const matchesGroup = groupFilter === 'All' || a.group === groupFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.title?.toLowerCase().includes(q) ||
      a.category?.toLowerCase().includes(q) ||
      a.group?.toLowerCase().includes(q);
    return matchesGroup && matchesSearch;
  });

  const questions = assessmentDetails?.questions || [];
  const currentQ = questions[currentIdx];
  const currentQId = currentQ ? String(currentQ.id || currentIdx) : '';
  const answeredCount = Object.keys(userAnswers).length;
  const flaggedCount = Object.values(markedForReview).filter(Boolean).length;

  const renderAssessmentCard = (test) => {
    const best = bestScoreMap[test.title];
    return (
      <div
        key={test.id || test._id}
        className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between text-left hover:border-brand-500/50 transition"
      >
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {test.category}
            </span>
            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {test.time_limit_mins || 20}m
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{test.title}</h3>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-semibold">
            <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
              Easy: {test.difficulty_counts?.Easy ?? 7}
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
              Med: {test.difficulty_counts?.Medium ?? 7}
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300">
              Hard: {test.difficulty_counts?.Hard ?? 6}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Questions: <strong>{test.question_count || 20}</strong></span>
            <span>Pass: <strong>{test.passing_score || 60}%</strong></span>
            {best != null && (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                Best: {best}%
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => handleStartTest(test)}
          className="mt-5 w-full py-2 px-3 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-md shadow-brand-600/30 transition flex items-center justify-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5 fill-white" /> Start Assessment
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Adaptive Assessment System
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Topic-wise MCQ assessments (20+ questions per topic) and timed practical Coding Assessments.
          </p>
        </div>

        {!assessmentDetails && !activeCodingTest && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setModeTab('mcq')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                  modeTab === 'mcq'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" /> MCQ Assessments ({assessments.length})
              </button>
              <button
                onClick={() => setModeTab('coding')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                  modeTab === 'coding'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" /> Coding Assessments ({codingTests.length})
              </button>
            </div>
          </div>
        )}
      </div>

      {loadError && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{loadError}</span>
          <button onClick={loadAllAssessments} className="px-3 py-1 bg-rose-600 text-white rounded-lg font-semibold">
            Retry
          </button>
        </div>
      )}

      {/* ==================== ACTIVE CODING ASSESSMENT RUNNER ==================== */}
      {activeCodingTest ? (
        !codingTestResult ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  Coding Assessment • {activeCodingTest.category}
                </span>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{activeCodingTest.title}</h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  {activeCodingTest.problems?.map((p, idx) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setCodingProbIdx(idx);
                        setCodingRunResult(null);
                      }}
                      className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition ${
                        codingProbIdx === idx
                          ? 'bg-brand-600 border-brand-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Problem {idx + 1}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-mono font-bold text-sm">
                  <Clock className="w-4 h-4" />
                  {formatTimer(codingTimeLeft)}
                </div>
              </div>
            </div>

            {activeCodingProblem && activeCodingSol && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: Problem Details */}
                <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs max-h-[75vh] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{activeCodingProblem.title}</h3>
                      <p className="text-[11px] text-slate-500">{activeCodingProblem.track} • {activeCodingProblem.topic}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {activeCodingProblem.difficulty}
                    </span>
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                    {activeCodingProblem.description}
                  </p>

                  {activeCodingProblem.constraints && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 font-mono text-[11px]">
                      <strong>Constraints: </strong>{activeCodingProblem.constraints}
                    </div>
                  )}

                  {activeCodingProblem.examples?.map((ex, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 font-mono text-[11px] space-y-1">
                      <div><strong className="font-sans text-slate-500">Input: </strong><pre className="inline whitespace-pre-wrap">{ex.input}</pre></div>
                      <div><strong className="font-sans text-slate-500">Output: </strong><span className="text-emerald-600 font-bold">{ex.output}</span></div>
                    </div>
                  ))}

                  {activeCodingProblem.sample_tables?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <TableIcon className="w-3.5 h-3.5 text-indigo-500" /> Sample Tables
                      </h4>
                      {activeCodingProblem.sample_tables.map((tbl, ti) => (
                        <div key={ti} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                          <div className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 font-mono font-bold text-[11px]">{tbl.table_name}</div>
                          <table className="w-full text-left text-[10px] font-mono">
                            <thead><tr>{tbl.columns.map((c, ci) => <th key={ci} className="p-1.5 border-b">{c}</th>)}</tr></thead>
                            <tbody>
                              {tbl.rows.slice(0, 4).map((r, ri) => (
                                <tr key={ri}>{r.map((v, vi) => <td key={vi} className="p-1.5 border-b border-slate-100 dark:border-slate-800">{v === null ? 'NULL' : String(v)}</td>)}</tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Editor & Controls */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                    <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      {activeCodingProblem.track !== 'SQL' ? (
                        <select
                          value={activeLang}
                          onChange={(e) => {
                            const nextLang = e.target.value;
                            setCodingSolutions((prev) => ({
                              ...prev,
                              [activeCodingProblem.id]: { ...prev[activeCodingProblem.id], language: nextLang }
                            }));
                            setCodingRunResult(null);
                          }}
                          className="px-3 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                        >
                          <option value="python">Python 3</option>
                          <option value="java">Java 21</option>
                          <option value="c">C (C11)</option>
                          <option value="cpp">C++ (C++17)</option>
                        </select>
                      ) : (
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">SQL (SQLite)</span>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleRunCodingSample}
                          disabled={runningSample}
                          className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {runningSample ? 'Running...' : 'Run Code'}
                        </button>
                        <button
                          onClick={handleSubmitCodingTest}
                          disabled={submittingCodingTest}
                          className="px-4 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {submittingCodingTest ? 'Grading Test...' : 'Submit Coding Assessment'}
                        </button>
                      </div>
                    </div>

                    <CodeMirror
                      value={activeCodingSol.codeByLang[activeLang] || ''}
                      height="310px"
                      theme={theme === 'dark' ? oneDark : 'light'}
                      extensions={cmExtensions}
                      onChange={(val) => {
                        setCodingSolutions((prev) => ({
                          ...prev,
                          [activeCodingProblem.id]: {
                            ...prev[activeCodingProblem.id],
                            codeByLang: { ...prev[activeCodingProblem.id].codeByLang, [activeLang]: val }
                          }
                        }));
                      }}
                    />
                  </div>

                  {/* Run Sample Console */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Terminal className="w-4 h-4 text-slate-500" /> Sample Test Validation
                      </span>
                      {codingRunResult && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          codingRunResult.status === 'Accepted'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}>
                          {codingRunResult.status} ({codingRunResult.runtime_ms ?? 0}ms)
                        </span>
                      )}
                    </div>
                    {!codingRunResult ? (
                      <p className="text-slate-400">Run Code to test sample cases before final assessment submission.</p>
                    ) : (
                      <div className="space-y-2">
                        {codingRunResult.error && (
                          <pre className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 font-mono text-[11px] whitespace-pre-wrap">
                            {codingRunResult.error}
                          </pre>
                        )}
                        {codingRunResult.test_results?.map((tr, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 font-mono text-[11px] flex justify-between">
                            <span>Case {tr.case}: {tr.status}</span>
                            <span>Output: {tr.actual_output || '(empty)'} | Expected: {tr.expected_output}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => setActiveCodingTest(null)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        Cancel & Exit Coding Test
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Coding Assessment Result Scorecard */
          <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  codingTestResult.is_passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {codingTestResult.is_passed ? 'PASSED' : 'NEEDS IMPROVEMENT'}
                </span>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                  {codingTestResult.assessment_title}
                </h2>
                <p className="text-xs text-slate-500">{codingTestResult.feedback}</p>
              </div>
              <button
                onClick={() => setActiveCodingTest(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-brand-600 text-white hover:bg-brand-500"
              >
                Back to Assessments
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <span className="text-xs text-slate-500 block">Performance Score</span>
                <span className="text-2xl font-black text-brand-600">{codingTestResult.score_percentage}%</span>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30">
                <span className="text-xs text-emerald-600 block">Problems Solved</span>
                <span className="text-2xl font-black text-emerald-600">
                  {codingTestResult.problems_passed} / {codingTestResult.total_problems}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <span className="text-xs text-slate-500 block">Test Cases Passed</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {codingTestResult.passed_test_cases} / {codingTestResult.total_test_cases}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <span className="text-xs text-slate-500 block">Time Taken</span>
                <span className="text-2xl font-black text-slate-700 dark:text-slate-300">
                  {Math.max(1, Math.round((codingTestResult.time_taken_seconds || 60) / 60))}m
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              {codingTestResult.problem_results?.map((pr, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{pr.title}</p>
                    <p className="text-[11px] text-slate-500">{pr.track} • {pr.language?.toUpperCase()} • {pr.passed_count}/{pr.total_count} cases passed</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    pr.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {pr.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )
      ) : !assessmentDetails ? (
        /* ==================== ASSESSMENT CATALOG SCREEN ==================== */
        <div className="space-y-6">
          {modeTab === 'mcq' ? (
            <>
              {/* Group Filter Tabs + Search + Difficulty */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2 text-xs">
                  {GROUPS.map((grp) => {
                    const count =
                      grp === 'All'
                        ? assessments.length
                        : assessments.filter((a) => a.group === grp).length;
                    return (
                      <button
                        key={grp}
                        onClick={() => setGroupFilter(grp)}
                        className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                          groupFilter === grp
                            ? 'bg-brand-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {grp} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={difficultyMode}
                    onChange={(e) => setDifficultyMode(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold outline-none"
                  >
                    <option value="All">All Levels (20 Qs)</option>
                    <option value="Easy">Easy Only</option>
                    <option value="Medium">Medium Only</option>
                    <option value="Hard">Hard Only</option>
                  </select>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search any of 30 topics..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-brand-500"
                    />
                  </div>
                </div>
              </div>

              {groupFilter === 'All' && !searchQuery.trim() ? (
                <div className="space-y-8">
                  {GROUPS.slice(1).map((grp) => {
                    const grpTests = filteredTests.filter((t) => t.group === grp);
                    if (grpTests.length === 0) return null;
                    return (
                      <div key={grp} className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <h2 className="text-sm font-bold text-slate-900 dark:text-white">{grp}</h2>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {grpTests.length} Topics • {grpTests.reduce((acc, t) => acc + (t.question_count || 20), 0)} MCQs
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {grpTests.map(renderAssessmentCard)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTests.map(renderAssessmentCard)}
                </div>
              )}
            </>
          ) : (
            /* Coding Assessments Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {codingTests.map((ca) => {
                const best = bestScoreMap[ca.title];
                return (
                  <div
                    key={ca.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-brand-500/50 transition"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          {ca.category}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {ca.time_limit_mins} mins
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ca.title}</h3>
                      <p className="text-xs text-slate-500">{ca.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ca.problems?.map((p) => (
                          <span key={p.id} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                            {p.title} ({p.difficulty})
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="text-xs text-slate-500">
                        <span>{ca.problem_count} Problems • {ca.difficulty}</span>
                        {best != null && <span className="ml-2 font-bold text-emerald-600">Best: {best}%</span>}
                      </div>
                      <button
                        onClick={() => handleStartCodingTest(ca)}
                        className="px-4 py-2 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-sm flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" /> Start Coding Test
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Assessment History (Unified MCQ & Coding Assessments) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
              Your Assessment Performance History
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No tests completed yet. Select any MCQ topic or Coding Assessment above.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-semibold">
                    <tr>
                      <th className="py-2.5 px-4 rounded-l-lg">Assessment</th>
                      <th className="py-2.5 px-4">Type</th>
                      <th className="py-2.5 px-4">Correct / Total</th>
                      <th className="py-2.5 px-4">Score</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Duration</th>
                      <th className="py-2.5 px-4 rounded-r-lg">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {history.map((h, i) => (
                      <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{h.assessment_title}</td>
                        <td className="py-3 px-4 capitalize text-slate-500">{h.assessment_type || 'MCQ'}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {h.correct_answers} / {h.total_questions}
                        </td>
                        <td className="py-3 px-4 font-bold text-brand-600 dark:text-brand-400">{h.score_percentage}%</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            h.is_passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}>
                            {h.is_passed ? 'Passed' : 'Failed'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">{Math.max(1, Math.round((h.time_taken_seconds || 60) / 60))} mins</td>
                        <td className="py-3 px-4 text-slate-400">{h.submitted_at?.slice(0, 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : !testResult ? (
        /* ==================== MCQ SINGLE-QUESTION TEST RUNNER ==================== */
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                {assessmentDetails.group || assessmentDetails.category}
              </span>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{selectedAssessment.title}</h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-xs text-slate-500 hidden sm:block">
                Answered: <strong>{answeredCount}/{questions.length}</strong> • Marked: <strong>{flaggedCount}</strong>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono font-bold text-sm ${
                timeLeft < 120
                  ? 'bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                  : 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
              }`}>
                <Clock className="w-4 h-4" />
                {formatTimer(timeLeft)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              {currentQ && (
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-500">
                      Question {currentIdx + 1} of {questions.length}
                    </span>
                    <div className="flex items-center gap-2">
                      {markedForReview[currentQId] && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-bold flex items-center gap-1">
                          <Flag className="w-3 h-3 fill-current" /> Marked for Review
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        currentQ.difficulty === 'Easy'
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : currentQ.difficulty === 'Hard'
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      }`}>
                        {currentQ.difficulty || 'Medium'}
                      </span>
                    </div>
                  </div>

                  <FormattedStem text={currentQ.question_text} />

                  <div className="space-y-2.5 pt-1">
                    {currentQ.options?.map((opt, optIdx) => {
                      const isSelected = userAnswers[currentQId] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(currentQId, optIdx)}
                          className={`w-full p-3.5 rounded-xl border text-left text-xs font-medium transition flex items-center gap-3 ${
                            isSelected
                              ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-950/40 text-brand-900 dark:text-brand-200 font-semibold shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-[11px] font-bold shrink-0 ${
                            isSelected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 dark:border-slate-600 text-slate-500'
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleMarkReview(currentQId)}
                        className={`px-3 py-2 text-xs font-semibold rounded-xl border transition flex items-center gap-1.5 ${
                          markedForReview[currentQId]
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {markedForReview[currentQId] ? 'Unmark Review' : 'Mark for Review'}
                      </button>
                      {userAnswers[currentQId] !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleClearOption(currentQId)}
                          className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                        className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 flex items-center gap-1"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Previous
                      </button>
                      {currentIdx + 1 < questions.length ? (
                        <button
                          type="button"
                          onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                          className="px-4 py-2 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-500 text-white flex items-center gap-1"
                        >
                          Next <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSubmitTest}
                          disabled={submitting}
                          className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-md flex items-center gap-1.5"
                        >
                          {submitting ? 'Submitting...' : 'Submit Assessment'}
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Question Navigation ({questions.length})
                </h3>

                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, idx) => {
                    const qId = String(q.id || idx);
                    const isAnswered = userAnswers[qId] !== undefined;
                    const isFlagged = !!markedForReview[qId];
                    const isActive = idx === currentIdx;

                    let colorCls = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                    if (isAnswered && isFlagged) {
                      colorCls = 'bg-indigo-600 text-white border-indigo-600';
                    } else if (isFlagged) {
                      colorCls = 'bg-amber-500 text-white border-amber-500';
                    } else if (isAnswered) {
                      colorCls = 'bg-emerald-600 text-white border-emerald-600';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-9 rounded-xl border text-xs font-bold transition ${colorCls} ${
                          isActive ? 'ring-2 ring-offset-2 ring-brand-500 dark:ring-offset-slate-900' : ''
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Answered ({answeredCount})
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Marked ({flaggedCount})
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-indigo-600 inline-block" /> Answered+Marked
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700 inline-block" /> Unanswered ({questions.length - answeredCount})
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={handleSubmitTest}
                    disabled={submitting}
                    className="w-full py-2.5 px-4 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2"
                  >
                    {submitting ? 'Evaluating Responses...' : 'Submit Assessment'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssessmentDetails(null)}
                    className="w-full py-2 px-4 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                  >
                    Exit to Catalog
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== MCQ RESULT SCORECARD & EXPLANATIONS ==================== */
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  testResult.is_passed
                    ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300'
                }`}>
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    testResult.is_passed
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  }`}>
                    {testResult.is_passed ? 'PASSED' : 'FAILED'}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                    {testResult.assessment_title}
                  </h3>
                  <p className="text-xs text-slate-500">{testResult.feedback}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleStartTest(selectedAssessment)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake
                </button>
                <button
                  onClick={() => setAssessmentDetails(null)}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-500 text-white"
                >
                  Back to Catalog
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 block">Total Questions</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">{testResult.total_questions}</span>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
                <span className="text-xs text-emerald-600 block">Correct</span>
                <span className="text-2xl font-black text-emerald-600">{testResult.correct_answers}</span>
              </div>
              <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
                <span className="text-xs text-rose-600 block">Incorrect</span>
                <span className="text-2xl font-black text-rose-600">{testResult.incorrect_answers}</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 block">Unanswered</span>
                <span className="text-2xl font-black text-slate-700 dark:text-slate-300">{testResult.unanswered_count}</span>
              </div>
              <div className="p-4 rounded-xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/50">
                <span className="text-xs text-brand-600 block">Score • Time</span>
                <span className="text-xl font-black text-brand-600 dark:text-brand-400">
                  {testResult.score_percentage}% • {Math.max(1, Math.round((testResult.time_taken_seconds || 60) / 60))}m
                </span>
              </div>
            </div>

            {testResult.difficulty_breakdown && (
              <div className="grid grid-cols-3 gap-3 text-xs">
                {['Easy', 'Medium', 'Hard'].map((lvl) => {
                  const st = testResult.difficulty_breakdown[lvl] || { total: 0, correct: 0 };
                  return (
                    <div key={lvl} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="font-bold text-slate-700 dark:text-slate-300">{lvl} Level</span>
                      <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
                        {st.correct} / {st.total}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-brand-500" />
              Detailed Question Review & Explanations ({testResult.question_review?.length || 0})
            </h3>
            {testResult.question_review?.map((qr, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm space-y-3 ${
                  qr.is_correct
                    ? 'border-emerald-200 dark:border-emerald-900/50'
                    : qr.selected_option === null || qr.selected_option === undefined
                    ? 'border-slate-200 dark:border-slate-800'
                    : 'border-rose-200 dark:border-rose-900/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500">Question {idx + 1} • {qr.difficulty}</span>
                  {qr.is_correct ? (
                    <span className="flex items-center gap-1 text-emerald-600 font-bold">
                      <CheckCircle className="w-4 h-4" /> Correct
                    </span>
                  ) : qr.selected_option === null || qr.selected_option === undefined ? (
                    <span className="flex items-center gap-1 text-slate-500 font-bold">
                      <AlertCircle className="w-4 h-4" /> Skipped
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-600 font-bold">
                      <XCircle className="w-4 h-4" /> Incorrect
                    </span>
                  )}
                </div>

                <FormattedStem text={qr.question_text} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {qr.options?.map((opt, oIdx) => {
                    const isRight = oIdx === qr.correct_option;
                    const isMine = oIdx === qr.selected_option;
                    let cls = 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400';
                    if (isRight) {
                      cls = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200 font-semibold';
                    } else if (isMine && !isRight) {
                      cls = 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-800 dark:text-rose-200 font-semibold';
                    }
                    return (
                      <div key={oIdx} className={`p-2.5 rounded-xl border ${cls}`}>
                        <span className="font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                        {opt}
                        {isRight && <span className="ml-2 text-[10px] font-bold">(Correct Answer)</span>}
                        {isMine && !isRight && <span className="ml-2 text-[10px] font-bold">(Your Choice)</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Explanation: </strong>
                  {qr.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Assessments;
