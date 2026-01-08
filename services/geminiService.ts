
import { GoogleGenAI } from "@google/genai";

// Helper function to handle common Gemini API errors consistently
const handleGeminiError = (error: any) => {
  console.error("Gemini API Error:", error);
  const errorMessage = error?.message || "";
  if (errorMessage.includes("429") || errorMessage.includes("quota") || errorMessage.includes("RESOURCE_EXHAUSTED")) {
    return { error: "Quota Exceeded", quotaExceeded: true };
  }
  return { error: "Service Unavailable", quotaExceeded: false };
};

export const getAiAssistantResponse = async (prompt: string) => {
  try {
    // Initializing Gemini client right before use to ensure the latest API key is utilized
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are Shoutout AI, the central assistant for the Shoutout & Social Connect platform. You help users with professional summaries, translation, and connecting with people around the world. Keep responses concise and extremely professional."
      }
    });
    return response.text || "Sorry, I couldn't process that.";
  } catch (error) {
    return handleGeminiError(error).error;
  }
};

export const autoCorrectText = async (text: string) => {
  if (!text || text.length < 3) return text;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Correct the following text for spelling, grammar, and professional tone. Return ONLY the corrected text without any explanations: "${text}"`,
      config: {
        systemInstruction: "You are a professional neural auto-corrector. Fix mistakes but maintain the user's original meaning. If the text is already perfect, return it exactly as is."
      }
    });
    return response.text?.trim() || text;
  } catch (error) {
    return text;
  }
};

export const summarizeConversation = async (messages: string[]) => {
  try {
    const combined = messages.join('\n');
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a concise, professional summary of the following conversation in 3-4 bullet points focusing on key decisions or topics: \n\n ${combined}`,
      config: {
        systemInstruction: "You are a professional secretary for Shoutout & Social Connect. Summarize accurately and objectively."
      }
    });
    return response.text || "Summary unavailable.";
  } catch (error) {
    return "Failed to recap conversation.";
  }
};

export const getCelebrityNews = async () => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "What is the most recent and trending global news? Provide a few short summaries with sources.",
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    const text = response.text;
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return { text, sources, quotaExceeded: false };
  } catch (error) {
    const errStatus = handleGeminiError(error);
    return { text: "Neural Link Throttled: Quota exceeded.", sources: [], quotaExceeded: errStatus.quotaExceeded };
  }
};

export const getCelebritySpecificNews = async (name: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the most recent and trending news about ${name}. Summarize the top 3-4 news items concisely. Provide links to the sources.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    const text = response.text;
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return { text, sources, quotaExceeded: false };
  } catch (error) {
    const errStatus = handleGeminiError(error);
    return { text: `Neural Link Throttled for ${name}.`, sources: [], quotaExceeded: errStatus.quotaExceeded };
  }
};

export const generateAiImage = async (prompt: string): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `High-quality social platform image: ${prompt}` }],
      },
    });
    // Iterating through candidates to find the image part as per generation guidelines
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    return null;
  }
};

export const generateCreativeText = async (topic: string, format: string = 'sentence') => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a ${format} about: ${topic}.`,
    });
    return response.text || "Generation unavailable.";
  } catch (error) {
    return "Generation unavailable.";
  }
};

export const getLocationInsights = async (location: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Using gemini-2.5-flash-lite-latest as Maps grounding is only supported in Gemini 2.5 series
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite-latest",
      contents: `Interesting spots near ${location}?`,
      config: { tools: [{googleMaps: {}}] },
    });
    return response.text || `Discovering ${location}.`;
  } catch (error) {
    return `Discovering ${location}.`;
  }
};

export const generateNetworkingIntro = async (user1: any, user2: any) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Icebreaker for ${user1.name} and ${user2.name}.`,
      });
      return response.text || "Hi there!";
    } catch (error) {
      return "Hi there!";
    }
}
