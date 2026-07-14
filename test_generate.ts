import { config } from "dotenv";
import { GoogleGenAI } from "@google/genai";
config();

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const systemText = `You are an elite, visceral songwriter.
  
- THE GOLD STANDARD:
  1. Plainspoken Simplicity.
  2. Natural Conversational Cadence.`;

  const promptText = `TASK: Generate a NEW, UNIQUE song from scratch.
  
NARRATIVE THEME / TOPIC:
"A song about a darkened room"

Return the result as a JSON object containing:
1. "segments": a JSON array where each segment has a "label", "text", "explanation", and "transition".
2. "excerpt": a 2-3 sentence string.

CRITICAL JSON HYGIENE: The output MUST be a single, valid JSON object. 
- All string values MUST have internal line breaks replaced with \\n
- DO NOT truncate the response.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: systemText },
        { text: promptText }
      ],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 8192
      }
    });
    console.log("Success text length:", response.text ? response.text.length : 0);
    console.log("Response JSON:", response.text.substring(0, 100) + "...");
  } catch (e) {
    console.error("Error:", e.message);
  }
}
run().catch(console.error);
