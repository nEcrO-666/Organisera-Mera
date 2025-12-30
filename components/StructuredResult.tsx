
import React, { useState } from 'react';
import { ExtractionResult, StructuredItem } from '../types';
import { exportResult, ExportFormat } from '../services/exportService';

interface Props {
  result: ExtractionResult;
}

const StructuredResult: React.FC<Props> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'structured' | 'raw'>('structured');
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'link' | 'json' | 'raw'>('idle');

  const CONFIDENCE_THRESHOLD = 85;
  const isLowConfidence = result.confidenceScore < CONFIDENCE_THRESHOLD;

  const copyToClipboard = (text: string, type: 'link' | 'json' | 'raw') => {
    navigator.clipboard.writeText(text);
    setCopyStatus(type);
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const copyLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('resultId', result.id);
    copyToClipboard(url.toString(), 'link');
  };

  const groupedData = result.structuredData.reduce((acc: Record<string, StructuredItem[]>, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, StructuredItem[]>);

  const swedishDate = new Intl.DateTimeFormat('sv-SE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(result.timestamp));

  const handleExport = async (format: ExportFormat) => {
    await exportResult(result, format);
    setIsExportMenuOpen(false);
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500';
    if (score >= 80) return 'text-amber-500';
    return 'text-red-500';
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Confidence Warning Banner */}
      {isLowConfidence && (
        <div className="bg-amber-50 border-b border-amber-100 px-6 py-3 flex items-center gap-3 animate-in slide-in-from-top duration-300">
          <div className="bg-amber-100 p-1.5 rounded-lg text-amber-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <div>
            <p className="text-xs font-black text-amber-800 uppercase tracking-wide">Låg tillförlitlighet ({result.confidenceScore}%)</p>
            <p className="text-[10px] text-amber-600 font-medium leading-tight">Analysen kan innehålla felaktigheter på grund av mediakvalitet. Vänligen granska resultatet manuellt.</p>
          </div>
        </div>
      )}

      {/* Result Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-bold text-slate-900">{result.fileName}</h3>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
              {swedishDate}
            </span>
            <div className={`flex items-center gap-1 ml-2 ${getConfidenceColor(result.confidenceScore)}`}>
               <div className={`w-1.5 h-1.5 rounded-full bg-current ${result.confidenceScore < CONFIDENCE_THRESHOLD ? 'animate-pulse' : ''}`} />
               <span className="text-[10px] font-black uppercase tracking-widest">{result.confidenceScore}%</span>
            </div>
          </div>
          <p className="text-sm text-slate-500 italic">“{result.summary}”</p>
        </div>
        
        <div className="flex items-center flex-wrap gap-2 md:gap-3">
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('structured')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'structured' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Data
            </button>
            <button
              onClick={() => setActiveTab('raw')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'raw' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              OCR
            </button>
          </div>

          <button
            onClick={copyLink}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg border transition-all shadow-sm ${
              copyStatus === 'link' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            {copyStatus === 'link' ? 'Kopierad!' : 'Kopiera länk'}
          </button>

          <div className="relative">
            <button
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Exportera
            </button>

            {isExportMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-[110]" 
                  onClick={() => setIsExportMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-[120] py-2 animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-[80vh]">
                  <div className="px-3 py-1 mb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dokumentformat</span>
                  </div>
                  <button onClick={() => handleExport('pdf')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-red-500" /> PDF Dokument (.pdf)
                  </button>
                  <button onClick={() => handleExport('md')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-blue-400" /> Markdown (.md)
                  </button>
                  <button onClick={() => handleExport('html')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-orange-400" /> HTML Sida (.html)
                  </button>
                  <button onClick={() => handleExport('latex')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-purple-400" /> LaTeX (.tex)
                  </button>
                  <button onClick={() => handleExport('txt')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-slate-400" /> Textfil (.txt)
                  </button>
                  
                  <div className="border-t border-slate-100 my-2 pt-2 px-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data & Arkiv</span>
                  </div>
                  <button onClick={() => handleExport('zip')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" /> ZIP Arkiv (.zip)
                  </button>
                  <button onClick={() => handleExport('json')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-yellow-400" /> JSON
                  </button>
                  <button onClick={() => handleExport('csv')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-green-400" /> Excel / CSV
                  </button>
                  <button onClick={() => handleExport('yaml')} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" /> YAML
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 min-h-[300px]">
        {activeTab === 'structured' ? (
          <div className="space-y-8">
            {Object.keys(groupedData).length > 0 ? (
              Object.entries(groupedData).map(([category, items]) => (
                <div key={category} className="space-y-3">
                  <h4 className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.2em] px-1">
                    {category}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {items.map((item, idx) => (
                      <div key={idx} className={`p-4 rounded-xl border transition-colors flex flex-col ${isLowConfidence ? 'bg-amber-50/30 border-amber-100 hover:border-amber-300' : 'bg-slate-50 border-slate-100 hover:border-indigo-100'}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase">{item.label}</span>
                          {isLowConfidence && <span className="text-[8px] font-black text-amber-500 uppercase tracking-tighter">Verifiera</span>}
                        </div>
                        <span className="text-sm font-medium text-slate-700 break-words">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-slate-400 italic">
                Ingen strukturerad data kunde identifieras i denna fil.
              </div>
            )}
            
            <div className="flex justify-end pt-4">
              <button 
                onClick={() => copyToClipboard(JSON.stringify(result.structuredData, null, 2), 'json')}
                className={`text-xs font-semibold hover:underline flex items-center gap-1 transition-colors ${
                  copyStatus === 'json' ? 'text-emerald-600' : 'text-indigo-600'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                {copyStatus === 'json' ? 'Kopierad!' : 'Kopiera JSON'}
              </button>
            </div>
          </div>
        ) : (
          <div className="relative group">
            <div className={`rounded-xl p-6 font-mono text-sm leading-relaxed max-h-[500px] overflow-y-auto whitespace-pre-wrap border shadow-inner ${isLowConfidence ? 'bg-amber-50 text-amber-900 border-amber-200' : 'bg-slate-900 text-slate-300 border-slate-800'}`}>
              {result.rawText || "Ingen text kunde extraheras."}
            </div>
            {isLowConfidence && (
              <div className="mt-4 flex items-center gap-2 text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100 text-[11px] font-bold">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Varning: Kvaliteten på den extraherade texten är låg. Kontrollera stavfel.
              </div>
            )}
            <button 
              onClick={() => copyToClipboard(result.rawText, 'raw')}
              className={`absolute top-4 right-4 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100 ${
                copyStatus === 'raw' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Kopiera allt"
            >
              {copyStatus === 'raw' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StructuredResult;
