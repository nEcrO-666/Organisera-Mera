
import React from 'react';
import { Project } from '../types';

interface Props {
  isOpen: boolean;
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onSelectHistory: () => void;
  onClose: () => void;
}

const Sidebar: React.FC<Props> = ({ isOpen, projects, activeProjectId, onSelectProject, onCreateProject, onSelectHistory, onClose }) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[70] lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-[80] w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 transform
        lg:static lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6">
          <button 
            onClick={onCreateProject}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.25rem] py-4 px-4 flex items-center justify-center gap-3 font-bold transition-all shadow-xl shadow-indigo-600/20 active:scale-95 group"
          >
            <div className="bg-white/20 p-1 rounded-lg group-hover:rotate-90 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            </div>
            Ny Mapp / Projekt
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-4 space-y-8 scrollbar-hide">
          <div className="space-y-1">
            <button 
              onClick={onSelectHistory}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all ${!activeProjectId ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <div className={`p-2 rounded-xl ${!activeProjectId ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              </div>
              All Historik
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between px-4 mb-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Mina Mappar</h3>
              <div className="w-8 h-px bg-slate-100 flex-1 ml-4"></div>
            </div>
            
            <div className="space-y-1">
              {projects.length === 0 ? (
                <div className="px-4 py-8 text-center bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase leading-relaxed">Inga mappar ännu</p>
                </div>
              ) : (
                projects.map(p => (
                  <button
                    key={p.id}
                    onClick={() => onSelectProject(p.id)}
                    className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl transition-all group ${activeProjectId === p.id ? 'bg-indigo-50 text-slate-900 font-black' : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${activeProjectId === p.id ? 'bg-indigo-600 shadow-[0_0_8px_rgba(79,70,229,0.5)]' : 'bg-slate-300'}`}></div>
                      <span className="truncate text-sm">{p.name}</span>
                    </div>
                    <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      {p.files.length}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </nav>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="flex flex-col gap-4">
             <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
              AI-Synk Aktiv
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200 text-[10px] text-slate-500 leading-tight">
              Dina dokument är skyddade med OmniExtract Privacy™
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
