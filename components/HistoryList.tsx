
import React from 'react';
import { ExtractionResult, MediaType } from '../types';

interface Props {
  history: ExtractionResult[];
  onSelect: (res: ExtractionResult) => void;
  onClear: () => void;
  activeId?: string;
}

const HistoryList: React.FC<Props> = ({ history, onSelect, onClear, activeId }) => {
  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('sv-SE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(timestamp));
  };

  const getTypeBadge = (type: MediaType) => {
    switch (type) {
      case 'image': return 'bg-blue-100 text-blue-700';
      case 'audio': return 'bg-purple-100 text-purple-700';
      case 'voice': return 'bg-rose-100 text-rose-700';
      case 'video': return 'bg-orange-100 text-orange-700';
      case 'zip': return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getTypeLabel = (type: MediaType) => {
    switch (type) {
      case 'image': return 'BILD/DOK';
      case 'audio': return 'LJUD';
      case 'voice': return 'RÖST';
      case 'video': return 'VIDEO';
      case 'zip': return 'ZIP/ARKIV';
      // Added string cast to resolve TS error where type is inferred as 'never' due to exhaustive switch
      default: return (type as string).toUpperCase();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col max-h-[calc(100vh-10rem)] overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Arkiv & Minne
        </h3>
        {history.length > 0 && (
          <button 
            onClick={onClear}
            className="text-[10px] text-slate-400 hover:text-red-500 transition-colors uppercase font-bold tracking-tighter"
          >
            Rensa historik
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {history.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <p className="text-slate-400 text-sm italic">Inga sparade analyser.</p>
          </div>
        ) : (
          history.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className={`w-full text-left p-3 rounded-xl transition-all border ${
                activeId === item.id 
                  ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-500/10' 
                  : 'bg-white border-transparent hover:border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${getTypeBadge(item.mediaType)}`}>
                  {getTypeLabel(item.mediaType)}
                </span>
                <span className="text-[10px] text-slate-400">
                  {formatDate(item.timestamp)}
                </span>
              </div>
              <h4 className="text-xs font-semibold text-slate-800 truncate mb-1">{item.fileName}</h4>
              <p className="text-[11px] text-slate-500 line-clamp-2">{item.summary}</p>
            </button>
          ))
        )}
      </div>
      
      <div className="p-4 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 text-center leading-relaxed">
        Analyserna sparas lokalt för att bibehålla kontext mellan sessioner.
      </div>
    </div>
  );
};

export default HistoryList;
