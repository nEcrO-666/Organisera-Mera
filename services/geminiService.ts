
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ExtractionResult, MediaType, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Process a file (image, video, audio) for OCR, transcription and data structuring.
 * Uses gemini-3-pro-preview for deep multimodal understanding.
 */
export async function processFile(
  fileData: string,
  mimeType: string,
  fileName: string,
  mediaType: MediaType,
  context?: string
): Promise<ExtractionResult> {
  // Using Pro for multimodal understanding (Image, Video, Audio)
  const model = "gemini-3-pro-preview"; 
  
  const prompt = `
    Task: Extract and structure data from this ${mediaType} file part.
    
    FEATURE FOCUS:
    - If IMAGE: Perform high-fidelity OCR and visual analysis.
    - If VIDEO: Understand temporal changes, key events, and spoken content.
    - If AUDIO: Transcribe precisely.
    
    SPECIAL INSTRUCTION: This application is optimized for Swedish language and Swedish Court Documents (Domstolshandlingar).
    
    1. Language: Identify the language. If it is Swedish, provide all output (labels, summary, values) in Swedish.
    2. Legal Extraction: If applicable, prioritize Målnummer, Domstol, Parter, Domslut, Datum, Lagrum.
    3. OCR/Transcription: Provide an accurate Swedish transcript.
    4. Categorization: Use categories like 'Juridik', 'Datum', 'Ekonomi', 'Personuppgifter'.
    5. Quality Check: Estimate a confidence score for the extraction/OCR quality on a scale of 0-100.
    6. Context: ${context || 'Ingen tidigare kontext'}.
    
    Return strictly JSON.
  `;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: fileData.split(',')[1], mimeType } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rawText: { type: Type.STRING },
          structuredData: { 
            type: Type.ARRAY, 
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.STRING },
                category: { type: Type.STRING }
              },
              required: ["label", "value", "category"]
            }
          },
          summary: { type: Type.STRING },
          confidenceScore: { type: Type.INTEGER, description: "A score from 0 to 100 representing confidence in OCR/extraction accuracy." }
        },
        required: ["rawText", "structuredData", "summary", "confidenceScore"]
      }
    }
  });

  const result = JSON.parse(response.text || '{}');

  return {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    fileName,
    mediaType,
    rawText: result.rawText,
    structuredData: result.structuredData,
    summary: result.summary,
    confidenceScore: result.confidenceScore || 0
  };
}

/**
 * Summarize chunks of text using gemini-3-flash-preview for speed.
 */
export async function summarizeFinal(combinedSummaries: string): Promise<string> {
  const model = "gemini-3-flash-preview";
  const prompt = `Här är flera korta sammanfattningar av delar från ett längre dokument/media:
  "${combinedSummaries}"
  
  Skapa en enda sammanhängande, professionell sammanfattning på svenska som täcker helheten. Max 4-5 meningar.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }]
  });

  return response.text?.trim() || "Kunde inte generera en sammanfattning.";
}

/**
 * Quick transcription of audio using gemini-3-flash-preview.
 */
export async function transcribeAudio(base64Data: string, mimeType: string): Promise<string> {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType } },
        { text: "Transkribera detta ljudklipp exakt till text på svenska. Returnera endast den transkriberade texten, ingenting annat." }
      ]
    }
  });
  return response.text?.trim() || "";
}

/**
 * Chat with the context of all project files.
 * Uses gemini-3-pro-preview with thinking mode for complex reasoning.
 */
export async function chatWithProject(
  message: string,
  projectFiles: ExtractionResult[],
  chatHistory: ChatMessage[]
): Promise<string> {
  const model = "gemini-3-pro-preview";

  const docContext = projectFiles.map((f, i) => `--- DOKUMENT ${i+1}: ${f.fileName} (Typ: ${f.mediaType}) ---\n${f.rawText}`).join('\n\n');
  const historyContext = chatHistory.map(m => `${m.role === 'user' ? 'Användare' : 'AI'}: ${m.text}`).join('\n');

  const prompt = `
    Du är en expert-AI-assistent som hjälper användaren att förstå sina dokument och media (bilder, video, ljud).
    
    Här är dokumenten/transkriberingarna i det aktuella projektet:
    ${docContext}

    Tidigare konversation:
    ${historyContext}

    Användarens fråga: "${message}"

    Svara på svenska. Använd din förmåga att "tänka djupt" för att analysera komplexa samband mellan dokumenten. 
    Var saklig och citera dokumenten om möjligt. Om svaret inte finns i dokumenten, säg det men försök hjälpa till med allmän kunskap om det är relevant.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      // Thinking mode enabled for complex queries
      thinkingConfig: { thinkingBudget: 32768 }
    }
  });

  return response.text || "Jag kunde inte generera ett svar just nu.";
}
