
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { transcribeAudio } from '../services/geminiService';

interface Props {
  history: ChatMessage[];
  onSend: (text: string) => void;
  hasFiles: boolean;
}

const ProjectChat: React.FC<Props> = ({ history, onSend, hasFiles }) => {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  useEffect(() => {
    if (isRecording) {
      setRecordingTime(0);
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !hasFiles) return;
    onSend(input);
    setInput('');
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType });
        await handleAudioProcessing(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Kunde inte komma åt mikrofonen. Kontrollera behörigheter.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleAudioProcessing = async (blob: Blob) => {
    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          resolve(base64String);
        };
        reader.readAsDataURL(blob);
      });

      const base64Data = await base64Promise;
      const transcription = await transcribeAudio(base64Data, blob.type);
      
      if (transcription) {
        setInput(prev => prev ? `${prev} ${transcription}` : transcription);
      }
    } catch (err) {
      console.error("Transcription error:", err);
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col h-[70vh] overflow-hidden animate-in fade-in zoom-in-95 duration-500">
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 scrollbar-hide">
        {!hasFiles ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto opacity-50">
            <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <p className="text-slate-900 font-black text-lg mb-2">Assistenten behöver kontext</p>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">Ladda upp minst ett dokument till denna mapp innan du kan börja ställa frågor.</p>
          </div>
        ) : history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto">
            <div className="w-24 h-24 bg-indigo-50 rounded-[2rem] flex items-center justify-center mb-6 group">
              <svg className="w-12 h-12 text-indigo-600 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2 tracking-tight">Prata med mappen</h3>
            <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6">Ställ frågor som "Vem är svaranden?" eller "Sammanfatta beslutet". Du kan även använda röstinmatning!</p>
            <div className="flex flex-wrap justify-center gap-2">
               <button onClick={() => setInput("Vem är inblandad?")} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-500 tracking-wider transition-all">"Vem är inblandad?"</button>
               <button onClick={() => setInput("Sammanfatta alla filer.")} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-500 tracking-wider transition-all">"Sammanfatta allt"</button>
            </div>
          </div>
        ) : (
          history.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[85%] px-5 py-4 rounded-[1.5rem] text-sm leading-relaxed font-medium shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-600/20' 
                  : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'
              }`}>
                {msg.text}
                <div className={`text-[9px] mt-1 opacity-50 font-bold uppercase ${msg.role === 'user' ? 'text-indigo-100' : 'text-slate-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 md:p-6 border-t border-slate-100 bg-slate-50/50">
        {isRecording && (
          <div className="flex items-center justify-center gap-3 mb-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex gap-1 items-center">
              {[1, 2, 3, 4].map((i) => (
                <div 
                  key={i} 
                  className="w-1 bg-red-500 rounded-full animate-pulse" 
                  style={{ 
                    height: `${Math.random() * 16 + 8}px`,
                    animationDelay: `${i * 0.1}s` 
                  }} 
                />
              ))}
            </div>
            <span className="text-sm font-black text-red-600 font-mono tracking-tighter">
              {formatTime(recordingTime)}
            </span>
            <div className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
          <div className="relative flex-1">
            <input 
              type="text"
              value={input}
              disabled={!hasFiles || isTranscribing}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isTranscribing ? "Transkriberar röst..." : hasFiles ? "Skriv eller prata med AI..." : "Ladda upp filer först..."}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-5 pr-12 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all shadow-inner disabled:bg-slate-100 disabled:opacity-50"
            />
            {isTranscribing && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          <button 
            type="button"
            disabled={!hasFiles || isTranscribing}
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onMouseLeave={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            className={`p-4 rounded-2xl transition-all shadow-lg active:scale-90 flex items-center justify-center shrink-0 ${
              isRecording 
                ? 'bg-red-600 text-white shadow-red-600/30 ring-4 ring-red-600/20' 
                : 'bg-white text-slate-400 hover:text-indigo-600 border border-slate-200 shadow-slate-200/50'
            }`}
            title="Håll för att prata"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>

          <button 
            type="submit"
            disabled={!input.trim() || !hasFiles || isTranscribing}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white p-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/30 active:scale-95 shrink-0"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </button>
        </form>
        <div className="mt-2 text-center">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
             {isRecording ? "Släpp för att transkribera" : "Håll mikrofonen för röstinmatning"}
           </p>
        </div>
      </div>
    </div>
  );
};

export default ProjectChat;
