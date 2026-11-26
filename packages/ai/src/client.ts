import { GoogleGenAI } from "@google/genai";
import type { SupportedLanguage } from "@jatayu/types";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

let cachedClient: GoogleGenAI | null = null;

export function createGeminiClient(
  apiKey: string = process.env.GEMINI_API_KEY || ""
): GoogleGenAI {
  return new GoogleGenAI({ apiKey });
}

export function getAiClient(): GoogleGenAI {
  if (!cachedClient) {
    cachedClient = createGeminiClient();
  }
  return cachedClient;
}

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
});

export function getLanguageDirective(lang: SupportedLanguage): string {
  switch (lang) {
    case "hi":
      return "Respond in clear, warm, natural Hindi (Devanagari script), while keeping standard scientific symbols/numbers (AQI, PM2.5, CO2, NOx, N95) in English/numerals so they remain effortless to scan.";
    case "hi-Latn":
      return "Respond in natural, conversational Hinglish (Hindi written in Roman/Latin script), keeping scientific symbols/numbers (AQI, PM2.5, CO2, NOx, N95) clear and scannable.";
    default:
      return "Respond in crisp, empathetic, action-oriented English.";
  }
}
