
import React from 'react';

interface Props {
  onMenuClick: () => void;
}

const Header: React.FC<Props> = ({ onMenuClick }) => {
  return (
    <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-[60]">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-2 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-indigo-600/20 rotate-3 group hover:rotate-0 transition-transform cursor-pointer">
              O
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg md:text-xl font-black text-slate-900 tracking-tight leading-none">OmniExtract <span className="text-indigo-600">AI</span></h1>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">Cross-Platform Intelligence</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button className="px-3 py-1.5 text-xs font-bold text-indigo-600 bg-white rounded-lg shadow-sm">SWE</button>
            <button className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">ENG</button>
          </div>
          
          <div className="flex items-center gap-2 md:gap-3">
             <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center">
                <svg className="w-5 h-5 md:w-6 md:h-6 text-slate-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
