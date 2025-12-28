
import React, { useState, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import { AnalysisResult } from '../types';
import { TrafficChart } from './Charts';

interface DashboardProps {
  result: AnalysisResult;
}

const ScoreBadge: React.FC<{ score: number }> = ({ score }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const safeScore = isNaN(score) ? 0 : score;
  const offset = circumference - (safeScore / 100) * circumference;

  const getColorClasses = (s: number) => {
    if (s >= 90) return { stroke: 'stroke-emerald-500', text: 'text-emerald-400' };
    if (s >= 70) return { stroke: 'stroke-amber-500', text: 'text-amber-400' };
    return { stroke: 'stroke-rose-500', text: 'text-rose-400' };
  };

  const colors = getColorClasses(safeScore);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className="w-24 h-24 transform -rotate-90">
        <circle className="text-slate-800" strokeWidth="8" stroke="currentColor" fill="transparent" r={radius} cx="48" cy="48" />
        <circle
          className={`${colors.stroke} transition-all duration-1000 ease-out`}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="48"
          cy="48"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className={`text-2xl font-black ${colors.text}`}>{safeScore}</span>
        <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Score</span>
      </div>
    </div>
  );
};

const DeltaBadge: React.FC<{ value: string; isNegative?: boolean }> = ({ value, isNegative }) => {
  if (!value) return null;
  const isActuallyNegative = value.startsWith('-') || isNegative;
  return (
    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ml-2 ${
      isActuallyNegative ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500'
    }`}>
      {value}
    </span>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ result }) => {
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [showComparison, setShowComparison] = useState(false);

  // Data safety defaults
  const keywords = result?.seoAnalysis?.topKeywords || [];
  const metrics = result?.seoAnalysis?.metrics || [];
  const strengths = result?.strategy?.strengths || [];
  const weakPoints = result?.strategy?.weakPoints || [];
  const recs = result?.strategy?.recommendations || [];
  
  // Fix: Providing a complete default object that matches AnalysisResult['trafficOverview'] 
  // to prevent TS errors on accessing comparisonDeltas property later in the component.
  const traffic = result?.trafficOverview || { 
    monthlyVisits: 'N/A', 
    avgDuration: 'N/A', 
    bounceRate: 'N/A', 
    trafficHistory: [],
    comparisonDeltas: {
      visits: '',
      duration: '',
      bounce: ''
    }
  };

  const filteredKeywords = useMemo(() => {
    return keywords.filter((kw) => {
      if (difficultyFilter === 'all') return true;
      if (difficultyFilter === 'easy') return kw.difficulty <= 30;
      if (difficultyFilter === 'medium') return kw.difficulty > 30 && kw.difficulty <= 70;
      if (difficultyFilter === 'hard') return kw.difficulty > 70;
      return true;
    });
  }, [keywords, difficultyFilter]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(217, 119, 6);
    doc.text('SEOlytics Executive Report', 20, 25);
    doc.setFontSize(14);
    doc.setTextColor(51, 65, 85);
    doc.text(`Domain: ${result.url}`, 20, 35);
    doc.save(`seolytics-${result.url.replace(/[^a-z0-9]/gi, '_')}.pdf`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-10">
        <div>
          <h2 className="text-4xl font-black tracking-tight mb-2">Analysis for <span className="text-amber-500">{result.url}</span></h2>
          <p className="text-slate-400 font-medium text-lg">Comprehensive Performance & Market Intelligence Report</p>
        </div>
        <div className="flex items-center gap-10">
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black mb-3">Overall Performance</p>
            <ScoreBadge score={result?.seoAnalysis?.overallScore || 0} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card rounded-[2.5rem] p-10 border-white/5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              Traffic Core Dynamics
            </h3>
            <div className="flex items-center bg-slate-800/50 p-1.5 rounded-2xl border border-slate-700">
              <button onClick={() => setShowComparison(false)} className={`px-5 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${!showComparison ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}>Real-time</button>
              <button onClick={() => setShowComparison(true)} className={`px-5 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${showComparison ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}>Growth</button>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-6 mb-12">
            {[
              { label: "Visits", val: traffic.monthlyVisits, delta: traffic?.comparisonDeltas?.visits },
              { label: "Duration", val: traffic.avgDuration, delta: traffic?.comparisonDeltas?.duration },
              { label: "Bounce", val: traffic.bounceRate, delta: traffic?.comparisonDeltas?.bounce, neg: true }
            ].map((stat, i) => (
              <div key={i} className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 hover:border-amber-500/20 transition-all">
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest flex items-center mb-2">
                  {stat.label}
                  {showComparison && <DeltaBadge value={stat.delta || ''} isNegative={stat.neg} />}
                </p>
                <p className="text-3xl font-black text-white">{stat.val}</p>
              </div>
            ))}
          </div>
          
          <TrafficChart data={traffic.trafficHistory || []} showComparison={showComparison} />
        </div>

        <div className="glass-card rounded-[2.5rem] p-10 border-white/5">
          <h3 className="text-xl font-bold mb-10">SEO Signals</h3>
          <div className="space-y-8">
            {metrics.map((metric, i) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-black text-slate-300 uppercase tracking-widest">{metric.label}</span>
                  <span className={`text-sm font-black ${metric.score > 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{metric.score}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${metric.score > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${metric.score}%` }}></div>
                </div>
                <p className="text-xs text-slate-500 mt-3 font-medium leading-relaxed">{metric.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-[2.5rem] p-10 border-white/5">
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-6">Top Keywords</h3>
            <div className="flex flex-wrap gap-2">
              {(['all', 'easy', 'medium', 'hard'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDifficultyFilter(filter)}
                  className={`px-3 py-1 text-[10px] uppercase font-black tracking-widest rounded-lg border transition-all ${
                    difficultyFilter === filter ? 'bg-amber-500 border-amber-500 text-slate-950' : 'bg-transparent border-slate-700 text-slate-500 hover:border-slate-500'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] text-slate-500 uppercase font-black tracking-widest border-b border-slate-800">
                  <th className="text-left pb-4 font-black">Term</th>
                  <th className="text-right pb-4 font-black">Vol</th>
                  <th className="text-right pb-4 font-black">KD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredKeywords.length > 0 ? filteredKeywords.map((kw, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 text-slate-200 font-medium group-hover:text-amber-500">{kw.term}</td>
                    <td className="py-4 text-right font-black text-slate-400">{kw.volume}</td>
                    <td className="py-4 text-right">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tighter ${
                        kw.difficulty > 70 ? 'bg-rose-500/10 text-rose-500' : kw.difficulty > 30 ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {kw.difficulty}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} className="py-10 text-center text-slate-500 italic font-medium">No results found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card rounded-[2.5rem] p-10 border-emerald-500/10">
            <h3 className="text-xl font-bold text-emerald-400 mb-6 flex items-center gap-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Foundational Strengths
            </h3>
            <ul className="space-y-4">
              {strengths.map((s, i) => (
                <li key={i} className="flex gap-4 text-sm text-slate-300 font-medium leading-relaxed">
                  <span className="mt-1 flex-shrink-0 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]"></span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass-card rounded-[2.5rem] p-10 border-rose-500/10">
            <h3 className="text-xl font-bold text-rose-400 mb-6 flex items-center gap-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              Critical Vulnerabilities
            </h3>
            <ul className="space-y-4">
              {weakPoints.map((w, i) => (
                <li key={i} className="flex gap-4 text-sm text-slate-300 font-medium leading-relaxed">
                  <span className="mt-1 flex-shrink-0 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]"></span>
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-3 glass-card rounded-[3rem] p-12 bg-gradient-to-r from-amber-500/5 via-transparent to-transparent">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
            <h3 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
              <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              AI Optimization Roadmap
            </h3>
            <button onClick={handleExportPDF} className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black uppercase tracking-widest rounded-2xl border border-slate-700 transition-all group active:scale-95 shadow-lg">
              <svg className="w-4 h-4 text-amber-500 group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Export Intelligence
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recs.map((rec, i) => (
              <div key={i} className="p-8 bg-slate-900/50 rounded-[2rem] border border-slate-800 hover:border-amber-500/30 transition-all group">
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-4 block group-hover:scale-105 transition-transform origin-left">Priority Action {i + 1}</span>
                <p className="text-slate-200 text-sm leading-relaxed font-medium">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 py-10 text-[10px] text-slate-600 uppercase font-black tracking-[0.3em] border-t border-slate-900">
          <p className="mb-4">Verified Intelligence Sources</p>
          <div className="flex flex-wrap gap-8">
            {(result?.sources || []).map((source, i) => (
              <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="hover:text-amber-500 underline decoration-slate-800 underline-offset-4 transition-colors">
                {source.title}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
