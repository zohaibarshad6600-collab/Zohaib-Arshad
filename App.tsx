
import React, { useState, useEffect } from 'react';
import { Layout, ViewType } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { analyzeWebsite, runSpecializedTool } from './services/geminiService';
import { AppState, ToolResult } from './types';

const PerformanceScore: React.FC<{ score: number }> = ({ score }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  const getColor = (s: number) => {
    if (s >= 90) return 'text-emerald-500';
    if (s >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg className="w-32 h-32 transform -rotate-90">
        <circle className="text-slate-800" strokeWidth="6" stroke="currentColor" fill="transparent" r={radius} cx="64" cy="64" />
        <circle
          className={`${getColor(score)} transition-all duration-1000 ease-out`}
          strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="64"
          cy="64"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-black ${getColor(score)}`}>{score}</span>
        <span className="text-[8px] text-slate-500 uppercase font-black tracking-widest mt-1">Performance</span>
      </div>
    </div>
  );
};

const Sparkline: React.FC<{ data: number[] }> = ({ data }) => {
  if (!data || data.length < 2) return <div className="w-16 h-6 bg-slate-800/30 rounded"></div>;
  
  const width = 80;
  const height = 24;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const isUp = data[data.length - 1] >= data[0];

  return (
    <svg width={width} height={height} className="overflow-visible">
      <path
        d={`M ${points}`}
        fill="none"
        stroke={isUp ? '#10b981' : '#f59e0b'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="drop-shadow-[0_0_4px_rgba(245,158,11,0.2)]"
      />
    </svg>
  );
};

const KeywordBadge: React.FC<{ difficulty: number; label?: string }> = ({ difficulty, label }) => {
  let colorClass = "";
  let glowClass = "";
  
  if (difficulty <= 30) {
    colorClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    glowClass = "shadow-[0_0_10px_rgba(16,185,129,0.2)]";
  } else if (difficulty <= 70) {
    colorClass = "bg-amber-500/10 text-amber-400 border-amber-500/20";
    glowClass = "shadow-[0_0_10px_rgba(245,158,11,0.2)]";
  } else {
    colorClass = "bg-rose-500/10 text-rose-400 border-rose-500/20";
    glowClass = "shadow-[0_0_10px_rgba(244,63,94,0.2)]";
  }

  const finalLabel = label || (difficulty <= 30 ? 'Easy' : difficulty <= 70 ? 'Medium' : 'Hard');

  return (
    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${colorClass} ${glowClass}`}>
      {finalLabel}
    </span>
  );
};

const ToolWorkspace: React.FC<{ toolName: string; url: string; onBack: () => void }> = ({ toolName, url, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ToolResult | null>(null);

  useEffect(() => {
    const execute = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await runSpecializedTool(url, toolName);
        setData(result);
        setLoading(false);
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };
    execute();
  }, [toolName, url]);

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-6">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-amber-500 transition-colors group">
          <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Return to Tools Suite
        </button>
        <div className="text-right">
          <h2 className="text-2xl font-bold">{toolName}</h2>
          <p className="text-amber-500 text-sm font-medium opacity-80">{url}</p>
        </div>
      </div>

      {loading ? (
        <div className="glass-card rounded-3xl p-24 flex flex-col items-center justify-center space-y-8">
          <div className="relative">
            <div className="w-20 h-20 border-[3px] border-amber-500/10 rounded-full"></div>
            <div className="absolute inset-0 border-[3px] border-amber-500 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(245,158,11,0.2)]"></div>
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-bold text-white mb-2">Analyzing Data Streams</h3>
            <p className="text-slate-500 max-w-sm mx-auto">Extracting functional {toolName.toLowerCase()} intelligence for your domain...</p>
          </div>
        </div>
      ) : error ? (
        <div className="glass-card p-16 rounded-3xl text-center border-rose-500/20">
          <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">⚠️</div>
          <h3 className="text-xl font-bold text-white mb-2">Tool Execution Interrupted</h3>
          <p className="text-slate-500 mb-8 max-w-md mx-auto">{error}</p>
          <button onClick={() => window.location.reload()} className="px-8 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all font-bold">Try Again</button>
        </div>
      ) : data && (
        <div className="space-y-6">
          <div className="glass-card p-10 rounded-[2.5rem] bg-gradient-to-br from-amber-500/5 to-transparent border-amber-500/10">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
              <span className="w-2 h-8 bg-amber-500 rounded-full"></span>
              Executive Insight
            </h3>
            <p className="text-slate-200 leading-relaxed text-lg">{data.summary}</p>
          </div>

          {/* Keyword Explorer Specialized UI */}
          {toolName === "Keyword Explorer" && data.data?.top_10_keywords && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: "Total Opportunity", val: "High", color: "text-emerald-400" },
                  { label: "Market Intensity", val: "Competitive", color: "text-amber-400" },
                  { label: "Avg Difficulty", val: Math.round(data.data.top_10_keywords.reduce((acc: any, k: any) => acc + k.difficulty, 0) / 10), color: "text-white" }
                ].map((m, i) => (
                  <div key={i} className="glass-card p-6 rounded-3xl border-white/5 flex flex-col items-center">
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">{m.label}</span>
                    <span className={`text-3xl font-black ${m.color}`}>{m.val}</span>
                  </div>
                ))}
              </div>

              <div className="glass-card rounded-[2.5rem] overflow-hidden border-white/5">
                <div className="px-10 py-8 border-b border-slate-800 bg-slate-900/30">
                  <h4 className="text-xs uppercase tracking-[0.2em] text-slate-400 font-black">Top 10 Ranking Keywords Analysis</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] text-slate-500 uppercase font-black tracking-widest border-b border-slate-800/50">
                        <th className="px-10 py-6">Keyword Term</th>
                        <th className="px-6 py-6 text-center">Intent</th>
                        <th className="px-6 py-6 text-center">Volume</th>
                        <th className="px-6 py-6 text-center">Difficulty</th>
                        <th className="px-10 py-6 text-right">Tier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                      {data.data.top_10_keywords.map((kw: any, idx: number) => (
                        <tr key={idx} className="hover:bg-white/5 transition-colors group">
                          <td className="px-10 py-6">
                            <div className="flex flex-col">
                              <span className="text-white font-bold text-lg group-hover:text-amber-500 transition-colors">{kw.term}</span>
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Ranking Signal Found</span>
                            </div>
                          </td>
                          <td className="px-6 py-6 text-center">
                            <span className="px-3 py-1 bg-slate-800 text-slate-400 text-[10px] font-black uppercase rounded-lg border border-slate-700">
                              {kw.intent || 'General'}
                            </span>
                          </td>
                          <td className="px-6 py-6 text-center">
                            <span className="text-white font-black">{kw.volume}</span>
                          </td>
                          <td className="px-6 py-6 text-center">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-white font-black text-sm">{kw.difficulty}</span>
                              <div className="w-12 h-1 bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${kw.difficulty <= 30 ? 'bg-emerald-500' : kw.difficulty <= 70 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${kw.difficulty}%` }}></div>
                              </div>
                            </div>
                          </td>
                          <td className="px-10 py-6 text-right">
                            <KeywordBadge difficulty={kw.difficulty} label={kw.difficulty_label} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Site Speed Audit Specialized UI */}
          {toolName === "Site Speed Audit" && data.data?.speed_metrics && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="glass-card p-10 rounded-[2.5rem] flex flex-col items-center justify-center border-amber-500/10">
                <PerformanceScore score={data.data.speed_metrics.performance_score} />
                <p className="mt-8 text-xs text-slate-500 uppercase font-black tracking-[0.2em]">Overall Health Index</p>
              </div>
              <div className="lg:col-span-2 glass-card p-10 rounded-[2.5rem] border-white/5">
                <h4 className="text-xs uppercase tracking-[0.2em] text-slate-400 font-black mb-8">Lab Data & Field Metrics</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {[
                    { label: "LCP", val: data.data.speed_metrics.lcp, desc: "Largest Content Paint" },
                    { label: "FID", val: data.data.speed_metrics.fid, desc: "First Input Delay" },
                    { label: "CLS", val: data.data.speed_metrics.cls, desc: "Cumulative Layout Shift" },
                    { label: "TTFB", val: data.data.speed_metrics.ttfb, desc: "Time to First Byte" },
                    { label: "SI", val: data.data.speed_metrics.speed_index, desc: "Speed Index" },
                  ].map((metric, i) => (
                    <div key={i} className="bg-slate-900/40 p-5 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-amber-500 font-black uppercase tracking-widest mb-1">{metric.label}</p>
                      <p className="text-2xl font-black text-white">{metric.val}</p>
                      <p className="text-[8px] text-slate-500 font-bold uppercase mt-2">{metric.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Meta Tag Optimizer Specialized UI */}
          {toolName === "Meta Tag Optimizer" && data.data?.meta_optimization && (
            <div className="grid grid-cols-1 gap-8">
              <div className="glass-card p-10 rounded-[2.5rem] border-amber-500/10">
                <h4 className="text-xs uppercase tracking-[0.2em] text-amber-500 font-black mb-8">SERP Preview (AI Optimized)</h4>
                <div className="bg-white rounded-xl p-8 shadow-inner">
                  <div className="max-w-2xl">
                    <div className="text-[#1a0dab] text-xl font-medium hover:underline cursor-pointer mb-1 leading-tight">
                      {data.data.meta_optimization.suggested_title}
                    </div>
                    <div className="text-[#006621] text-sm mb-1 truncate">
                      {url} › ...
                    </div>
                    <div className="text-[#545454] text-sm leading-relaxed">
                      {data.data.meta_optimization.suggested_description}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Backlink Checker Specialized UI */}
          {toolName === "Backlink Checker" && data.data?.referring_domains && (
            <div className="glass-card p-10 rounded-[2.5rem] border-amber-500/10">
              <h4 className="text-xs uppercase tracking-[0.2em] text-amber-500 font-black mb-8">Referring Domain Intelligence Profile</h4>
              <div className="grid grid-cols-1 gap-4">
                {data.data.referring_domains.map((domainObj: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-6 bg-slate-900/50 rounded-2xl border border-white/5 group hover:border-amber-500/30 transition-all">
                    <div className="flex flex-col flex-grow">
                      <span className="text-white font-bold text-lg truncate max-w-[300px]">{domainObj.domain}</span>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Backlink Profile</span>
                        <div className="w-1 h-1 bg-slate-700 rounded-full"></div>
                        <span className="text-slate-400 text-[10px] font-medium">Acquisition Target</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-12">
                      <div className="flex flex-col items-center">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-3">Authority Trend</p>
                        <Sparkline data={domainObj.authority_history || []} />
                      </div>

                      <div className="text-right border-l border-slate-800 pl-12">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Authority</p>
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-black ${domainObj.authority >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>{domainObj.authority}</span>
                          <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${domainObj.authority >= 70 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                              style={{ width: `${domainObj.authority}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      <div className="text-right border-l border-slate-800 pl-12">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Perceived Difficulty</p>
                        <div className="flex items-center gap-4">
                          <KeywordBadge difficulty={domainObj.keyword_difficulty || domainObj.authority} />
                          <span className="text-white font-black text-sm">{domainObj.keyword_difficulty || Math.min(100, domainObj.authority + 10)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-card p-10 rounded-[2.5rem]">
              <h4 className="text-xs uppercase tracking-[0.2em] text-slate-500 font-black mb-8">Functional Metrics</h4>
              <div className="space-y-2">
                {Object.entries(data.data || {}).map(([key, val]: [string, any], idx) => {
                  if (['referring_domains', 'meta_optimization', 'speed_metrics', 'top_10_keywords'].includes(key)) return null;
                  return (
                    <div key={idx} className="flex justify-between items-center py-4 border-b border-slate-800/50 hover:bg-white/5 px-4 rounded-xl transition-colors">
                      <span className="text-slate-400 capitalize font-medium">{key.replace(/_/g, ' ')}</span>
                      <span className="text-white font-bold text-right ml-4">
                        {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="glass-card p-10 rounded-[2.5rem] border-emerald-500/10">
              <h4 className="text-xs uppercase tracking-[0.2em] text-slate-500 font-black mb-8">Optimization Steps</h4>
              <div className="space-y-4">
                {(data.recommendations || []).map((rec: string, idx: number) => (
                  <div key={idx} className="flex gap-5 p-6 bg-slate-900/40 rounded-3xl border border-white/5 hover:border-emerald-500/30 transition-all group">
                    <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-black shadow-inner group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">{idx + 1}</div>
                    <p className="text-slate-300 text-sm leading-relaxed">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SupportModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const email = "zohaibabbasi236@gmail.com";

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative glass-card w-full max-w-md rounded-[2.5rem] p-12 border border-white/10 shadow-2xl animate-in zoom-in duration-300">
        <button onClick={onClose} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <div className="text-center">
          <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 text-4xl border border-amber-500/20">📬</div>
          <h3 className="text-3xl font-bold mb-4">Direct Support</h3>
          <p className="text-slate-400 text-sm mb-10 leading-relaxed">Contact our engineering team for specialized audits or enterprise API access.</p>
          <div className="space-y-6">
            <div className="p-6 bg-slate-900/50 rounded-3xl border border-white/5 flex flex-col items-center gap-4">
              <span className="text-slate-200 font-bold text-lg select-all">{email}</span>
              <button 
                onClick={handleCopy}
                className={`px-6 py-2 rounded-full text-xs font-bold uppercase transition-all ${
                  copied ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {copied ? 'Copied to Clipboard' : 'Copy Email'}
              </button>
            </div>
            <a href={`mailto:${email}`} className="block w-full py-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl shadow-lg transition-all">Send Message</a>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [currentView, setCurrentView] = useState<ViewType>('audit');
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [state, setState] = useState<AppState>({
    isAnalyzing: false,
    error: null,
    result: null,
    toolResult: null,
  });

  const validateUrl = (input: string) => {
    if (!input.trim()) return "Please enter a website URL.";
    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/i;
    if (!urlPattern.test(input.trim())) return "Invalid URL format.";
    return null;
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const error = validateUrl(url);
    if (error) { setValidationError(error); return; }

    setValidationError(null);
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http')) formattedUrl = 'https://' + formattedUrl;

    setState({ ...state, isAnalyzing: true, error: null, result: null });
    setCurrentView('audit');

    try {
      const data = await analyzeWebsite(formattedUrl);
      setState(prev => ({ ...prev, isAnalyzing: false, error: null, result: data }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isAnalyzing: false, error: err.message || 'Analysis failed', result: null }));
    }
  };

  const openTool = (toolName: string) => {
    const error = validateUrl(url);
    if (error) {
      setValidationError(error);
      setCurrentView('audit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveTool(toolName);
  };

  const renderAuditView = () => (
    <>
      <div className="max-w-4xl mx-auto text-center mb-16 animate-in fade-in slide-in-from-bottom-6 duration-1000">
        <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter leading-[0.9]">
          Master Your <br />
          <span className="gold-gradient">SEO Alpha.</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
          Professional-grade intelligence for high-performance brands. Analyze traffic, keywords, and competitive roadmaps in seconds.
        </p>

        <form onSubmit={handleAnalyze} className="relative max-w-2xl mx-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Paste website URL (e.g. apple.com)"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (validationError) setValidationError(null);
              }}
              className={`w-full px-10 py-7 bg-slate-900 border ${
                validationError ? 'border-rose-500 ring-4 ring-rose-500/10' : 'border-slate-800 hover:border-slate-600'
              } rounded-[2rem] text-xl focus:outline-none focus:ring-4 focus:ring-amber-500/20 transition-all placeholder:text-slate-700 pr-48 shadow-2xl font-medium`}
            />
            <button
              type="submit"
              disabled={state.isAnalyzing}
              className="absolute right-3 top-3 bottom-3 px-12 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-3xl transition-all disabled:opacity-50 flex items-center gap-3 shadow-xl shadow-amber-500/10 active:scale-95"
            >
              {state.isAnalyzing ? (
                <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin"></div>
              ) : 'Run Audit'}
            </button>
          </div>
          {validationError && <p className="text-rose-400 text-sm mt-4 font-bold text-left ml-6 animate-pulse">{validationError}</p>}
        </form>

        {state.error && (
          <div className="mt-12 p-8 bg-rose-500/10 border border-rose-500/20 rounded-3xl text-rose-400 text-sm max-w-2xl mx-auto flex items-center gap-4">
            <span className="text-2xl">⚠️</span>
            <span className="text-left font-medium">{state.error}</span>
          </div>
        )}
      </div>

      {!state.result && !state.isAnalyzing && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto py-12">
          {[
            { title: "Traffic Engine", desc: "Deep visibility into global visit volumes and user behavior analytics.", icon: "📊" },
            { title: "SEO Core Health", desc: "Sub-second technical audits across performance and accessibility markers.", icon: "🛡️" },
            { title: "Growth Alpha", desc: "AI-generated roadmaps to identify and dominate market gaps.", icon: "🎯" }
          ].map((feature, i) => (
            <div key={i} className="p-12 glass-card rounded-[3rem] text-center hover:translate-y-[-12px] transition-all duration-500 group border-white/5 hover:border-amber-500/30">
              <div className="text-6xl mb-8 group-hover:scale-110 transition-transform duration-500">{feature.icon}</div>
              <h4 className="text-2xl font-bold mb-4 tracking-tight group-hover:text-amber-500 transition-colors">{feature.title}</h4>
              <p className="text-slate-500 leading-relaxed text-sm font-medium">{feature.desc}</p>
            </div>
          ))}
        </div>
      )}

      {state.isAnalyzing && (
        <div className="flex flex-col items-center justify-center py-32 space-y-10">
          <div className="relative w-32 h-32">
            <div className="absolute inset-0 border-[8px] border-slate-900 rounded-full"></div>
            <div className="absolute inset-0 border-[8px] border-amber-500 border-t-transparent rounded-full animate-spin shadow-[0_0_30px_rgba(245,158,11,0.2)]"></div>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black text-white mb-3">Engaging Intelligence</p>
            <p className="text-slate-500 max-w-sm mx-auto font-medium">Synchronizing global SEO datasets and calculating ranking signals...</p>
          </div>
        </div>
      )}

      {state.result && <Dashboard result={state.result} />}
    </>
  );

  const renderToolsView = () => {
    if (activeTool && url) {
      return <ToolWorkspace toolName={activeTool} url={url} onBack={() => setActiveTool(null)} />;
    }

    return (
      <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
        <div className="mb-16">
          <h2 className="text-5xl font-black mb-4 tracking-tighter leading-tight">Elite <span className="text-amber-500">Utility Workspace</span></h2>
          <p className="text-slate-400 max-w-2xl font-medium text-lg">Specialized sub-systems for deep technical optimization. Select a tool to begin focused analysis.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { name: "Keyword Explorer", desc: "Analyze exactly 10 ranking keywords by difficulty and search volume.", icon: "🔑" },
            { name: "Backlink Checker", desc: "Authority profiling and toxic link detection with difficulty scores.", icon: "🔗" },
            { name: "Meta Tag Optimizer", desc: "CTR-focused AI optimizations for SERP snippets.", icon: "🏷️" },
            { name: "Site Speed Audit", desc: "Technical dive into Core Web Vitals and LCP metrics.", icon: "⚡" },
            { name: "Content Grader", desc: "Semantic relevance and authority (E-E-A-T) scoring.", icon: "📚" },
            { name: "Mobile Usability", desc: "Responsive UX and viewport meta auditing.", icon: "📱" }
          ].map((tool, i) => (
            <div 
              key={i} 
              onClick={() => openTool(tool.name)}
              className="glass-card p-10 rounded-[2.5rem] group hover:border-amber-500/50 transition-all cursor-pointer relative overflow-hidden active:scale-95 duration-300"
            >
              <div className="flex justify-between items-start mb-8">
                <span className="text-5xl group-hover:scale-110 transition-transform duration-500">{tool.icon}</span>
                <span className="px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">ACTIVE</span>
              </div>
              <h4 className="text-2xl font-bold mb-4 tracking-tight group-hover:text-amber-500 transition-colors">{tool.name}</h4>
              <p className="text-slate-500 leading-relaxed mb-10 font-medium text-sm">{tool.desc}</p>
              <div className="flex items-center gap-3 text-xs font-black text-amber-500 uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-500">
                Activate Module
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView} onSupportClick={() => setIsSupportOpen(true)}>
      {currentView === 'audit' && renderAuditView()}
      {currentView === 'tools' && renderToolsView()}
      {currentView === 'competitors' && (
        <div className="max-w-6xl mx-auto py-24 text-center">
          <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-10 text-5xl shadow-inner border border-white/5">🛡️</div>
          <h2 className="text-4xl font-black mb-6">Market Benchmark Protocol</h2>
          <p className="text-slate-500 max-w-xl mx-auto mb-12 text-lg font-medium leading-relaxed">Baseline your performance against industry leaders to reveal untapped traffic opportunities and strategy gaps.</p>
          <button onClick={() => setCurrentView('audit')} className="px-12 py-5 bg-amber-500 text-slate-950 font-black rounded-2xl hover:bg-amber-400 transition-all shadow-2xl active:scale-95">Run Analysis First</button>
        </div>
      )}
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </Layout>
  );
};

export default App;
