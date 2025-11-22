import { GoogleGenAI } from "@google/genai";

// Strictly adhering to instructions: API Key from env only.
const apiKey = process.env.API_KEY || '';

let ai: GoogleGenAI | null = null;

try {
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey: apiKey });
  }
} catch (error) {
  console.error("Failed to initialize GoogleGenAI", error);
}

export const askChinchillaTutor = async (question: string): Promise<string> => {
  if (!ai) {
    return "API Key not configured. Please ensure process.env.API_KEY is set to interact with the AI Tutor.";
  }

  try {
    const model = ai.models;
    const response = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: question,
      config: {
        systemInstruction: `You are an expert AI researcher specializing in the Chinchilla paper (Training Compute-Optimal Large Language Models). 
        You are talking to a Master's student who needs clear, concise, and mathematically accurate explanations.
        Focus on the trade-off between Model Size (N) and Training Data (D).
        Keep answers under 150 words unless asked for detailed derivation.
        Tone: Academic but encouraging.`,
        temperature: 0.7,
      }
    });

    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to the neural network right now. Please try again later.";
  }
};