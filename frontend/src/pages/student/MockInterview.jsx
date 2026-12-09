import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Square,
  CheckCircle,
  Send,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Clock,
  MessageSquare,
  Bot,
  User,
  Award,
  Radio
} from 'lucide-react';

const MockInterview = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('technical');
  const [targetRole, setTargetRole] = useState('software_engineer');
  const [interviewMode, setInterviewMode] = useState('voice'); // 'voice' | 'text'

  const [activeSession, setActiveSession] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [sessionSummary, setSessionSummary] = useState(null);
  const [conversationLog, setConversationLog] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Voice assistant states
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micError, setMicError] = useState('');

  const recognitionRef = useRef(null);
  const speakStartRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }

    const init = async () => {
      try {
        const [catRes, histRes] = await Promise.all([
          api.get('/interviews/categories'),
          api.get('/interviews/history')
        ]);
        setCategories(catRes.data.categories || []);
        setHistory(histRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();

    return () => {
      stopVoiceActivities();
    };
  }, []);

  const stopVoiceActivities = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakText = (text) => {
    if (isMuted || !('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('natural')) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    setMicError('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicError('Speech-to-Text microphone API is not supported in this browser. Please type your response below.');
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        speakStartRef.current = Date.now();
      };

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += transcript + ' ';
          } else {
            interimChunk += transcript;
          }
        }
        if (finalChunk) {
          setUserAnswer((prev) => (prev ? prev.trim() + ' ' + finalChunk.trim() : finalChunk.trim()));
        }
        setInterimTranscript(interimChunk);
      };

      recognition.onerror = (event) => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setMicError(`Microphone error: ${event.error}. You can continue typing your response.`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setMicError('Unable to access microphone. Please check browser permissions or type your answer.');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setIsListening(false);
    setInterimTranscript('');
  };

  const handleStartInterview = async () => {
    stopVoiceActivities();
    setSessionSummary(null);
    setMicError('');
    try {
      const res = await api.post('/interviews/start', {
        category: selectedCategory,
        job_role: targetRole,
        mode: interviewMode,
        question_count: 4
      });
      const session = res.data;
      setActiveSession(session);
      setCurrentQIndex(0);
      setUserAnswer('');
      setInterimTranscript('');
      setCurrentEvaluation(null);
      setConversationLog([]);

      if (interviewMode === 'voice' && session.questions?.length > 0) {
        const firstQ = session.questions[0];
        speakText(`Welcome to your ${selectedCategory} mock interview. Question 1. ${firstQ.question}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitAnswer = async () => {
    const combinedAnswer = `${userAnswer} ${interimTranscript}`.trim();
    if (!combinedAnswer || !activeSession) return;

    stopListening();
    setEvaluating(true);
    const question = activeSession.questions[currentQIndex];
    const durationSecs = speakStartRef.current
      ? Math.max(1, Math.round((Date.now() - speakStartRef.current) / 1000))
      : null;

    try {
      const res = await api.post('/interviews/submit', {
        interview_id: activeSession.id,
        question_id: question.id,
        answer_text: combinedAnswer,
        response_mode: interviewMode,
        speaking_duration_seconds: durationSecs
      });
      const evalData = res.data;
      setCurrentEvaluation(evalData);
      setConversationLog((prev) => [
        ...prev,
        {
          questionIndex: currentQIndex + 1,
          question: question.question,
          answer: combinedAnswer,
          score: evalData.score,
          feedback: evalData.feedback?.[0] || ''
        }
      ]);

      if (interviewMode === 'voice') {
        const spokenFeedback = `You scored ${evalData.score} out of 100. ${
          evalData.strengths?.[0] || ''
        } ${evalData.feedback?.[0] || ''}`;
        speakText(spokenFeedback);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEvaluating(false);
    }
  };

  const handleCompleteInterview = async () => {
    stopVoiceActivities();
    if (!activeSession) return;
    try {
      const res = await api.post('/interviews/complete', {
        interview_id: activeSession.id
      });
      setSessionSummary(res.data);
      setActiveSession(null);
      setCurrentEvaluation(null);
      const histRes = await api.get('/interviews/history');
      setHistory(histRes.data || []);

      if (interviewMode === 'voice') {
        speakText(
          `Interview complete. Your overall score is ${res.data.overall_score} out of 100, rated ${res.data.performance_band}.`
        );
      }
    } catch (err) {
      console.error(err);
      setActiveSession(null);
    }
  };

  const handleNextQuestion = () => {
    stopVoiceActivities();
    if (currentQIndex + 1 < activeSession.questions.length) {
      const nextIdx = currentQIndex + 1;
      setCurrentQIndex(nextIdx);
      setUserAnswer('');
      setInterimTranscript('');
      setCurrentEvaluation(null);

      if (interviewMode === 'voice') {
        const nextQ = activeSession.questions[nextIdx];
        speakText(`Question ${nextIdx + 1}. ${nextQ.question}`);
      }
    } else {
      handleCompleteInterview();
    }
  };

  const handleRestartInterview = async () => {
    await handleStartInterview();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const currentQ = activeSession?.questions ? activeSession.questions[currentQIndex] : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Mic className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            AI Mock Interview Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Practice with the Virtual Voice Assistant Interviewer (Speech-to-Text & Text-to-Speech) or standard written rounds.
          </p>
        </div>

        {/* Voice Controls when active */}
        {activeSession && interviewMode === 'voice' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!isMuted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                setIsMuted(!isMuted);
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5 transition"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-indigo-500" />}
              {isMuted ? 'Unmute AI' : 'Mute AI'}
            </button>
            <button
              type="button"
              onClick={handleRestartInterview}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50 hover:bg-amber-100 flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart Interview
            </button>
            <button
              type="button"
              onClick={handleCompleteInterview}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50 hover:bg-rose-100 flex items-center gap-1.5 transition"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              End Interview
            </button>
          </div>
        )}
      </div>

      {/* Session Completed Summary Banner */}
      {sessionSummary && !activeSession && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 shadow-md space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Interview Session Report — {sessionSummary.performance_band}
                </h2>
                <p className="text-xs text-slate-500">
                  Answered {sessionSummary.questions_answered} of {sessionSummary.total_questions} questions
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                {sessionSummary.overall_score}
              </span>
              <span className="text-xs text-slate-400"> / 100 Overall</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
              <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-2">
                Verified Strengths
              </span>
              <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                {sessionSummary.top_strengths?.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50">
              <span className="font-bold text-amber-800 dark:text-amber-300 block mb-2">
                Improvement Suggestions
              </span>
              <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                {sessionSummary.improvement_suggestions?.map((f, idx) => (
                  <li key={idx}>• {f}</li>
                ))}
              </ul>
            </div>
          </div>

          {conversationLog.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                Questions & Responses Transcript
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {conversationLog.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                    <div className="flex justify-between font-semibold text-slate-900 dark:text-white">
                      <span>Q{item.questionIndex}: {item.question}</span>
                      <span className="text-indigo-600 dark:text-indigo-400 shrink-0 ml-2">{item.score}/100</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300"><strong>Your Response:</strong> {item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setSessionSummary(null)}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              Dismiss Report
            </button>
            <button
              onClick={handleRestartInterview}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Start New Session
            </button>
          </div>
        </div>
      )}

      {!activeSession ? (
        /* Configuration & Start Screen */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Configure Your Mock Interview
            </h2>

            {/* Interview Mode Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Interview Assistant Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInterviewMode('voice')}
                  className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${
                    interviewMode === 'voice'
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Radio className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block">Virtual Voice Assistant</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
                      AI speaks questions aloud & captures your spoken mic answers (STT + TTS)
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setInterviewMode('text')}
                  className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${
                    interviewMode === 'text'
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block">Written Response Mode</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
                      Type structured responses with rubric grading and model answers
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Interview Category
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategory(c.id)}
                    className={`p-3 rounded-xl border text-left transition ${
                      selectedCategory === c.id
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span className="text-xs font-bold block">{c.name}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">{c.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Role selection */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Target Role
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="software_engineer">Software Engineer</option>
                <option value="full_stack_developer">Full Stack Developer</option>
                <option value="java_developer">Java Developer</option>
                <option value="python_developer">Python Developer</option>
                <option value="ml_engineer">Machine Learning Engineer</option>
              </select>
            </div>

            <button
              onClick={handleStartInterview}
              className="w-full py-2.5 px-4 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              {interviewMode === 'voice'
                ? 'Start Virtual Voice Assistant Interview'
                : 'Begin Written Mock Interview Session'}
            </button>
          </div>

          {/* Past History */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                Previous Interview Records
              </h2>
              <div className="space-y-2.5">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No past interviews recorded. Start your first session!</p>
                ) : (
                  history.slice(0, 6).map((h, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                        <span className="capitalize flex items-center gap-1.5">
                          {h.mode === 'voice' ? <Mic className="w-3 h-3 text-indigo-500" /> : <MessageSquare className="w-3 h-3 text-slate-400" />}
                          {h.category} Round
                        </span>
                        <span className="text-indigo-600 dark:text-indigo-400">
                          {h.overall_score != null ? `${h.overall_score}/100 • ` : ''}{h.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">{h.job_role?.replace(/_/g, ' ')}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Active Interview Runner */
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Virtual Voice Assistant Avatar Panel */}
          {interviewMode === 'voice' && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-800/60 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${
                      isSpeaking
                        ? 'bg-indigo-500 ring-4 ring-indigo-400/50 animate-pulse'
                        : isListening
                        ? 'bg-emerald-500 ring-4 ring-emerald-400/50 animate-pulse'
                        : 'bg-slate-800 border border-slate-700'
                    }`}
                  >
                    <Bot className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">PlacementIQ Virtual Interviewer</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        isSpeaking
                          ? 'bg-indigo-500/30 text-indigo-200'
                          : isListening
                          ? 'bg-emerald-500/30 text-emerald-200'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isSpeaking ? 'Speaking...' : isListening ? 'Listening to Mic...' : 'Ready'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    {isListening
                      ? 'Speak clearly into your microphone. Click Stop Mic when finished.'
                      : 'Click "Replay Question" to hear the prompt or "Answer with Mic" to speak.'}
                  </p>
                  {!speechSupported && (
                    <p className="text-[11px] text-amber-300 mt-1">
                      Speech-to-Text unavailable in this browser; please type below.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakText(`Question ${currentQIndex + 1}. ${currentQ?.question}`)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 transition flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  Replay Question
                </button>

                {!currentEvaluation && (
                  <button
                    type="button"
                    onClick={isListening ? stopListening : startListening}
                    className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-lg ${
                      isListening
                        ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    {isListening ? 'Stop Mic' : 'Answer with Mic'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Question Banner */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <span>Question {currentQIndex + 1} of {activeSession.questions.length}</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 capitalize">{currentQ?.category}</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
              {currentQ?.question}
            </h2>
          </div>

          {micError && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
              {micError}
            </div>
          )}

          {/* Answer Transcript / Text Input */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-500" />
                {interviewMode === 'voice'
                  ? 'Live Speech-to-Text Transcript (Editable)'
                  : 'Your Answer (Explain concepts, trade-offs, and STAR structure)'}
              </label>
              <span className="text-[11px] text-slate-400">
                {`${userAnswer} ${interimTranscript}`.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>

            <textarea
              rows={5}
              disabled={!!currentEvaluation}
              value={interimTranscript ? `${userAnswer} ${interimTranscript}`.trim() : userAnswer}
              onChange={(e) => {
                setInterimTranscript('');
                setUserAnswer(e.target.value);
              }}
              className="w-full p-3.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
              placeholder={
                interviewMode === 'voice'
                  ? 'Click "Answer with Mic" above and speak your response, or type/edit directly...'
                  : 'Structure your answer clearly with concrete terminology...'
              }
            />

            {!currentEvaluation && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {interviewMode === 'text' && (
                    <>
                      <button
                        type="button"
                        onClick={handleRestartInterview}
                        className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Restart
                      </button>
                      <button
                        type="button"
                        onClick={handleCompleteInterview}
                        className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-300 flex items-center gap-1.5"
                      >
                        <Square className="w-3.5 h-3.5" /> End Interview
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={handleSubmitAnswer}
                  disabled={evaluating || !`${userAnswer} ${interimTranscript}`.trim()}
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white shadow-md transition flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  {evaluating ? 'AI Evaluating Response...' : 'Submit Answer for Evaluation'}
                </button>
              </div>
            )}
          </div>

          {/* Evaluation Feedback Panel */}
          {currentEvaluation && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 shadow-lg space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    AI Evaluation Scorecard
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Clarity: {currentEvaluation.clarity_score ?? 80}% • Technical Depth: {currentEvaluation.technical_depth_score ?? 80}%
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                    {currentEvaluation.score}
                  </span>
                  <span className="text-xs text-slate-400">/ 100</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">Key Strengths:</span>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {currentEvaluation.strengths?.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60">
                  <span className="font-bold text-amber-800 dark:text-amber-300 block mb-1">Improvement Suggestions:</span>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {currentEvaluation.feedback?.map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                <span className="font-bold text-slate-900 dark:text-white block mb-1">Benchmark Model Answer:</span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{currentEvaluation.model_answer}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs">
                <span className="font-bold text-indigo-900 dark:text-indigo-300 block mb-1">Suggested Follow-Up Question:</span>
                <p className="text-slate-700 dark:text-slate-300">{currentEvaluation.follow_up_question}</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={handleNextQuestion}
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition flex items-center gap-1.5"
                >
                  {currentQIndex + 1 < activeSession.questions.length ? 'Next Question' : 'Finish & View Report'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Live Session Conversation History */}
          {conversationLog.length > 0 && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Completed Responses in This Session ({conversationLog.length})
              </h3>
              <div className="space-y-2">
                {conversationLog.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white">
                      <span>Q{item.questionIndex}: {item.question}</span>
                      <span className="text-indigo-600 dark:text-indigo-400 ml-2 shrink-0">{item.score}/100</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">Your Answer: {item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MockInterview;
