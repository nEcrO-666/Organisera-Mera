
import React, { useState } from 'react';
import { Project, ExtractionResult, MediaType } from '../types';
import MediaProcessor from './MediaProcessor';
import ProjectChat from './ProjectChat';

interface Props {
  project: Project;
  isProcessing: boolean;
  view: 'files' | 'chat';
  onViewChange: (view: 'files' | 'chat') => void;
  onUpload: (files: File[], type: MediaType) => void;
  onSendMessage: (text: string) => void;
  onSelectFile: (file: ExtractionResult) => void;
}

const ProjectWorkspace: React.FC<Props> = ({ 
  project, 
  isProcessing, 
  view,
  onViewChange,
  onUpload, 
  onSendMessage, 
  onSelectFile 
}) => {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const getMediaTypeStyles = (type: MediaType) => {
    switch (type) {
      case 'image':
        return {
          label: 'Bild',
          bg: 'bg-blue-50 text-blue-600 border-blue-100',
          icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        };
      case 'audio':
        return {
          label: 'Ljud',
          bg: 'bg-purple-50 text-purple-600 border-purple-100',
          icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        };
      case 'voice':
        return {
          label: 'Röst',
          bg: 'bg-rose-50 text-rose-600 border-rose-100',
          icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        };
      case 'video':
        return {
          label: 'Video',
          bg: 'bg-orange-50 text-orange-600 border-orange-100',
          icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        };
      case 'zip':
        return {
          label: 'Arkiv',
          bg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        };
      default:
        return {
          label: 'Fil',
          bg: 'bg-slate-50 text-slate-600 border-slate-100',
          icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        };
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-600 text-white p-2.5 rounded-2xl shadow-lg shadow-indigo-600/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
             </div>
             <h1 className="text-4xl font-black text-slate-900 tracking-tight">{project.name}</h1>
          </div>
          
          <div className="hidden xl:flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
            <button 
              onClick={() => setLayout('grid')}
              className={`p-2 rounded-lg transition-all ${layout === 'grid' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              title="Rutnät"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            </button>
            <button 
              onClick={() => setLayout('list')}
              className={`p-2 rounded-lg transition-all ${layout === 'list' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              title="Lista"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
            </button>
          </div>
        </div>
        <p className="text-slate-500 font-medium ml-14">{project.description}</p>
      </div>

      <div className="flex items-center gap-2 xl:hidden p-1 bg-white border border-slate-200 rounded-2xl w-full">
         <button 
           onClick={() => onViewChange('files')}
           className={`flex-1 py-3 text-sm font-black rounded-xl transition-all flex items-center justify-center gap-2 ${view === 'files' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-500 hover:bg-slate-50'}`}
         >
           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9l-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
           Filer
         </button>
         <button 
           onClick={() => onViewChange('chat')}
           className={`flex-1 py-3 text-sm font-black rounded-xl transition-all flex items-center justify-center gap-2 ${view === 'chat' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-500 hover:bg-slate-50'}`}
         >
           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
           AI Chat
         </button>
      </div>

      {view === 'files' ? (
        <div className="space-y-10">
          <section className="bg-white rounded-[2.5rem] p-6 md:p-10 border border-slate-200 shadow-xl shadow-slate-200/40">
            <div className="flex items-center gap-3 mb-8">
              <h2 className="text-xl font-black text-slate-900">Lägg till i projektet</h2>
              <div className="h-px bg-slate-100 flex-1"></div>
            </div>
            <MediaProcessor onProcess={onUpload} isProcessing={isProcessing} />
          </section>

          <div className={layout === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-3"}>
            {project.files.map(f => {
              const styles = getMediaTypeStyles(f.mediaType);
              
              if (layout === 'grid') {
                return (
                  <button 
                    key={f.id}
                    onClick={() => onSelectFile(f)}
                    className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:border-indigo-300 transition-all text-left flex flex-col group relative overflow-hidden active:scale-95"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-110 ${styles.bg}`}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {styles.icon}
                        </svg>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Intl.DateTimeFormat('sv-SE').format(new Date(f.timestamp))}</span>
                        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase mt-1 ${f.confidenceScore >= 85 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {f.confidenceScore}%
                        </span>
                      </div>
                    </div>
                    <div className="mb-2">
                       <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${styles.bg} border-0`}>{styles.label}</span>
                    </div>
                    <h3 className="font-black text-slate-900 text-lg truncate mb-2 group-hover:text-indigo-600 transition-colors">{f.fileName}</h3>
                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed font-medium">{f.summary}</p>
                  </button>
                );
              }

              // List Layout Item
              return (
                <button 
                  key={f.id}
                  onClick={() => onSelectFile(f)}
                  className="w-full bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all text-left flex items-center gap-6 group active:scale-[0.99]"
                >
                  <div className={`w-14 h-14 shrink-0 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-105 ${styles.bg}`}>
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {styles.icon}
                    </svg>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-black text-slate-900 text-base truncate group-hover:text-indigo-600 transition-colors">{f.fileName}</h3>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${styles.bg} border-0`}>{styles.label}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate font-medium">{f.summary}</p>
                  </div>

                  <div className="hidden md:flex flex-col items-end shrink-0 gap-1 px-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Intl.DateTimeFormat('sv-SE').format(new Date(f.timestamp))}</span>
                    <div className="flex items-center gap-1.5">
                       <div className={`w-1.5 h-1.5 rounded-full ${f.confidenceScore >= 85 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                       <span className="text-[10px] font-bold text-slate-600">{f.confidenceScore}% Kvalitet</span>
                    </div>
                  </div>
                  
                  <div className="p-2 text-slate-300 group-hover:text-indigo-600 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </button>
              );
            })}
            {project.files.length === 0 && (
              <div className="col-span-full py-24 text-center bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem]">
                <div className="bg-slate-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300">
                   <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                </div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Dra filer hit för att starta projektet</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <ProjectChat 
          history={project.chatHistory} 
          onSend={onSendMessage} 
          hasFiles={project.files.length > 0} 
        />
      )}
    </div>
  );
};

export default ProjectWorkspace;
