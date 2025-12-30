
import React, { useRef, useState, useEffect } from 'react';
import { MediaType } from '../types';

interface Props {
  onProcess: (files: File[], type: MediaType) => void;
  isProcessing: boolean;
}

const steps = [
  "Analyserar filstorlek...",
  "Delar upp stora filer i segment...",
  "Dekrypterar innehåll...",
  "Kör OCR-skanning...",
  "Identifierar juridisk data...",
  "Transkriberar röst...",
  "Färdigställer segment...",
  "Slår ihop till ett dokument..."
];

const MediaProcessor: React.FC<Props> = ({ onProcess, isProcessing }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: number;
    if (isProcessing) {
      setCurrentStep(0);
      setProgress(5);
      interval = window.setInterval(() => {
        setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
        setProgress((prev) => {
          if (prev >= 98) return 98;
          return prev + Math.random() * 8;
        });
      }, 1500);
    } else {
      setProgress(0);
      setCurrentStep(0);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    // We handle them as a batch. 
    // We assume the type based on the first file or common extension
    const fileArray = Array.from(files);
    const firstFile = fileArray[0];
    
    let type: MediaType = 'image';
    if (firstFile.type === 'application/zip' || firstFile.name.endsWith('.zip')) type = 'zip';
    else if (firstFile.type.startsWith('audio/')) type = 'audio';
    else if (firstFile.type.startsWith('video/')) type = 'video';
    else if (firstFile.type.startsWith('image/')) type = 'image';
    
    onProcess(fileArray, type);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div 
        className={`relative group cursor-pointer border-4 border-dashed rounded-[2.5rem] p-8 md:p-12 lg:p-16 flex flex-col items-center justify-center transition-all duration-500 min-h-[320px] ${
          dragActive 
            ? 'border-indigo-600 bg-indigo-50/50 scale-[1.02] shadow-2xl shadow-indigo-600/10' 
            : 'border-slate-200 hover:border-indigo-400 bg-slate-50/50'
        } ${isProcessing ? 'pointer-events-none overflow-hidden' : 'hover:bg-slate-50'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          multiple
          className="hidden" 
          accept="image/*,audio/*,video/*,application/pdf,application/zip,.zip"
          onChange={onFileChange}
        />
        
        {isProcessing ? (
          <div className="w-full max-w-lg flex flex-col items-center text-center z-10 animate-in fade-in zoom-in duration-500">
            {/* Visual Scanner Animation */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="w-full h-1/2 bg-gradient-to-b from-indigo-500/0 via-indigo-500/10 to-indigo-500/0 absolute top-0 animate-[scan_3s_ease-in-out_infinite]" />
            </div>

            <div className="relative mb-10">
              <svg className="w-24 h-24 md:w-32 md:h-32 text-indigo-600 animate-pulse" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-10" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-black text-indigo-600 text-lg md:text-xl">
                {Math.round(progress)}%
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                {steps[currentStep]}
              </h3>
              <div className="flex items-center gap-2 justify-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping"></span>
                OmniEngine™ Bearbetar Batch...
              </div>
            </div>

            <div className="w-full mt-10 h-3 bg-slate-200/50 rounded-full overflow-hidden p-0.5 border border-slate-200 shadow-inner">
              <div 
                className="h-full bg-indigo-600 rounded-full transition-all duration-700 ease-out shadow-[0_0_15px_rgba(79,70,229,0.6)]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mx-auto w-20 h-20 md:w-28 md:h-28 bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 border border-slate-100 relative">
              <svg className="w-10 h-10 md:w-14 md:h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <div className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg">
                MULTI
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                Släpp <span className="text-indigo-600">upp till 5 filer</span>
              </h3>
              <p className="text-slate-500 font-medium max-w-md mx-auto leading-relaxed">
                Stora filer (upp till 200MB) delas automatiskt upp för optimal transkribering och OCR.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <span className="px-4 py-2 bg-white rounded-full text-[10px] font-black text-slate-400 uppercase border border-slate-200 tracking-widest shadow-sm">Max 200MB/Fil</span>
              <span className="px-4 py-2 bg-white rounded-full text-[10px] font-black text-slate-400 uppercase border border-slate-200 tracking-widest shadow-sm">Auto-Chunking</span>
              <span className="px-4 py-2 bg-white rounded-full text-[10px] font-black text-slate-400 uppercase border border-slate-200 tracking-widest shadow-sm">Smart Batch</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white border border-slate-200 p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-slate-50 transition-all hover:shadow-md group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Kamera</span>
        </button>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white border border-slate-200 p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-slate-50 transition-all hover:shadow-md group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Ljud</span>
        </button>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white border border-slate-200 p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-slate-50 transition-all hover:shadow-md group"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Video</span>
        </button>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white border border-slate-200 p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-slate-50 transition-all hover:shadow-md group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">ZIP</span>
        </button>
      </div>
    </div>
  );
};

export default MediaProcessor;
