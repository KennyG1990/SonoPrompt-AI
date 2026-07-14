import { config } from "dotenv";
import { GoogleGenAI } from "@google/genai";
config();

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: "System prompt." },
        { text: "User prompt." }
      ]
    });
    console.log("Success with objects:", response.text);
  } catch (e) {
    console.error("Error with objects:", e.message);
  }
}
run().catch(console.error);
