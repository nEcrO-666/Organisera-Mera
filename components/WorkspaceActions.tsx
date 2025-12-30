
import React from 'react';
import { Project, ExtractionResult } from '../types';

interface Props {
  activeProject: Project | null;
  activeResult: ExtractionResult | null;
  onAddFiles: () => void;
  onToggleChat: () => void;
  onExport: () => void;
  onClearHistory?: () => void;
  view: 'files' | 'chat';
}

const WorkspaceActions: React.FC<Props> = ({ 
  activeProject, 
  activeResult, 
  onAddFiles, 
  onToggleChat, 
  onExport,
  onClearHistory,
  view
}) => {
  return (
    <aside className="hidden xl:flex w-80 bg-white border-l border-slate-200 flex-col overflow-y-auto scrollbar-hide">
      <div className="p-6 space-y-8">
        {/* Context Header */}
        <div>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Verktyg & Åtgärder</h3>
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase mb-1">Aktiv vy</p>
            <p className="text-sm font-black text-indigo-600 truncate">
              {activeProject ? `Projekt: ${activeProject.name}` : 'Global Historik'}
            </p>
          </div>
        </div>

        {/* Primary Actions */}
        <div className="space-y-3">
          {activeProject && (
            <>
              <button 
                onClick={onAddFiles}
                className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                Lägg till filer
              </button>
              
              <button 
                onClick={onToggleChat}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm border transition-all active:scale-95 ${
                  view === 'chat' 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                {view === 'chat' ? 'Visa Filer' : 'Öppna AI Chat'}
              </button>
            </>
          )}

          <div className="pt-2">
             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Batch Hantering</h4>
             <button 
                onClick={onExport}
                disabled={!activeProject || activeProject.files.length === 0}
                className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Batch Export (ZIP)
              </button>
              <button 
                onClick={onAddFiles}
                className="mt-2 w-full flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                Batch Import (ZIP)
              </button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="space-y-4">
          <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
            <h4 className="text-[10px] font-black text-indigo-600 uppercase mb-2">Projekt Statik</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Filer</p>
                <p className="text-lg font-black text-slate-900">{activeProject ? activeProject.files.length : 'N/A'}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">OCR Kvalitet</p>
                <p className="text-lg font-black text-slate-900">
                  {activeProject && activeProject.files.length > 0 
                    ? `${Math.round(activeProject.files.reduce((a,b) => a + b.confidenceScore, 0) / activeProject.files.length)}%` 
                    : '-%'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Download Section */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Ladda ner OmniExtract</h3>
          
          <div className="grid grid-cols-1 gap-2">
            <a href="#" className="flex items-center gap-3 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-black transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.1 2.48-1.34.03-1.77-.79-3.29-.79-1.53 0-1.99.76-3.27.82-1.31.05-2.31-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
              <div className="text-left">
                <p className="text-[8px] uppercase font-bold opacity-60 leading-none">Download on the</p>
                <p className="text-sm font-bold leading-tight">App Store</p>
              </div>
            </a>
            
            <a href="#" className="flex items-center gap-3 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-black transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.523 15.3414L20.355 12.1567L17.523 8.97184V15.3414ZM16.315 16.7027L12.564 20.4537L4.739 12.6287L16.315 16.7027ZM16.315 7.61099L4.739 11.685L12.564 3.93399L16.315 7.61099ZM3.645 11.0664L15.341 4.77039V19.5474L3.645 13.2514V11.0664Z"/></svg>
              <div className="text-left">
                <p className="text-[8px] uppercase font-bold opacity-60 leading-none">Get it on</p>
                <p className="text-sm font-bold leading-tight">Google Play</p>
              </div>
            </a>

            <a href="#" className="flex items-center gap-3 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-black transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M0 3.449L9.75 2.1V11.25H0V3.449zm0 8.551h9.75v9.15L0 19.8V12zm10.5-9.849L24 0v11.25H10.5V2.151zM10.5 12h13.5V24l-13.5-1.8V12z"/></svg>
              <div className="text-left">
                <p className="text-[8px] uppercase font-bold opacity-60 leading-none">Download from</p>
                <p className="text-sm font-bold leading-tight">Windows Store</p>
              </div>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <a href="#" className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
              <span className="text-[10px] font-black text-slate-400 mb-1">macOS</span>
              <span className="text-xs font-bold text-slate-800">Intel Based</span>
            </a>
            <a href="#" className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
              <span className="text-[10px] font-black text-slate-400 mb-1">macOS</span>
              <span className="text-xs font-bold text-slate-800">Apple Silicon</span>
            </a>
          </div>

          <div className="space-y-2">
            <a href="#" className="flex items-center justify-between px-4 py-2 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                <span className="text-xs font-bold text-slate-700">GitHub Download</span>
              </div>
              <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </a>
            
            <a href="#" className="flex items-center justify-between px-4 py-2 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <span className="text-xs font-bold text-slate-700">CLI Installation</span>
              </div>
              <span className="text-[9px] bg-slate-300 text-slate-600 px-1.5 py-0.5 rounded font-black">V1.4</span>
            </a>

            <a href="#" className="flex items-center justify-between px-4 py-2 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-indigo-600">T:</span>
                <span className="text-xs font-bold text-slate-700">Termux Package</span>
              </div>
              <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </a>
          </div>
        </div>

        {/* Dangerous Actions */}
        {!activeProject && onClearHistory && (
          <div className="pt-4 border-t border-slate-100">
            <button 
              onClick={onClearHistory}
              className="w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              Rensa all historik
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default WorkspaceActions;
