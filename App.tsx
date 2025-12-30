
import React, { useState, useEffect } from 'react';
import { ExtractionResult, AppState, MediaType, Project, ChatMessage } from './types';
import { processFile, chatWithProject } from './services/geminiService';
import { unzipFile } from './services/zipService';
import { splitFile, mergeFragments } from './services/fileService';
import { exportProjectAsZip } from './services/exportService';
import Header from './components/Header';
import MediaProcessor from './components/MediaProcessor';
import HistoryList from './components/HistoryList';
import StructuredResult from './components/StructuredResult';
import ProjectWorkspace from './components/ProjectWorkspace';
import Sidebar from './components/Sidebar';
import WorkspaceActions from './components/WorkspaceActions';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    projects: [],
    activeProjectId: null,
    history: [],
    isProcessing: false,
    currentResult: null,
    error: null
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [workspaceView, setWorkspaceView] = useState<'files' | 'chat'>('files');
  const [batchProgress, setBatchProgress] = useState<{current: number, total: number} | null>(null);

  // Load from memory
  useEffect(() => {
    const saved = localStorage.getItem('omni_extract_data');
    if (saved) {
      try {
        setState(prev => ({ ...prev, ...JSON.parse(saved) }));
      } catch (e) { console.error(e); }
    }
  }, []);

  // Save to memory
  useEffect(() => {
    localStorage.setItem('omni_extract_data', JSON.stringify({
      projects: state.projects,
      history: state.history
    }));
  }, [state.projects, state.history]);

  const handleFileProcess = async (files: File | File[], mediaType: MediaType) => {
    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    const fileList = Array.isArray(files) ? files : [files];
    
    const limitedFileList = fileList.slice(0, 5);
    if (fileList.length > 5) {
      setState(prev => ({ ...prev, error: "Max 5 filer åt gången tillåts. Övriga ignorerades." }));
    }

    try {
      setBatchProgress({ current: 0, total: limitedFileList.length });
      
      for (let i = 0; i < limitedFileList.length; i++) {
        const file = limitedFileList[i];
        setBatchProgress({ current: i + 1, total: limitedFileList.length });
        
        if (mediaType === 'zip' || file.name.endsWith('.zip')) {
          const unzippedFiles = await unzipFile(file);
          for (const unzipped of unzippedFiles) {
            if (unzipped.size > 0) await handleLargeFileProcess(unzipped);
          }
        } else {
          await handleLargeFileProcess(file);
        }
      }
    } catch (err: any) {
      setState(prev => ({ ...prev, isProcessing: false, error: err.message }));
    } finally {
      setState(prev => ({ ...prev, isProcessing: false }));
      setBatchProgress(null);
    }
  };

  const handleLargeFileProcess = async (file: File) => {
    const fragments = splitFile(file);
    const results: ExtractionResult[] = [];

    for (const fragment of fragments) {
      const mediaType = detectMediaType(file);
      const reader = new FileReader();
      const data = await new Promise<string>(r => {
        reader.onload = () => r(reader.result as string);
        reader.readAsDataURL(fragment.blob);
      });

      const fragmentResult = await processFile(
        data, 
        fragment.blob.type || 'application/octet-stream', 
        fragment.total > 1 ? `${file.name} (Del ${fragment.index + 1}/${fragment.total})` : file.name, 
        mediaType
      );
      results.push(fragmentResult);
    }

    const finalResult = await mergeFragments(results, file.name);

    setState(prev => {
      const newHistory = [finalResult, ...prev.history];
      let newProjects = [...prev.projects];
      
      if (prev.activeProjectId) {
        newProjects = newProjects.map(p => 
          p.id === prev.activeProjectId ? { ...p, files: [finalResult, ...p.files] } : p
        );
      }

      return {
        ...prev,
        currentResult: finalResult,
        history: newHistory,
        projects: newProjects
      };
    });
  };

  const detectMediaType = (file: File): MediaType => {
    if (file.type.startsWith('audio/')) return 'audio';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('image/')) return 'image';
    return 'image';
  };

  const createProject = () => {
    const name = prompt("Projektnamn:");
    if (!name) return;
    const newProj: Project = {
      id: crypto.randomUUID(),
      name,
      description: "Projektmapp för samlad analys.",
      files: [],
      chatHistory: [],
      createdAt: Date.now()
    };
    setState(prev => ({ 
      ...prev, 
      projects: [newProj, ...prev.projects],
      activeProjectId: newProj.id 
    }));
    setIsSidebarOpen(false);
  };

  const handleSendMessage = async (text: string) => {
    if (!state.activeProjectId) return;
    const project = state.projects.find(p => p.id === state.activeProjectId);
    if (!project) return;

    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', text, timestamp: Date.now() };
    
    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => 
        p.id === state.activeProjectId ? { ...p, chatHistory: [...p.chatHistory, userMsg] } : p
      )
    }));

    const response = await chatWithProject(text, project.files, project.chatHistory);
    const aiMsg: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', text: response, timestamp: Date.now() };

    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => 
        p.id === state.activeProjectId ? { ...p, chatHistory: [...p.chatHistory, aiMsg] } : p
      )
    }));
  };

  const handleBatchExport = async () => {
    if (!state.activeProjectId) return;
    const project = state.projects.find(p => p.id === state.activeProjectId);
    if (project && project.files.length > 0) {
      await exportProjectAsZip(project);
    }
  };

  const activeProject = state.projects.find(p => p.id === state.activeProjectId);

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col text-slate-900 h-screen overflow-hidden">
      <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT SIDEBAR: Categories & Projects */}
        <Sidebar 
          isOpen={isSidebarOpen}
          projects={state.projects}
          activeProjectId={state.activeProjectId}
          onSelectProject={(id) => {
            setState(prev => ({ ...prev, activeProjectId: id, currentResult: null }));
            setIsSidebarOpen(false);
          }}
          onCreateProject={createProject}
          onSelectHistory={() => {
            setState(prev => ({ ...prev, activeProjectId: null, currentResult: null }));
            setIsSidebarOpen(false);
          }}
          onClose={() => setIsSidebarOpen(false)}
        />
        
        {/* CENTER COLUMN: Workspace */}
        <main className="flex-1 overflow-y-auto bg-slate-50/30">
          {batchProgress && (
            <div className="sticky top-0 z-[55] bg-indigo-600 text-white px-6 py-2 flex items-center justify-between text-xs font-bold shadow-lg">
               <div className="flex items-center gap-3">
                 <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                 Bearbetar kö: Fil {batchProgress.current} av {batchProgress.total}
               </div>
            </div>
          )}

          <div className="max-w-5xl mx-auto p-4 md:p-10 space-y-8">
            {state.activeProjectId ? (
              <ProjectWorkspace 
                project={activeProject!}
                view={workspaceView}
                onViewChange={setWorkspaceView}
                isProcessing={state.isProcessing}
                onUpload={handleFileProcess}
                onSendMessage={handleSendMessage}
                onSelectFile={(f) => setState(prev => ({ ...prev, currentResult: f }))}
              />
            ) : (
              <div className="space-y-10 max-w-4xl mx-auto">
                <div className="space-y-4">
                  <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-none">
                    Välkommen till <span className="text-indigo-600">OmniExtract</span>
                  </h1>
                  <p className="text-slate-500 font-medium max-w-xl">
                    Ladda upp media till din globala historik eller navigera till en projektmapp i menyn till vänster för samlad analys.
                  </p>
                </div>
                
                <section className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-xl shadow-slate-200/40">
                  <MediaProcessor onProcess={handleFileProcess} isProcessing={state.isProcessing} />
                </section>

                <div className="space-y-4">
                  <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest px-1">Senaste i Arkivet</h2>
                  <HistoryList 
                    history={state.history} 
                    onSelect={f => setState(prev => ({ ...prev, currentResult: f }))} 
                    onClear={() => setState(prev => ({ ...prev, history: [] }))} 
                    activeId={state.currentResult?.id} 
                  />
                </div>
              </div>
            )}
          </div>
        </main>

        {/* RIGHT SIDEBAR: Actions */}
        <WorkspaceActions 
          activeProject={activeProject || null}
          activeResult={state.currentResult}
          view={workspaceView}
          onAddFiles={() => document.querySelector('input[type="file"]')?.dispatchEvent(new MouseEvent('click'))}
          onToggleChat={() => setWorkspaceView(prev => prev === 'files' ? 'chat' : 'files')}
          onExport={handleBatchExport}
          onClearHistory={!state.activeProjectId ? () => setState(prev => ({...prev, history: []})) : undefined}
        />
      </div>

      {/* Fullscreen Result Modal */}
      {state.currentResult && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl relative border border-white/20">
            <button 
              onClick={() => setState(prev => ({ ...prev, currentResult: null }))} 
              className="absolute top-6 right-6 p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full z-10 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="overflow-y-auto h-full p-6 md:p-10 scrollbar-hide">
              <StructuredResult result={state.currentResult} />
            </div>
          </div>
        </div>
      )}

      {/* Global Error Notification */}
      {state.error && (
        <div className="fixed bottom-6 right-6 left-6 md:left-auto md:w-96 z-[110] bg-red-600 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-bottom-4">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <p className="text-sm font-medium">{state.error}</p>
          </div>
          <button onClick={() => setState(prev => ({ ...prev, error: null }))} className="p-1 hover:bg-white/20 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
