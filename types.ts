
export type MediaType = 'image' | 'audio' | 'video' | 'voice' | 'zip';

export interface StructuredItem {
  label: string;
  value: string;
  category: string;
}

export interface ExtractionResult {
  id: string;
  timestamp: number;
  fileName: string;
  mediaType: MediaType;
  rawText: string;
  structuredData: StructuredItem[];
  summary: string;
  confidenceScore: number; // Score from 0 to 100
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  files: ExtractionResult[];
  chatHistory: ChatMessage[];
  createdAt: number;
}

export interface AppState {
  projects: Project[];
  activeProjectId: string | null;
  history: ExtractionResult[]; // Global unsorted history
  isProcessing: boolean;
  currentResult: ExtractionResult | null;
  error: string | null;
}
