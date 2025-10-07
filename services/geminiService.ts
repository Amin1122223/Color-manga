
import { GoogleGenAI } from "@google/genai";

export async function generateArticleStream(apiKey: string, prompt: string) {
  if (!apiKey) {
    throw new Error("API key is missing.");
  }
  
  const ai = new GoogleGenAI({ apiKey });

  const stream = await ai.models.generateContentStream({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  return stream;
}
