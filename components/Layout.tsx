
import React from 'react';

export type ViewType = 'audit' | 'tools' | 'competitors';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  onSupportClick: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate, onSupportClick }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 right-0 z-50 glass-card px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigate('audit')}>
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-bold text-slate-900 shadow-lg shadow-amber-500/20">S</div>
          <span className="text-xl font-bold tracking-tight">SEO<span className="text-amber-500">lytics</span></span>
        </div>
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
          <button 
            onClick={() => onNavigate('audit')}
            className={`transition-colors py-1 border-b-2 ${currentView === 'audit' ? 'text-white border-amber-500' : 'text-slate-400 border-transparent hover:text-white'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => onNavigate('tools')}
            className={`transition-colors py-1 border-b-2 ${currentView === 'tools' ? 'text-white border-amber-500' : 'text-slate-400 border-transparent hover:text-white'}`}
          >
            SEO Tools
          </button>
          <button 
            onClick={() => onNavigate('competitors')}
            className={`transition-colors py-1 border-b-2 ${currentView === 'competitors' ? 'text-white border-amber-500' : 'text-slate-400 border-transparent hover:text-white'}`}
          >
            Competitors
          </button>
          <button 
            onClick={onSupportClick}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-md transition-all border border-slate-700"
          >
            Support
          </button>
        </nav>
      </header>
      <main className="flex-grow pt-24 px-6 pb-12">
        {children}
      </main>
      <footer className="py-8 px-6 border-t border-slate-800 text-center text-slate-500 text-sm bg-slate-950/50">
        © 2024 SEOlytics Intelligence Systems. Powered by Gemini 3.
      </footer>
    </div>
  );
};
