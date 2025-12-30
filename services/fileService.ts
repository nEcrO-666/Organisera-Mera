
import { ExtractionResult, StructuredItem } from "../types";
import { summarizeFinal } from "./geminiService";

const MAX_FILE_SIZE = 200 * 1024 * 1024; // 200MB
const RECOMMENDED_CHUNK_SIZE = 50 * 1024 * 1024; // 50MB for optimal Gemini performance

export interface FileFragment {
  blob: Blob;
  index: number;
  total: number;
  originalName: string;
}

/**
 * Splits a file into smaller chunks if it exceeds the limit or for better processing.
 */
export function splitFile(file: File): FileFragment[] {
  if (file.size <= MAX_FILE_SIZE && file.size <= RECOMMENDED_CHUNK_SIZE) {
    return [{
      blob: file,
      index: 0,
      total: 1,
      originalName: file.name
    }];
  }

  const fragments: FileFragment[] = [];
  const chunkSize = RECOMMENDED_CHUNK_SIZE;
  const totalChunks = Math.ceil(file.size / chunkSize);

  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const chunkBlob = file.slice(start, end, file.type);
    
    fragments.push({
      blob: chunkBlob,
      index: i,
      total: totalChunks,
      originalName: file.name
    });
  }

  return fragments;
}

/**
 * Merges multiple extraction results into a single unified result.
 */
export async function mergeFragments(results: ExtractionResult[], originalName: string): Promise<ExtractionResult> {
  if (results.length === 1) return results[0];

  // Sort by timestamp or a hypothetical sequence index to ensure order
  const sorted = [...results].sort((a, b) => a.timestamp - b.timestamp);

  const combinedRawText = sorted.map(r => r.rawText).join('\n\n--- NÄSTA SEGMENT ---\n\n');
  
  // Merge structured data and remove duplicates if any (simple label+value check)
  const combinedStructured: StructuredItem[] = [];
  const seen = new Set<string>();

  sorted.forEach(r => {
    r.structuredData.forEach(item => {
      const key = `${item.label}:${item.value}`;
      if (!seen.has(key)) {
        combinedStructured.push(item);
        seen.add(key);
      }
    });
  });

  // Calculate average confidence score
  const avgConfidence = Math.round(
    sorted.reduce((acc, r) => acc + (r.confidenceScore || 0), 0) / sorted.length
  );

  // Generate a final master summary using Gemini
  const finalSummary = await summarizeFinal(sorted.map(r => r.summary).join(' '));

  return {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    fileName: originalName,
    mediaType: results[0].mediaType,
    rawText: combinedRawText,
    structuredData: combinedStructured,
    summary: finalSummary,
    confidenceScore: avgConfidence
  };
}
