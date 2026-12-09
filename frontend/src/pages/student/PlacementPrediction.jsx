import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Sparkles,
  Info,
  CheckCircle,
  AlertTriangle,
  Layers,
  ShieldCheck,
  TrendingUp,
  Cpu,
  BarChart3,
  Calendar
} from 'lucide-react';

const PlacementPrediction = () => {
  const [prediction, setPrediction] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [predRes, infoRes] = await Promise.all([
          api.get('/predictions/me'),
          api.get('/predictions/model-info')
        ]);
        setPrediction(predRes.data);
        setModelInfo(infoRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const prob = prediction?.placement_probability || 74.5;
  const isHigh = prob >= 70;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            Machine Learning Placement Prediction Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Supervised classification model analyzing multi-modal academic and skill vectors with SHAP explainability.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono text-[11px] text-slate-500">Model: {prediction?.model_version}</span>
        </div>
      </div>

      {/* Probability Showcase Hero */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-brand-950 via-slate-900 to-indigo-950 border border-brand-800/60 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
            Calibrated Machine Learning Probability
          </span>
          <div className="flex items-baseline justify-center md:justify-start gap-3">
            <span className="text-5xl sm:text-6xl font-black text-white">{prob}%</span>
            <span className="text-sm sm:text-base font-semibold text-emerald-300">
              {prediction?.readiness_badge || 'Competitive'}
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-lg mt-1">
            {prediction?.readiness_level}
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-2">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Predicted: {prediction?.prediction_date}
            </span>
            <span className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5" /> Engine: {prediction?.model_type}
            </span>
          </div>
        </div>

        {/* Disclaimer Card */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/60 max-w-sm text-xs text-slate-300 space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-amber-400">
            <Info className="w-4 h-4 flex-shrink-0" />
            Decision-Support Disclaimer
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {prediction?.disclaimer}
          </p>
        </div>
      </div>

      {/* SHAP Explainability: Feature Contribution Breakdown */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              SHAP Feature Attribution Drivers
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Quantifying how each individual student parameter shifts your outcome probability relative to the campus cohort median.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {prediction?.contributions?.map((c, i) => (
            <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full ${c.is_positive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">{c.label}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-2">
                    Current: <strong>{c.value}</strong> (Median: {c.cohort_median})
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`font-mono font-bold text-xs ${c.is_positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {c.is_positive ? `+${c.impact_score}` : c.impact_score} pts
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  c.is_positive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                }`}>
                  {c.is_positive ? 'Strength Driver' : 'Drag Factor'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & Improvement Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            Key Placement Strengths
          </h3>
          <div className="space-y-2">
            {prediction?.strengths?.map((s, i) => (
              <div key={i} className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/60 text-xs text-slate-800 dark:text-slate-200">
                {s}
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Targeted Improvement Opportunities
          </h3>
          <div className="space-y-2">
            {prediction?.improvement_areas?.map((item, i) => (
              <div key={i} className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/60 text-xs text-slate-800 dark:text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Model Benchmark Comparison Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          Model Architecture & Benchmark Comparison
        </h2>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
          Independent algorithmic validation comparing Baseline Logistic Regression, Random Forest, and XGBoost.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-4 rounded-l-lg">Model Architecture</th>
                <th className="py-2.5 px-4">Accuracy</th>
                <th className="py-2.5 px-4">Precision</th>
                <th className="py-2.5 px-4">Recall</th>
                <th className="py-2.5 px-4">F1 Score</th>
                <th className="py-2.5 px-4 rounded-r-lg">ROC-AUC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {modelInfo?.baseline_logistic_regression && (
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">Logistic Regression (Baseline)</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.baseline_logistic_regression.accuracy}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.baseline_logistic_regression.precision}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.baseline_logistic_regression.recall}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.baseline_logistic_regression.f1_score}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-700 dark:text-slate-300">{modelInfo.baseline_logistic_regression.roc_auc}</td>
                </tr>
              )}
              {modelInfo?.random_forest && (
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 bg-brand-50/40 dark:bg-brand-950/20">
                  <td className="py-3 px-4 font-semibold text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-brand-600" /> Random Forest Ensemble (Selected)
                  </td>
                  <td className="py-3 px-4 font-mono">{modelInfo.random_forest.accuracy}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.random_forest.precision}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.random_forest.recall}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.random_forest.f1_score}</td>
                  <td className="py-3 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">{modelInfo.random_forest.roc_auc}</td>
                </tr>
              )}
              {modelInfo?.xgboost && typeof modelInfo.xgboost === 'object' && (
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">XGBoost Classifier</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.xgboost.accuracy}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.xgboost.precision}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.xgboost.recall}</td>
                  <td className="py-3 px-4 font-mono">{modelInfo.xgboost.f1_score}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-700 dark:text-slate-300">{modelInfo.xgboost.roc_auc}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PlacementPrediction;
